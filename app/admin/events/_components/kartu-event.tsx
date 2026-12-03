"use client";

import { useState } from "react";
import Link from "next/link";
import { formatWaktu } from "@/lib/format-tanggal";
import { LABEL_PERAN_WW } from "@/features/event/types";
import type { EventTampilan } from "@/features/event/types";
import { TombolHapusEvent } from "./tombol-hapus-event";
import { arsipEvent } from "@/features/event/actions/status";
import { TombolAktifkanEvent } from "./tombol-aktifkan-event";
import { TombolKeDraftEvent } from "./tombol-ke-draft-event";
import { PopupNotifikasi } from "./popup-notifikasi";

// Kartu event untuk daftar admin /admin/events (kode tugas 3.3).
// Data masuk lewat props; komponen ini tidak memanggil database.

type KartuEventProps = {
  /** Event yang ditampilkan. */
  event: EventTampilan;
  /** Tab daftar asal, dipakai untuk kembali dari tombol edit. */
  fromTab: string;
  /** Apakah event sudah lewat tanggal pelaksanaan menurut WIB. */
  sudahLewat?: boolean;
};

/**
 * Satu kartu event di daftar admin. Menampilkan streamlined: status, tanggal,
 * venue, penyelenggara, dan peran WW.
 */
export function KartuEvent({ event, fromTab, sudahLewat }: KartuEventProps) {
  const [popup, setPopup] = useState<{ jenis: "sukses" | "gagal"; pesan: string } | null>(null);

  const handleArsip = async () => {
    const formData = new FormData();
    formData.append("idEvent", String(event.idEvent));

    const result = await arsipEvent(formData);

    if (result.ok) {
      setPopup({ jenis: "sukses", pesan: result.pesan });
    } else {
      setPopup({ jenis: "gagal", pesan: result.pesan });
    }
  };

  const displayStatus = fromTab === "lalu" ? "lalu" : event.statusEvent;

  return (
    <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div>
        <div className="relative h-40 overflow-hidden bg-gray-100">
          {event.gambarUrl ? (
            // Gambar dari URL database bisa dari domain mana pun, yang tidak didukung next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.gambarUrl}
              alt={event.namaEvent}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-gray-400">
              Tidak ada gambar
            </div>
          )}
        </div>

        <div className="flex flex-col p-5">
          <h3 className="mb-1 line-clamp-2 text-lg font-bold leading-tight text-gray-900">
            {event.namaEvent}
          </h3>
          <p className="mb-4 text-xs font-medium text-(--hx-accent)">
            {event.jenisEvent}
          </p>

          <div className="border-t border-gray-100 pt-4">
            <div className="mb-3">
              <p className="mb-1 text-xs font-semibold text-gray-900">
                Tanggal & Waktu
              </p>
              <p className="text-xs text-gray-500">
                {String(event.tanggalPelaksanaan)}
              </p>
              <p className="text-xs text-gray-500">
                {formatWaktu(event.waktuMulai, event.waktuSelesai)}
              </p>
            </div>

            <div className="mb-3">
              <p className="mb-1 text-xs font-semibold text-gray-900">
                Venue & Lokasi
              </p>
              <p className="line-clamp-1 text-xs text-gray-500">
                {event.lokasi || "Belum ditentukan"}
              </p>
            </div>

            {/* Penyelenggara dan peran WW (kolom 3.1, isian wajib dari 3.3). */}
            <div className="mb-3">
              <p className="mb-1 text-xs font-semibold text-gray-900">
                Penyelenggara
              </p>
              <p className="line-clamp-1 text-xs text-gray-500">
                {event.penyelenggara || "Belum diisi"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold text-gray-900">Peran WW</p>
              <p className="text-xs text-gray-500">
                {event.peranWw ? LABEL_PERAN_WW[event.peranWw] : "Belum diisi"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-gray-100 bg-gray-50 p-4">
        <span
          className={`w-6 h-2 rounded-full ${
            displayStatus === "aktif"
              ? "bg-green-500"
              : displayStatus === "draft"
                ? "bg-blue-500"
                : "bg-red-500"
          }`}
        >
        </span>

        <div className="flex items-center gap-2">
          {fromTab === "draft" && (
            <TombolAktifkanEvent
              eventId={event.idEvent}
              eventNama={event.namaEvent}
            />
          )}
          {fromTab === "lalu" && !sudahLewat && (
            <TombolKeDraftEvent
              eventId={event.idEvent}
              eventNama={event.namaEvent}
            />
          )}
          {fromTab === "lalu" && (
            <TombolHapusEvent
              eventId={event.idEvent}
              eventNama={event.namaEvent}
            />
          )}
          {fromTab === "aktif" && !sudahLewat && (
            <TombolKeDraftEvent
              eventId={event.idEvent}
              eventNama={event.namaEvent}
            />
          )}
          {fromTab !== "lalu" && (
            <div className="relative inline-flex group">
              <button
                type="button"
                onClick={handleArsip}
                aria-label={`Arsipkan event ${event.namaEvent}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-(--hx-ink-6, #e5e7eb) bg-white text-(--hx-ink-2) shadow-xs cursor-pointer transition-all hover:bg-gray-50 hover:text-(--hx-accent)"
              >
                {/* Ikon arsip versi inline, tanpa menambah dependensi. */}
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
                  <rect x="3" y="3" width="18" height="14" rx="2" ry="2" />
                  <path d="M14 2h4a2 2 0 0 1 2 2v14" />
                </svg>
              </button>
              <span className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 inline-block px-2 py-1 text-xs text-white bg-gray-900/90 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none backdrop-blur-sm">
                Arsip
              </span>
            </div>
          )}
          <Link
            href={`/admin/events/edit/${event.idEvent}?from=${fromTab}&t=${crypto.randomUUID()}`}
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-lg border border-(--hx-ink-6, #e5e7eb) bg-white px-4 py-2 text-xs font-semibold text-(--hx-ink-2) shadow-xs transition-all hover:bg-gray-50 hover:text-(--hx-accent)"
          >
            <span>Edit</span>
          </Link>
        </div>
      </div>
      {popup && (
        <PopupNotifikasi
          open
          jenis={popup.jenis}
          pesan={popup.pesan}
          onClose={() => setPopup(null)}
        />
      )}
    </div>
  );
}
