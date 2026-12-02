"use client";

import { useState } from "react";
import { PopupNotifikasi } from "./popup-notifikasi";

type NotifikasiEventProps = {
  /** Apakah notifikasi ditampilkan. */
  open: boolean;
  /** Jenis notifikasi. */
  jenis: "sukses" | "gagal";
  /** Isi pesan notifikasi. */
  pesan: string;
};

/**
 * Wrapper client untuk PopupNotifikasi yang mengelola penutupan popup sendiri
 * secara internal (tanpa menerima fungsi event handler dari Server Component,
 * yang dilarang Next.js 16). Saat ditutup, juga membersihkan query parameter
 * status dan message dari URL.
 */
export function NotifikasiEvent({ open, jenis, pesan }: NotifikasiEventProps) {
  const [userClosed, setUserClosed] = useState(false);

  const handleClose = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("status");
    url.searchParams.delete("message");
    window.history.replaceState({}, "", url.toString());
    setUserClosed(true);
  };

  if (!open || userClosed) return null;

  return (
    <PopupNotifikasi
      open={open}
      jenis={jenis}
      pesan={pesan}
      onClose={handleClose}
    />
  );
}
