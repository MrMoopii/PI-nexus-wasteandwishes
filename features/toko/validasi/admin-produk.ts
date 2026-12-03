import { z } from "zod";
import { CARA_BELI } from "../types";

// Skema isian form produk admin, pasangan app/admin/produk/actions.ts (CONTRIBUTING 9.8).
// skemaCaraBeli (3.12) dipindah ke sini di 3.16 bersama skema stok. Isian lain di aksi itu
// masih dicek manual dari sebelum aturan 9.8.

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
