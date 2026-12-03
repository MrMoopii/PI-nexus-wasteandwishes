import { z } from "zod";

// Tujuan kembali setelah masuk, daftar, atau melengkapi profil (kode tugas 3.12), dibaca dari
// ?callbackUrl= di halaman login, daftar, dan lengkapi profil. Tanpa "server-only", karena
// form login dan daftar adalah komponen klien.
// Hanya path di situs sendiri yang diterima. Browser membaca "//situs-lain.com" dan
// "/\situs-lain.com" sebagai alamat situs lain, dan membuang tab atau baris baru di URL
// sehingga "/<tab>/situs-lain.com" menjadi "//situs-lain.com". Ketiganya ditolak supaya
// tautan login tidak bisa dipakai mengirim pengguna ke situs lain (open redirect).

/** Path internal: diawali satu "/" yang tidak diikuti "/" atau "\", tanpa tab dan baris baru. */
const skemaCallbackUrl = z
  .string()
  .max(2048)
  .regex(/^\/(?![/\\])[^\t\n\r]*$/);

/**
 * callbackUrl dari URL jika berupa path di situs sendiri, null jika kosong atau tidak aman.
 * Untuk null, pemanggil memakai tujuan bawaannya sendiri (misalnya beranda).
 */
export function jalurKembaliAman(nilai: unknown): string | null {
  const hasil = skemaCallbackUrl.safeParse(nilai);
  return hasil.success ? hasil.data : null;
}

/**
 * Menambahkan ?callbackUrl= ke sebuah path, supaya tujuan kembali ikut terbawa saat pindah
 * antar-halaman login, daftar, dan lengkapi profil. kembaliKe null berarti path apa adanya.
 */
export function tambahCallbackUrl(
  jalur: string,
  kembaliKe: string | null,
): string {
  if (kembaliKe === null) return jalur;
  return `${jalur}?callbackUrl=${encodeURIComponent(kembaliKe)}`;
}
