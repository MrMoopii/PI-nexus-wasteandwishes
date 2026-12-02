"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { hapusEvent } from "@/features/event/actions/status";
import { PopupNotifikasi } from "./popup-notifikasi";

/**
 * Tombol hapus event untuk tab ARSIP, dengan dialog konfirmasi sebelum menghapus.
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
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Hapus event ${eventNama}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-300 bg-white text-red-600 cursor-pointer transition-colors hover:bg-red-50"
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
        </button>
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 inline-block px-2 py-1 text-xs text-white bg-gray-900/90 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none backdrop-blur-sm">
          Hapus
        </span>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-background/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 bg-white">
              <h3 className="text-lg font-bold text-slate-800">Hapus Event</h3>
            </div>
            <div className="px-6 py-4">
              <p className="text-slate-600">
                Apakah Anda yakin ingin menghapus event{" "}
                <span className="font-semibold text-slate-800">{eventNama}</span>?
              </p>
              <p className="text-sm text-red-600 mt-2">
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
              >
                {isDeleting ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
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
