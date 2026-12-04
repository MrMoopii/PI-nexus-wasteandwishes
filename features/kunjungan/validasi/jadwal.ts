import { z } from "zod";

// Bagian validasi yang dipakai bersama beberapa aksi dan skema kunjungan
// (kode tugas 2.2, CONTRIBUTING 9.8). Tanpa "use server" dan "server-only",
// jadi form klien boleh memakai skema yang sama. Id admin selalu dari sesi.
// Skema khusus "Buat kunjungan" dihapus bersama halamannya; yang tersisa di sini
// adalah pembantu yang masih dipakai validasi/hari-libur.ts dan aksi lain.

/** Teks yang diketik admin, dikembalikan ke form saat gagal. */
export type NilaiIsian<K extends string> = Partial<Record<K, string>>;

/** Pesan error per isian, bentuk dari z.flattenError(...).fieldErrors. */
export type GalatIsian<K extends string> = Partial<Record<K, string[]>>;

/** Tanggal dari <input type="date">: wajib, "YYYY-MM-DD", dan ada di kalender. */
export function tanggalWajib(label: string) {
  return z
    .string({ error: `${label} wajib diisi.` })
    .min(1, { error: `${label} wajib diisi.` })
    .pipe(z.iso.date({ error: `${label} tidak valid.` }));
}

/** Isian teks form apa adanya, untuk divalidasi lalu dikembalikan ke form saat gagal. */
export function teksIsian<K extends string>(
  formData: FormData,
  nama: readonly K[],
): NilaiIsian<K> {
  const nilai: NilaiIsian<K> = {};
  for (const kunci of nama) {
    const isian = formData.get(kunci);
    if (typeof isian === "string") nilai[kunci] = isian;
  }
  return nilai;
}
