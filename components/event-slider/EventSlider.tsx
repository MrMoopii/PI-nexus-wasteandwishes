"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import FadeInOnMount from "@/components/FadeInOnMount";
import { buatHelix } from "./slider-helix";
import { pasangKontrolSlider } from "./slider-pointer";
import { SliderMemuat } from "./slider-memuat";

/* ─── Bentuk data event untuk slider (dikirim dari app/page.tsx) ─── */
export type SliderEvent = {
  id: string | number;
  judul: string;
  deskripsi: string;
  gambarUrl: string | null;
  lokasi: string;
  tanggal: string;
  jenis: string;
};

interface EventSliderProps {
  events: SliderEvent[];
  loggedIn: boolean;
}

/** Galeri event di beranda: preload semua gambar dulu, baru render slider. */
export default function EventSlider({ events, loggedIn }: EventSliderProps) {
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    if (events.length === 0) {
      window.setTimeout(() => setImagesLoaded(true), 0);
      return;
    }

    const imageUrls = events
      .map((ev) => ev.gambarUrl)
      .filter((url): url is string => url !== null);

    if (imageUrls.length === 0) {
      window.setTimeout(() => setImagesLoaded(true), 0);
      return;
    }

    let loadedCount = 0;
    const totalImages = imageUrls.length;

    const checkAllLoaded = () => {
      loadedCount++;
      if (loadedCount >= totalImages) {
        setImagesLoaded(true);
      }
    };

    imageUrls.forEach((url) => {
      const img = new Image();
      img.src = url;
      if (img.complete) {
        checkAllLoaded();
      } else {
        img.onload = checkAllLoaded;
        img.onerror = checkAllLoaded; // Continue even if some images fail
      }
    });
  }, [events]);

  if (!imagesLoaded) return <SliderMemuat />;

  return <EventSliderContent events={events} loggedIn={loggedIn} />;
}

/* ─── Konten slider (semua hook selalu dipanggil karena hanya dirender
       setelah seluruh gambar siap) ─── */
function EventSliderContent({ events, loggedIn }: EventSliderProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const capElRef = useRef<HTMLElement>(null);
  const capTitleRef = useRef<HTMLHeadingElement>(null);
  const capDescRef = useRef<HTMLParagraphElement>(null);
  const capMetaRef = useRef<HTMLDivElement>(null);

  const router = useRouter();

  useEffect(() => {
    if (events.length === 0) return;
    if (
      !stageRef.current ||
      !capElRef.current ||
      !capTitleRef.current ||
      !capDescRef.current ||
      !capMetaRef.current
    ) {
      return;
    }
    const stage = stageRef.current;

    // Semua listener dilepas sekaligus lewat ac.abort() saat cleanup
    const ac = new AbortController();

    const plates = Array.from(
      stage.querySelectorAll<HTMLDivElement>(".hx-plate"),
      (el) => ({
        el,
        media: el.querySelector<HTMLSpanElement>(".hx-plate-media")!,
      }),
    );

    // 1. Siapkan animasi. Klik gambar tengah membuka detail event (tanpa login).
    const helix = buatHelix({
      plates,
      events,
      capEl: capElRef.current,
      capTitle: capTitleRef.current,
      capDesc: capDescRef.current,
      capMeta: capMetaRef.current,
      onBukaDetail: (i) => router.push(`/event/detail/${events[i].id}`),
    });
    // 2. Pasang kontrol pointer, keyboard, dan resize.
    const batalkanResize = pasangKontrolSlider(stage, plates, helix, ac.signal);
    // 3. Tampilkan posisi awal dan jalankan autoplay.
    helix.mulai();

    return () => {
      ac.abort();
      helix.hentikan();
      batalkanResize();
    };
  }, [events, loggedIn, router]);

  const total = events.length;

  return (
    <section className="relative py-16 md:py-24 border-y border-(--hx-pastel)/40">
      <FadeInOnMount waitForScroll delay={0}>
        <div className="container mx-auto px-4 mb-8 text-center max-w-3xl">
          <span className="block text-[11px] font-semibold tracking-[0.2em] text-(--hx-ink-3) uppercase mb-2">
            Dokumentasi Kegiatan
          </span>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-(--hx-ink) font-(family-name:--font-plus-jakarta-sans)">
            Galeri &amp; Event Terbaru
          </h2>
          <p className="mt-3 text-base text-(--hx-ink-2) leading-relaxed">
            Geser atau seret gambar ke kiri dan kanan untuk melihat event kami.
            Klik gambar di tengah untuk membuka detail event.
          </p>
          <div className="mx-auto bg-(--hx-accent) h-0.5 w-16 rounded-full mt-4" />
        </div>
      </FadeInOnMount>

      <FadeInOnMount waitForScroll delay={150}>
        {total === 0 ? (
          <p className="px-4 text-center text-sm text-(--hx-ink-2)">
            Belum ada event yang tersedia.
          </p>
        ) : (
          <>
            {/* 3D Spool Stage (Helix Drift) */}
            <div
              className="hx-stage select-none"
              ref={stageRef}
              role="group"
              aria-label="Galeri event — geser kiri/kanan untuk menjelajahi"
            >
              {events.map((ev, i) => (
                <div
                  key={ev.id}
                  className="hx-plate"
                  role="button"
                  tabIndex={0}
                  aria-label={`Event ${i + 1}, ${ev.judul}`}
                >
                  <span
                    className="hx-plate-media"
                    style={
                      ev.gambarUrl
                        ? {
                            backgroundImage: `url(${JSON.stringify(ev.gambarUrl)})`,
                          }
                        : undefined
                    }
                  />
                  <div className="hx-plate-info">
                    <h2>{ev.judul}</h2>
                    <p>{ev.deskripsi}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </FadeInOnMount>

      <FadeInOnMount waitForScroll delay={300}>
        <section className="hx-caption" ref={capElRef} aria-live="polite">
          <h3 className="hx-cap-title text-(--hx-accent)" ref={capTitleRef}>
            {events[0]?.judul}
          </h3>
          <p className="hx-cap-desc" ref={capDescRef}>
            {events[0]?.deskripsi}
          </p>
          <div className="hx-cap-meta" ref={capMetaRef}>
            <span>Lokasi: {events[0]?.lokasi}</span>
            <span>Tanggal: {events[0]?.tanggal}</span>
            <span>Tipe: {events[0]?.jenis}</span>
          </div>
        </section>
      </FadeInOnMount>
    </section>
  );
}
