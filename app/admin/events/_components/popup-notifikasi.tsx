"use client";

import { useEffect, useState } from "react";

/**
 * Popup notifikasi di tengah layar untuk hasil aksi event (arsip, draft, aktivasi).
 * Tampilan mirip notifikasi "ditambahkan ke keranjang": ikon check di lingkaran gelap,
 * pesan di samping, tanpa tombol tutup, dan hilang otomatis setelah durasi konstan.
 */
export function PopupNotifikasi({
  open,
  jenis,
  pesan,
  onClose,
}: {
  /** Apakah popup ditampilkan. */
  open: boolean;
  /** Jenis notifikasi: sukses atau gagal. */
  jenis: "sukses" | "gagal";
  /** Isi pesan notifikasi. */
  pesan: string;
  /** Fungsi saat popup ditutup (otomatis atau manual). */
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  // Mengelola siklus hidup popup: tampilkan, tunggu, lalu hilang.
  // Semua update state dibungkus dalam setTimeout untuk menghindari
  // cascading renders (eslint react/no-direct-mutation-state).
  useEffect(() => {
    if (!open) {
      const hideTimer = setTimeout(() => {
        setVisible(false);
        setExiting(false);
      }, 0);
      return () => clearTimeout(hideTimer);
    }

    // Tampilkan popup setelah satu frame agar transisi terlihat.
    const showTimer = setTimeout(() => {
      setVisible(true);
      setExiting(false);
    }, 0);

    // Timer untuk mulai keluar setelah 3 detik.
    const exitTimer = setTimeout(() => {
      setExiting(true);
      const finishTimer = setTimeout(() => {
        setVisible(false);
        onClose();
      }, 300);
      return () => clearTimeout(finishTimer);
    }, 5000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(exitTimer);
    };
  }, [open, onClose]);

  if (!visible && !exiting) return null;

  const isSukses = jenis === "sukses";
  const iconBg = isSukses ? "bg-green-600" : "bg-red-600";
  const icon = isSukses ? "✓" : "✗";

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
        exiting ? "opacity-0 scale-90" : "opacity-100 scale-100"
      }`}
    >
      <div className="max-w-sm w-full rounded-2xl shadow-lg border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-3 flex items-center gap-3">
          <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${iconBg}`}>
            <span className="text-white">{icon}</span>
          </div>
          <p className="text-sm text-slate-800 font-medium">{pesan}</p>
        </div>
      </div>
    </div>
  );
}