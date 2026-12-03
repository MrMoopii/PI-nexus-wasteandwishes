"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { urutkanTerdekat } from "@/features/toko-mitra/jarak";
import type { TokoPublik } from "@/features/toko-mitra/queries/publik";
import {
  useLokasiBrowser,
  type KeadaanLokasi,
} from "@/hooks/use-lokasi-browser";
import { KartuToko } from "./kartu-toko";

type KeadaanTanpaLokasi = Exclude<
  KeadaanLokasi["keadaan"],
  "belum" | "memuat" | "ada"
>;

// Pesan saat lokasi tidak bisa dipakai. Daftar tetap tampil urut nama.
const PESAN_TANPA_LOKASI: Record<KeadaanTanpaLokasi, string> = {
  ditolak:
    "Izin lokasi ditolak, jadi toko diurutkan menurut nama. Untuk memakai lokasi, izinkan akses lokasi untuk situs ini di pengaturan browser, lalu tekan tombol lagi.",
  tidak_didukung:
    "Browser ini tidak bisa membaca lokasi, jadi toko diurutkan menurut nama.",
  tidak_aman:
    "Lokasi hanya bisa dibaca jika halaman dibuka lewat HTTPS, jadi toko diurutkan menurut nama.",
  gagal:
    "Lokasi Anda belum terbaca, jadi toko diurutkan menurut nama. Pastikan layanan lokasi di perangkat menyala, lalu coba lagi.",
};

// Lokasi yang perkiraan melesetnya lebih dari ini tidak dipakai. Toko mitra
// bisa hanya berjarak sekitar 1 km satu sama lain, sedangkan laptop tanpa GPS
// bisa meleset puluhan km karena lokasinya ditebak dari alamat internet.
const AKURASI_MAKS_M = 1000;

const FORMAT_KM = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/**
 * Daftar toko mitra dengan tombol "Gunakan lokasi saya". Tanpa lokasi yang
 * cukup tepat, toko tampil urut nama seperti dari query; dengan lokasi,
 * diurutkan dari yang terdekat di browser. Lokasi tidak pernah dikirim ke
 * server.
 */
export function DaftarTokoTerdekat({ daftar }: { daftar: TokoPublik[] }) {
  const { lokasi, mintaLokasi } = useLokasiBrowser();

  // Jarak dihitung hanya dari lokasi yang cukup tepat; selain itu dipakai
  // urutan query.
  const lokasiTepat =
    lokasi.keadaan === "ada" && lokasi.akurasiM <= AKURASI_MAKS_M
      ? lokasi
      : null;
  const urutan: { toko: TokoPublik; jarakKm: number | null }[] = lokasiTepat
    ? urutkanTerdekat(daftar, lokasiTepat)
    : daftar.map((toko) => ({ toko, jarakKm: null }));
  const pesan = pesanLokasi(lokasi);

  return (
    <section aria-label="Daftar toko mitra" className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={mintaLokasi} disabled={lokasi.keadaan === "memuat"}>
          {labelTombol(lokasi.keadaan)}
        </Button>
        <p className="text-sm text-slate-600" aria-live="polite">
          {lokasiTepat
            ? "Diurutkan dari yang terdekat dengan lokasi Anda (jarak garis lurus)."
            : "Diurutkan menurut nama toko."}
        </p>
      </div>
      {pesan !== null && <Alert>{pesan}</Alert>}
      <ul className="space-y-4">
        {urutan.map(({ toko, jarakKm }) => (
          <li key={toko.idToko}>
            <KartuToko toko={toko} jarakKm={jarakKm} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Pesan saat lokasi tidak dipakai, termasuk lokasi yang terlalu meleset; null
 * jika lokasi belum diminta, sedang dicari, atau dipakai.
 */
function pesanLokasi(lokasi: KeadaanLokasi): string | null {
  switch (lokasi.keadaan) {
    case "belum":
    case "memuat":
      return null;
    case "ada":
      return lokasi.akurasiM <= AKURASI_MAKS_M
        ? null
        : `Lokasi dari perangkat ini bisa meleset sampai sekitar ${FORMAT_KM.format(lokasi.akurasiM / 1000)} km, biasanya karena perangkat tidak punya GPS. Toko diurutkan menurut nama. Coba buka halaman ini di HP dengan GPS menyala, lalu tekan tombol lagi.`;
    default:
      return PESAN_TANPA_LOKASI[lokasi.keadaan];
  }
}

/** Teks tombol lokasi sesuai keadaannya. */
function labelTombol(keadaan: KeadaanLokasi["keadaan"]): string {
  if (keadaan === "memuat") {
    return "Mencari lokasi…";
  }
  return keadaan === "ada" ? "Perbarui lokasi saya" : "Gunakan lokasi saya";
}
