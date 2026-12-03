"use client";

import { useState } from "react";

/**
 * Keadaan lokasi browser. "tidak_aman" berarti halaman tidak dibuka lewat HTTPS
 * atau localhost, karena browser hanya memberi lokasi di sana. akurasiM adalah
 * perkiraan meleset dari browser dalam meter; pemakai hook memutuskan apakah
 * lokasi itu cukup tepat.
 */
export type KeadaanLokasi =
  | { keadaan: "belum" }
  | { keadaan: "memuat" }
  | { keadaan: "ada"; latitude: number; longitude: number; akurasiM: number }
  | { keadaan: "ditolak" }
  | { keadaan: "tidak_didukung" }
  | { keadaan: "tidak_aman" }
  | { keadaan: "gagal" };

// enableHighAccuracy: HP memakai GPS, bukan hanya jaringan. Lebih lambat dan
// lebih boros baterai, tetapi hanya sekali setiap tombol ditekan. Perangkat
// tanpa GPS bisa meleset puluhan km karena lokasinya ditebak dari alamat
// internet. maximumAge 0: posisi selalu dibaca ulang, supaya "Perbarui lokasi
// saya" tidak memakai posisi lama yang disimpan browser.
const OPSI_LOKASI: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15_000,
  maximumAge: 0,
};

/**
 * Lokasi browser untuk mengurutkan toko terdekat. mintaLokasi() dipanggil dari
 * tombol, supaya pengunjung tahu kenapa browser meminta izin. Lokasi hanya ada
 * di state komponen: tidak dikirim ke server dan tidak disimpan.
 */
export function useLokasiBrowser(): {
  lokasi: KeadaanLokasi;
  mintaLokasi: () => void;
} {
  const [lokasi, setLokasi] = useState<KeadaanLokasi>({ keadaan: "belum" });

  function mintaLokasi() {
    // 1. Browser hanya memberi lokasi di HTTPS atau localhost (secure context).
    if (!window.isSecureContext) {
      setLokasi({ keadaan: "tidak_aman" });
      return;
    }
    // 2. Browser lama tidak punya navigator.geolocation.
    if (!("geolocation" in navigator)) {
      setLokasi({ keadaan: "tidak_didukung" });
      return;
    }
    // 3. Minta posisi. Izin ditolak dibedakan dari posisi yang tidak terbaca
    //    (layanan lokasi mati, sinyal lemah, atau melewati batas waktu).
    setLokasi({ keadaan: "memuat" });
    navigator.geolocation.getCurrentPosition(
      (posisi) => {
        setLokasi({
          keadaan: "ada",
          latitude: posisi.coords.latitude,
          longitude: posisi.coords.longitude,
          akurasiM: posisi.coords.accuracy,
        });
      },
      (galat) => {
        setLokasi(
          galat.code === galat.PERMISSION_DENIED
            ? { keadaan: "ditolak" }
            : { keadaan: "gagal" },
        );
      },
      OPSI_LOKASI,
    );
  }

  return { lokasi, mintaLokasi };
}
