"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { keDraftEvent } from "@/features/event/actions/status";
import { PopupNotifikasi } from "./popup-notifikasi";

/**
 * Tombol ubah ke draft untuk tab AKTIF, berbentuk panah ke kiri (undo).
 * Langsung submit form saat diklik; tidak ada dialog konfirmasi.
 * Hanya boleh memanggil Server Action keDraftEvent untuk event yang statusnya "aktif" atau "lalu".
 */
export function TombolKeDraftEvent({
  eventId,
  eventNama,
}: {
  /** ID event yang akan dikembalikan ke draft. */
  eventId: number;
  /** Nama event untuk ditampilkan di pesan error. */
  eventNama: string;
}) {
  const router = useRouter();
  const [isChanging, setIsChanging] = useState(false);
  const [popup, setPopup] = useState<{ jenis: "sukses" | "gagal"; pesan: string } | null>(null);

  // 1. Kirim ID event ke Server Action keDraftEvent.
  // 2. Jika sukses, tampilkan popup sukses lalu refresh halaman supaya event pindah ke tab Draft.
  // 3. Jika gagal, tampilkan popup gagal tanpa memuat ulang.
  const handleChangeToDraft = async () => {
    setIsChanging(true);

    try {
      const formData = new FormData();
      formData.append("idEvent", eventId.toString());

      const result = await keDraftEvent(null, formData);

      if (!result.ok) {
        setPopup({ jenis: "gagal", pesan: result.pesan });
      } else {
        setPopup({ jenis: "sukses", pesan: result.pesan });
      }
    } catch {
      setPopup({ jenis: "gagal", pesan: "Terjadi kesalahan. Silakan coba lagi." });
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <>
      <div className="relative inline-flex group">
        <button
          type="button"
          onClick={handleChangeToDraft}
          aria-label={`Ubah ke draft event ${eventNama}`}
          disabled={isChanging}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-(--hx-ink-6, #e5e7eb) bg-white text-(--hx-ink-2) shadow-xs cursor-pointer transition-all disabled:opacity-50 hover:bg-gray-50"
        >
          {/* Ikon panah ke kiri (undo) versi inline, tanpa menambah dependensi. */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="M19 12H5" />
          <path d="M12 19l-7-7 7-7" />
        </svg>
      </button>
      <span className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 inline-block px-2 py-1 text-xs text-white bg-gray-900/90 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none backdrop-blur-sm">
        Draft
      </span>
    </div>

    {popup && (
        <PopupNotifikasi
          open
          jenis={popup.jenis}
          pesan={popup.pesan}
          onClose={() => {
            setPopup(null);
            router.refresh();
          }}
        />
      )}
    </>
  );
}