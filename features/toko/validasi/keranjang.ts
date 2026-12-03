import { z } from "zod";

// Skema argumen Server Action keranjang di app/toko/keranjang/actions.ts (kode tugas 3.16,
// CONTRIBUTING 9.8). Aksi itu masih di app/ dari sebelum struktur features/, jadi
// pasangannya dinamai keranjang.ts. Tanpa "use server" dan tanpa "server-only", sama
// seperti skema validasi lain.
//
// Argumennya angka dari komponen klien, bukan teks form, jadi tanpa z.coerce: teks "3",
// true, null, desimal, 0, dan bilangan negatif ditolak, sama ketatnya dengan cek
// Number.isInteger() sebelum 3.16. Pesannya juga sama dengan pesan sebelum 3.16.

const PRODUK_ATAU_JUMLAH_TIDAK_VALID = {
  error: "Produk atau jumlah tidak valid.",
};
const ID_PRODUK_TIDAK_VALID = { error: "ID produk tidak valid." };

/** Angka bulat lebih dari 0, dengan satu pesan untuk semua penolakan. */
function bulatPositif(pesan: { error: string }) {
  return z.number(pesan).int(pesan).positive(pesan);
}

/**
 * Produk dan jumlah untuk tambahKeKeranjang() dan ubahJumlahKeranjang(). Argumen yang
 * tidak dikirim, bukan angka, desimal, atau kurang dari 1 ditolak dengan satu pesan.
 */
export const skemaItem = z.object(
  {
    produkId: bulatPositif(PRODUK_ATAU_JUMLAH_TIDAK_VALID),
    jumlah: bulatPositif(PRODUK_ATAU_JUMLAH_TIDAK_VALID),
  },
  PRODUK_ATAU_JUMLAH_TIDAK_VALID,
);

export type InputItem = z.infer<typeof skemaItem>;

/** ID produk untuk hapusDariKeranjang(). */
export const skemaHapus = z.object({
  produkId: bulatPositif(ID_PRODUK_TIDAK_VALID),
});

export type InputHapus = z.infer<typeof skemaHapus>;
