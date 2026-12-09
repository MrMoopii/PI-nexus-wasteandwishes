"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import { hapusEvent } from "@/features/event/actions/status";
import { PopupNotifikasi } from "./popup-notifikasi";

/**
 * Tombol hapus event untuk tab ARSIP, dengan DialogKonfirmasi sebelum menghapus.
 * Hanya boleh memanggil Server Action hapusEvent untuk event yang statusnya "lalu".
 */
export function TombolHapusEvent({
  eventId,
  eventNama,
}: {
  /** ID event yang akan dihapus. */
  eventId: number;
  /** Nama event untuk ditampilkan di dialog konfirmasi. */
  eventNama: string;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [popup, setPopup] = useState<{ jenis: "sukses" | "gagal"; pesan: string } | null>(null);

  // Konfirmasi hapus: kirim ID event ke Server Action, lalu muat ulang daftar.
  const handleConfirm = async () => {
    setIsDeleting(true);

    try {
      const formData = new FormData();
      formData.append("idEvent", eventId.toString());

      const result = await hapusEvent(null, formData);

      if (!result.ok) {
        setPopup({ jenis: "gagal", pesan: result.pesan });
      } else {
        setPopup({ jenis: "sukses", pesan: result.pesan });
        setIsOpen(false);
      }
    } catch {
      setPopup({ jenis: "gagal", pesan: "Terjadi kesalahan. Silakan coba lagi." });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="relative inline-flex group">
        <Button
          varian="bahaya"
          aria-label={`Hapus event ${eventNama}`}
          title="Hapus event"
          onClick={() => setIsOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center px-0! py-0!"
        >
          {/* Ikon tempat sampah versi inline, tanpa menambah dependensi. */}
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
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
          </svg>
        </Button>
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 inline-block px-2 py-1 text-xs text-white bg-gray-900/90 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none backdrop-blur-sm">
          Hapus
        </span>
      </div>

      {isOpen && (
        <DialogKonfirmasi
          judul="Hapus Event"
          peringatan="Tindakan ini tidak dapat dibatalkan."
          labelKonfirmasi={isDeleting ? "Menghapus..." : "Hapus"}
          onKonfirmasi={handleConfirm}
          onBatal={() => setIsOpen(false)}
        >
          <p>
            Apakah Anda yakin ingin menghapus event{" "}
            <strong>{eventNama}</strong>?
          </p>
        </DialogKonfirmasi>
      )}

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
