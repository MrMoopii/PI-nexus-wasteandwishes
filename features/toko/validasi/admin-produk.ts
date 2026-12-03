import { z } from "zod";
import { CARA_BELI } from "../types";

// Skema isian form produk admin, pasangan app/admin/produk/actions.ts (CONTRIBUTING 9.8).
// skemaCaraBeli (3.12) dipindah ke sini di 3.16 bersama skema stok. Isian lain di aksi itu
// masih dicek manual di aksinya; skema di bawah hanya memastikan bentuknya teks (4.6).

/** Cara beli valid; nilai di luar daftar ditolak sebelum ditulis ke database (3.12). */
export const skemaCaraBeli = z.enum(CARA_BELI);

const STOK_TIDAK_VALID = { error: "Stok harus berupa angka tidak negatif" };
const STOK_AWAL_TIDAK_VALID = {
  error: "Stok awal di form tidak terbaca. Muat ulang halaman, lalu ubah lagi.",
};

/**
 * Angka bulat 0 atau lebih dari isian teks. Kosong, hanya spasi, atau tidak dikirim ditolak,
 * karena z.coerce mengubah teks kosong menjadi 0.
 */
function angkaStok(pesan: { error: string }) {
  return z.preprocess(
    (nilai) =>
      nilai === null || (typeof nilai === "string" && nilai.trim() === "")
        ? undefined
        : nilai,
    z.coerce.number(pesan).int(pesan).nonnegative(pesan),
  );
}

/**
 * Stok baru dan stok yang dilihat admin saat form ubah dibuka (jumlahStokLama). Stok lama
 * hanya syarat UPDATE di updateProduk(), bukan izin (CONTRIBUTING 6.2).
 */
export const skemaStokProduk = z.object({
  jumlahStok: angkaStok(STOK_TIDAK_VALID),
  jumlahStokLama: angkaStok(STOK_AWAL_TIDAK_VALID),
});

export type InputStokProduk = z.infer<typeof skemaStokProduk>;

/** Isian teks form. Tidak dikirim atau berupa File dianggap kosong, lalu ditolak aksinya. */
const teks = z.string().catch("");

/**
 * Isian teks form tambah produk. Aturan isi (wajib, angka positif) tetap dicek di
 * tambahProduk() supaya pesan dan urutannya tidak berubah.
 */
export const skemaIsianTambahProduk = z.object({
  namaProduk: teks,
  jenisProduk: teks,
  hargaProduk: teks,
  jumlahStok: teks,
  deskripsi: teks,
  berat: teks,
  fotoList: teks,
  deletedFileIds: teks,
});

/** Isian teks form ubah produk. Stok divalidasi terpisah oleh skemaStokProduk. */
export const skemaIsianUbahProduk = skemaIsianTambahProduk
  .omit({ jumlahStok: true })
  .extend({ idProduk: teks });

/** Isian form hapus produk. */
export const skemaIsianHapusProduk = z.object({ idProduk: teks });
