import {
  LABEL_STATUS_PERMINTAAN,
  STATUS_PERMINTAAN,
  type StatusPermintaan,
  type KendalaProduk,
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

// Aturan toko: fungsi murni tanpa database dan tanpa sesi, jadi bisa dipakai di server
// maupun di komponen klien.

/**
 * Alasan produk tidak bisa dibeli lewat keranjang; null jika boleh.
 * Urutannya juga urutan pesan yang ditampilkan: nonaktif, permintaan, lalu stok kurang.
 * Syarat yang sama dicek ulang di SQL buatPesanan() (lib/pembayaran-toko/pesanan.ts).
 */
export function kendalaProdukKeranjang(p: {
  statusProduk: string;
  caraBeli: string;
  jumlah: number;
  stok: number;
}): KendalaProduk | null {
  if (p.statusProduk !== "aktif") return "nonaktif";
  if (p.caraBeli !== "keranjang") return "permintaan";
  if (p.jumlah > p.stok) return "stok_kurang";
  return null;
}
