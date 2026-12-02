import { z } from "zod";

// Skema input halaman admin toko mitra (kode tugas 3.4, CONTRIBUTING 9.8).
// Berkas ini dipakai halaman server untuk memvalidasi URL dan Server Action
// untuk memvalidasi isian form, jadi tidak memakai "use server" maupun
// "server-only". idUser, peran, dan nilai turunan database tidak ada di sini.

const ID_TIDAK_VALID = { error: "Toko tidak valid." };

/** ID toko dari segmen [id] halaman ubah admin atau dari aksi nonaktifkan. */
export const skemaIdToko = z.object({
  idToko: z.coerce
    .number(ID_TIDAK_VALID)
    .int(ID_TIDAK_VALID)
    .positive(ID_TIDAK_VALID),
});

export type InputIdToko = z.infer<typeof skemaIdToko>;

/** Nama isian teks form toko; sama dengan atribut name di form. */
export const ISIAN_TEKS_TOKO = [
  "namaToko",
  "alamat",
  "koordinat",
  "jamBuka",
  "kontak",
] as const;

export type IsianTeksToko = (typeof ISIAN_TEKS_TOKO)[number];

/** Teks wajib: dipangkas, tidak kosong, dengan batas panjang kolom teks. */
function teksWajib(label: string, maksimal: number) {
  return z
    .string({ error: `${label} wajib diisi.` })
    .trim()
    .min(1, { error: `${label} wajib diisi.` })
    .max(maksimal, { error: `${label} paling banyak ${maksimal} karakter.` });
}

/** Teks opsional: kosong atau tidak dikirim disimpan null. */
function teksOpsional(label: string, maksimal: number) {
  return z
    .string()
    .trim()
    .max(maksimal, { error: `${label} paling banyak ${maksimal} karakter.` })
    .nullish()
    .transform((nilai) => (nilai ? nilai : null));
}

// Satu isian tempel dari Google Maps: "lat, lng". Dibatasi 6 angka di belakang
// koma karena kolom numeric(9,6); angka lebih panjang hanya akan dibulatkan
// Postgres diam-diam, jadi lebih jujur ditolak di sini.
const POLA_KOORDINAT = /^(-?\d{1,3}(?:\.\d{1,6})?)\s*,\s*(-?\d{1,3}(?:\.\d{1,6})?)$/;

/**
 * Satu isian koordinat hasil tempel Google Maps, dipecah server menjadi
 * latitude dan longitude. Gagal jika format salah atau di luar rentang.
 */
export const skemaKoordinat = z
  .string({ error: "Koordinat wajib diisi." })
  .trim()
  .transform((nilai, ctx) => {
    const cocok = POLA_KOORDINAT.exec(nilai);
    if (!cocok) {
      ctx.addIssue({
        code: "custom",
        message:
          "Tempel koordinat dari Google Maps, misalnya -7.7829, 110.3671.",
      });
      return z.NEVER;
    }

    const latitude = Number(cocok[1]);
    const longitude = Number(cocok[2]);

    // Rentang juga dijaga CHECK di database; ini supaya pesannya jelas di form.
    if (!(latitude >= -90 && latitude <= 90)) {
      ctx.addIssue({
        code: "custom",
        message: "Latitude harus antara -90 dan 90.",
      });
      return z.NEVER;
    }
    if (!(longitude >= -180 && longitude <= 180)) {
      ctx.addIssue({
        code: "custom",
        message: "Longitude harus antara -180 dan 180.",
      });
      return z.NEVER;
    }

    return { latitude, longitude };
  });

// Centang produk aktif. ID ganda dibuang supaya tidak ada baris produk_toko
// ganda (kunci gabungan tetap mencegahnya di database).
const produkIds = z
  .array(
    z.coerce
      .number({ error: "Pilihan produk tidak valid." })
      .int({ error: "Pilihan produk tidak valid." })
      .positive({ error: "Pilihan produk tidak valid." }),
  )
  .max(200, { error: "Pilihan produk terlalu banyak." })
  .transform((daftar) => [...new Set(daftar)]);

/**
 * Isian form tambah dan ubah toko mitra. Koordinat dipecah menjadi latitude dan
 * longitude; produk hanya boleh dari daftar produk aktif yang dikirim form.
 */
export const skemaToko = z.object({
  namaToko: teksWajib("Nama toko", 200),
  alamat: teksWajib("Alamat", 500),
  koordinat: skemaKoordinat,
  jamBuka: teksOpsional("Jam buka", 200),
  kontak: teksOpsional("Kontak", 200),
  aktif: z.preprocess(
    (nilai) => nilai === "on" || nilai === "true" || nilai === true,
    z.boolean(),
  ),
  produkIds: z.preprocess(
    (nilai) => (Array.isArray(nilai) ? nilai : []),
    produkIds,
  ),
});

export type InputToko = z.infer<typeof skemaToko>;

/** Teks yang diketik admin, dikembalikan ke form saat validasi gagal. */
export type NilaiIsianToko = Partial<Record<IsianTeksToko, string>> & {
  aktif?: boolean;
  produkIds?: string[];
};

/** Pesan error per isian, bentuk dari z.flattenError(...).fieldErrors. */
export type GalatIsianToko = Partial<
  Record<IsianTeksToko | "produkIds", string[]>
>;
