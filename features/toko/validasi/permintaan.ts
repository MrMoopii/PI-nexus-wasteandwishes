import { z } from "zod";
import {
  validasiAlamat,
  validasiNamaPelanggan,
  validasiNomorTelp,
} from "@/lib/validasi-profil";

/** Isian form permintaan produk oleh pelanggan (kode tugas 3.6). */
export const ISIAN_PERMINTAAN = [
  "jumlahKg",
  "namaPic",
  "telpPic",
  "alamatPengiriman",
  "catatan",
] as const;

export type IsianPermintaan = (typeof ISIAN_PERMINTAAN)[number];

/** Teks isian yang sudah diketik, dikembalikan ke form saat gagal. */
export type NilaiIsianPermintaan = Partial<
  Record<IsianPermintaan, string>
>;

/** Pesan error per isian, bentuk dari z.flattenError(...).fieldErrors. */
export type GalatIsianPermintaan = Partial<
  Record<IsianPermintaan, string[]>
>;

function aturanProfil(
  skema: z.ZodString,
  validasi: (nilai: string) => string | null,
) {
  return skema.superRefine((nilai, ctx) => {
    const pesan = validasi(nilai);
    if (pesan !== null) ctx.addIssue(pesan);
  });
}

/**
 * Isian form permintaan produk di detail produk (3.6).
 * Jumlah kg lebih dari 0 dan maksimal dua angka di belakang koma,
 * sesuai CHECK permintaan_produk_jumlah_kg_positif dan numeric(10,2).
 */
export const skemaPermintaan = z.object({
  idProduk: z.coerce
    .number({ error: "Produk tidak valid." })
    .int({ error: "Produk tidak valid." })
    .positive({ error: "Produk tidak valid." }),
  jumlahKg: z.coerce
    .number({ error: "Jumlah kg harus berupa angka." })
    .positive({ error: "Jumlah kg harus lebih dari 0." })
    .max(100000, { error: "Jumlah kg terlalu besar." })
    .refine((nilai) => {
      const desimal = String(nilai).split(".")[1];
      return desimal === undefined || desimal.length <= 2;
    }, {
      error: "Jumlah kg maksimal dua angka di belakang koma.",
    }),
  namaPic: aturanProfil(
    z.string().trim().min(1, { error: "Nama PIC wajib diisi." }),
    validasiNamaPelanggan,
  ),
  telpPic: aturanProfil(
    z
      .string()
      .trim()
      .min(1, { error: "Telepon PIC wajib diisi." })
      .overwrite((nilai) => nilai.replace(/[\s-]/g, "")),
    validasiNomorTelp,
  ),
  alamatPengiriman: aturanProfil(
    z.string().trim().min(1, { error: "Alamat pengiriman wajib diisi." }),
    validasiAlamat,
  ),
  catatan: z
    .string()
    .trim()
    .max(500, { error: "Catatan paling banyak 500 karakter." })
    .nullish()
    .transform((nilai) => (nilai ? nilai : null)),
});

export type InputPermintaan = z.infer<typeof skemaPermintaan>;

/** Isian form batalkan permintaan oleh pelanggan: hanya id permintaan. */
export const skemaBatal = z.object({
  idPermintaan: z.coerce
    .number({ error: "Permintaan tidak valid." })
    .int({ error: "Permintaan tidak valid." })
    .positive({ error: "Permintaan tidak valid." }),
});

export type InputBatal = z.infer<typeof skemaBatal>;
