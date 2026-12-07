// Mesin animasi slider spiral: posisi tiap gambar, loop, autoplay, dan caption.
// Memanipulasi DOM langsung (tanpa state React) supaya geseran tetap mulus.
// Bukan hook: dipanggil dari useEffect di EventSlider.tsx.

import type { SliderEvent } from "./EventSlider";

const STEP = 0.34;
/* Jeda autoplay: geser otomatis ke gambar berikutnya. */
const AUTO_MS = 2000;

export type Plate = { el: HTMLDivElement; media: HTMLSpanElement };

type ElemenCaption = {
  capEl: HTMLElement;
  capTitle: HTMLHeadingElement;
  capDesc: HTMLParagraphElement;
  capMeta: HTMLDivElement;
};

type OpsiHelix = ElemenCaption & {
  plates: Plate[];
  events: SliderEvent[];
  /** Dipanggil saat gambar di tengah diklik atau dipilih lewat keyboard. */
  onBukaDetail: (indeks: number) => void;
};

/** Pengendali animasi yang dipakai kontrol pointer dan keyboard. */
export type Helix = ReturnType<typeof buatHelix>;

/**
 * Siapkan animasi untuk plate yang sudah ada di DOM. Pemanggil wajib memanggil
 * `hentikan()` saat unmount supaya timer dan animation frame dibersihkan.
 */
export function buatHelix({
  plates,
  events,
  capEl,
  capTitle,
  capDesc,
  capMeta,
  onBukaDetail,
}: OpsiHelix) {
  const N = events.length;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let pos = 0;
  let target = 0;
  let raf = 0;
  let running = false;
  let settled = -1;
  let RX = 600;
  let RY = 54;
  let FALL = 0.52;
  let range = 5;
  let autoTimer = 0;
  let swapTimer = 0;

  /* Baca ulang variabel CSS dan jumlah gambar terlihat (saat mulai dan resize). */
  function ukurUlang() {
    const cs = getComputedStyle(document.documentElement);
    const num = (n: string, fb: number) => {
      const v = parseFloat(cs.getPropertyValue(n));
      return isNaN(v) ? fb : v;
    };
    RX = num("--hx-rx", 600);
    RY = num("--hx-ry", 54);
    FALL = num("--hx-fall", 0.52);
    range = window.innerWidth < 900 ? 3 : 5;
  }

  /* Jarak gambar ke-i dari tengah, dengan putaran melingkar. */
  const jarak = (i: number) => ((i - pos + N / 2 + N * 2) % N) - N / 2;

  function setCaption(i: number) {
    settled = i;
    const ev = events[i];
    if (!ev) return;

    window.clearTimeout(swapTimer);
    capEl.classList.add("hx-swap");

    swapTimer = window.setTimeout(
      () => {
        capTitle.textContent = ev.judul;
        capDesc.textContent = ev.deskripsi;
        // textContent (bukan innerHTML) agar data dari database aman
        capMeta.replaceChildren(
          ...[
            `Lokasi: ${ev.lokasi}`,
            `Tanggal: ${ev.tanggal}`,
            `Tipe: ${ev.jenis}`,
          ].map((t) => {
            const s = document.createElement("span");
            s.textContent = t;
            return s;
          }),
        );
        capEl.classList.remove("hx-swap");
      },
      REDUCED ? 0 : 160,
    );
  }

  function render() {
    let near = 999;
    let nearI = 0;

    for (let i = 0; i < N; i++) {
      const p = plates[i];
      if (!p) continue;

      const d = jarak(i);
      const a = Math.abs(d);

      if (a > range + 0.5) {
        if (p.el.style.display !== "none") p.el.style.display = "none";
        continue;
      }
      if (p.el.style.display === "none") p.el.style.display = "";
      if (a < near) {
        near = a;
        nearI = i;
      }

      const th = d * STEP;
      const curRx = Math.min(RX, window.innerWidth * 0.48);
      const x = Math.sin(th) * curRx;
      const y = -Math.sin(d * 0.9) * RY;
      const rotY = -th * 57.2958 * 0.85;
      const rotZ = d * 1.4;
      const sc = Math.max(0.36, 1 / (1 + FALL * Math.pow(a, 1.15)));
      const op = Math.max(0.14, 1 - 0.34 * a);
      const sat = 0.28 + 0.72 / (1 + 0.9 * a);
      const bl =
        a < 1.6 || window.innerWidth < 900 ? 0 : Math.min(2.2, (a - 1.6) * 1.1);

      p.el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(
        2,
      )}px,${y.toFixed(2)}px,0) rotateY(${rotY.toFixed(
        2,
      )}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      p.el.style.opacity = op.toFixed(3);
      p.el.style.zIndex = String(Math.round(1000 - a * 10));
      p.media.style.filter = `saturate(${sat.toFixed(3)})${
        bl ? ` blur(${bl.toFixed(2)}px)` : ""
      }`;
      p.el.classList.toggle("is-centre", a < 0.5);
    }

    if (nearI !== settled) setCaption(nearI);
  }

  function loop() {
    pos += (target - pos) * 0.14;
    if (Math.abs(target - pos) < 0.0004) {
      pos = target;
      running = false;
      render();
      return;
    }
    render();
    raf = requestAnimationFrame(loop);
  }

  /* Gerakkan slider menuju target yang baru. */
  function kick() {
    if (target > N * 2 || target < -N * 2) {
      const k = Math.round(target / N) * N;
      target -= k;
      pos -= k;
    }
    if (REDUCED) {
      pos = target;
      render();
      return;
    }
    if (!running) {
      running = true;
      raf = requestAnimationFrame(loop);
    }
  }

  function startAuto() {
    window.clearInterval(autoTimer);
    if (REDUCED || N < 2) return;
    autoTimer = window.setInterval(() => {
      if (document.hidden) return;
      target = Math.round(target) + 1;
      kick();
    }, AUTO_MS);
  }

  /* Gambar di tengah → buka detail. Gambar di samping → geser ke tengah. */
  function activate(i: number) {
    startAuto();
    const d = jarak(i);
    if (Math.abs(d) < 0.5) {
      const el = plates[i].el;
      el.classList.add("press");
      window.setTimeout(() => el.classList.remove("press"), 140);
      onBukaDetail(i);
      return;
    }
    target = Math.round(pos + d);
    kick();
  }

  ukurUlang();

  return {
    ukurUlang,
    render,
    startAuto,
    activate,
    getTarget: () => target,
    setTarget: (nilai: number) => {
      target = nilai;
      kick();
    },
    mulai() {
      setCaption(0);
      render();
      startAuto();
    },
    hentikan() {
      window.clearInterval(autoTimer);
      cancelAnimationFrame(raf);
      window.clearTimeout(swapTimer);
    },
  };
}
