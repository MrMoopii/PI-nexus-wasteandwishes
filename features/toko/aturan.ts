import {
  LABEL_STATUS_PERMINTAAN,
  STATUS_PERMINTAAN,
  type StatusPermintaan,
} from "./types";

/** Aturan bisnis permintaan produk tanpa database (kode tugas 3.7).
    Daftar dan label status berasal dari types.ts; di sini hanya transisi
    yang diizinkan, supaya status tidak bisa lompat atau mundur. */

// Status yang boleh dituju dari setiap status saat ini. Dipakai halaman
// admin untuk menampilkan pilihan dan aksi untuk menolak UPDATE yang salah
// (CONTRIBUTING 6.2).
export const STATUS_PERMINTAAN_TUJUAN: Record<StatusPermintaan, StatusPermintaan[]> = {
  baru: ["diproses", "dibatalkan"],
  diproses: ["selesai", "dibatalkan"],
  selesai: [],
  dibatalkan: [],
};

/** Pilihan status tujuan yang masih sah dari status saat ini. */
export function statusTujuanDari(status: StatusPermintaan): StatusPermintaan[] {
  return STATUS_PERMINTAAN_TUJUAN[status] ?? [];
}

/** Apakah status tujuan boleh dari status saat ini. */
export function bolehTransisi(
  dari: StatusPermintaan,
  tujuan: StatusPermintaan,
): boolean {
  return STATUS_PERMINTAAN_TUJUAN[dari]?.includes(tujuan) ?? false;
}

/** Daftar status untuk pilihan filter, urut sesuai alur. */
export const DAFTAR_STATUS_PERMINTAAN = STATUS_PERMINTAAN;

/** Label tampilan setiap status, untuk filter dan badge. */
export const LABEL_PERMINTAAN = LABEL_STATUS_PERMINTAAN;
