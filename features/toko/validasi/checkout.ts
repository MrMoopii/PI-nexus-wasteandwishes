import { z } from "zod";
import {
  validasiAlamat,
  validasiNamaPelanggan,
  validasiNomorTelp,
} from "@/lib/validasi-profil";

// Skema isian form penerima untuk actions/checkout.ts (kode tugas 3.8, CONTRIBUTING 9.8).
// idUser, total, jumlah bayar, dan status tidak pernah masuk ke sini: semuanya dari sesi
// atau dihitung di server dari harga di database (CONTRIBUTING 9.7).

/** Nama isian form checkout. Sama dengan atribut name di form dan kunci skema. */
export const ISIAN_CHECKOUT = [
  "namaPenerima",
  "telpPenerima",
  "alamatPengiriman",
  "catatan",
] as const;

export type IsianCheckout = (typeof ISIAN_CHECKOUT)[number];

/** Teks isian apa adanya, untuk isian awal dari profil dan dikembalikan ke form saat gagal. */
export type NilaiIsianCheckout = Partial<Record<IsianCheckout, string>>;

/** Pesan error per isian, bentuk dari z.flattenError(...).fieldErrors. */
export type GalatIsianCheckout = Partial<Record<IsianCheckout, string[]>>;

const wajib = (label: string) => ({ error: `${label} wajib diisi.` });

/** Teks wajib: dipangkas, tidak boleh kosong atau tidak dikirim. */
function teksWajib(label: string) {
  return z.string(wajib(label)).trim().min(1, wajib(label));
}

/** Memakai aturan profil di lib/validasi-profil.ts supaya aturannya tidak ditulis dua kali. */
function denganAturanProfil(
  skema: z.ZodString,
  validasi: (nilai: string) => string | null,
) {
  return skema.superRefine((nilai, ctx) => {
    const pesan = validasi(nilai);
    if (pesan !== null) ctx.addIssue(pesan);
  });
}

/**
 * Isian form penerima di halaman checkout toko: nama, telepon, alamat, dan catatan.
 * Catatan kosong atau tidak dikirim disimpan null.
 */
export const skemaCheckout = z.object({
  namaPenerima: denganAturanProfil(
    teksWajib("Nama penerima"),
    validasiNamaPelanggan,
  ),
  // Spasi dan strip dibuang dulu, sama seperti form profil.
  telpPenerima: denganAturanProfil(
    teksWajib("Telepon penerima").overwrite((nilai) =>
      nilai.replace(/[\s-]/g, ""),
    ),
    validasiNomorTelp,
  ),
  alamatPengiriman: denganAturanProfil(
    teksWajib("Alamat pengiriman"),
    validasiAlamat,
  ),
  catatan: z
    .string()
    .trim()
    .max(500, { error: "Catatan paling banyak 500 karakter." })
    .nullish()
    .transform((nilai) => (nilai ? nilai : null)),
});

export type InputCheckout = z.infer<typeof skemaCheckout>;
