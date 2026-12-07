// Kontrol slider: seret atau klik dengan pointer, keyboard, dan ubah ukuran jendela.

import type { Helix, Plate } from "./slider-helix";

/**
 * Pasang semua listener ke stage dan plate. Listener dilepas lewat `signal`;
 * fungsi yang dikembalikan membatalkan timer resize yang masih menunggu.
 */
export function pasangKontrolSlider(
  stage: HTMLDivElement,
  plates: Plate[],
  helix: Helix,
  signal: AbortSignal,
): () => void {
  const opts = { signal };
  let down = false;
  let startX = 0;
  let startT = 0;
  let lastX = 0;
  let lastT = 0;
  let vel = 0;
  let moved = false;

  const onDown = (e: PointerEvent) => {
    helix.startAuto();
    down = true;
    moved = false;
    startX = lastX = e.clientX;
    startT = helix.getTarget();
    lastT = performance.now();
    vel = 0;
    stage.classList.add("grabbing");
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // Browser menolak capture untuk pointer yang sudah lepas; geser tetap jalan.
    }
  };

  const onMove = (e: PointerEvent) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) moved = true;
    const now = performance.now();
    const dt = now - lastT;
    if (dt > 0) {
      vel = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastT = now;
    }
    helix.setTarget(startT - dx / ((plates[0]?.el.offsetWidth || 400) * 0.62));
  };

  const onUp = (e: PointerEvent) => {
    if (!down) return;
    down = false;
    stage.classList.remove("grabbing");
    try {
      stage.releasePointerCapture(e.pointerId);
    } catch {
      // Capture mungkin sudah dilepas browser; tidak ada yang perlu dilakukan.
    }

    /* Tap/klik (bukan drag): cari gambar di titik klik.
       Dilakukan di sini karena pointer capture membuat event click
       tidak sampai ke masing-masing gambar. */
    if (!moved && e.type === "pointerup") {
      const hit = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest(".hx-plate");
      const idx = hit ? plates.findIndex((p) => p.el === hit) : -1;
      if (idx >= 0) {
        helix.activate(idx);
        return;
      }
    }

    const flick = Math.max(-2.2, Math.min(2.2, -vel * 0.34));
    helix.setTarget(Math.round(helix.getTarget() + flick));
  };

  stage.addEventListener("pointerdown", onDown, opts);
  stage.addEventListener("pointermove", onMove, opts);
  stage.addEventListener("pointerup", onUp, opts);
  stage.addEventListener("pointercancel", onUp, opts);
  window.addEventListener("pointerup", onUp, opts);
  stage.addEventListener("dragstart", (e) => e.preventDefault(), opts);

  /* Akses keyboard: Enter / Spasi pada gambar */
  plates.forEach((p, i) => {
    p.el.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          helix.activate(i);
        }
      },
      opts,
    );
  });

  let rt = 0;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(() => {
        helix.ukurUlang();
        helix.render();
      }, 120);
    },
    opts,
  );

  return () => window.clearTimeout(rt);
}
