import { z } from "zod";

// Skema input halaman admin toko mitra (kode tugas 3.4, CONTRIBUTING 9.8).
// Berkas ini dipakai halaman server untuk memvalidasi URL dan Server Action
// untuk memvalidasi isian form, jadi tidak memakai "use server" maupun
// "server-only". idUser, peran, dan nilai turunan database tidak ada di sini.

const ID_TIDAK_VALID = { error: "Toko tidak valid." };

/** ID toko dari segmen [id] halaman ubah admin atau dari aksi hapus toko. */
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
  "linkMaps",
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

// Satu isian tempel dari Google Maps: "lat, lng". Klik kanan di Google Maps
// menyalin sampai sekitar 15 angka di belakang koma, jadi panjangnya tidak
// dibatasi (sebelum 3.5 dibatasi 6 dan salinan Google Maps ikut ditolak).
const POLA_KOORDINAT = /^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/;

/**
 * Dibulatkan ke 6 angka di belakang koma (sekitar 0,1 m), ketelitian kolom
 * numeric(9,6). Dibulatkan di sini, bukan oleh Postgres, supaya nilai yang
 * dicek rentangnya sama dengan yang disimpan. toFixed membulatkan nilai
 * absolutnya, jadi angka negatif dibulatkan sama seperti angka positif
 * (Math.round membulatkan -2.0000005 ke -2).
 */
function bulatkanKoordinat(teks: string): number {
  return Number(Number(teks).toFixed(6));
}

// Batas latitude wilayah Indonesia, dari Pulau Rote (sekitar -11) sampai Sabang
// (sekitar 6). Lebih sempit dari CHECK -90…90 di database, supaya minus yang
// lupa diketik (7.7829 untuk Yogyakarta) ditolak, bukan tersimpan sebagai titik
// di utara khatulistiwa (ditambahkan 3.5).
const LATITUDE_MIN = -11;
const LATITUDE_MAKS = 6;

/**
 * Satu isian koordinat hasil tempel Google Maps, dipecah server menjadi
 * latitude dan longitude. Gagal jika format salah, latitude di luar wilayah
 * Indonesia, atau longitude di luar rentang.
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

    const latitude = bulatkanKoordinat(cocok[1]);
    const longitude = bulatkanKoordinat(cocok[2]);

    if (!(latitude >= LATITUDE_MIN && latitude <= LATITUDE_MAKS)) {
      ctx.addIssue({
        code: "custom",
        message: `Latitude harus antara ${LATITUDE_MIN} dan ${LATITUDE_MAKS} (wilayah Indonesia). Lokasi di selatan khatulistiwa diawali minus, misalnya Yogyakarta -7.7829.`,
      });
      return z.NEVER;
    }
    // Rentang longitude juga dijaga CHECK di database; ini supaya pesannya
    // jelas di form.
    if (!(longitude >= -180 && longitude <= 180)) {
      ctx.addIssue({
        code: "custom",
        message: "Longitude harus antara -180 dan 180.",
      });
      return z.NEVER;
    }

    return { latitude, longitude };
  });

// Link Google Maps yang diterima: link pendek dari tombol Bagikan, atau alamat
// halaman Google Maps dari address bar. Link ini tampil di halaman publik,
// jadi link ke situs lain ditolak (ditambahkan 3.5).
const HOST_LINK_PENDEK = "maps.app.goo.gl";
const HOST_MAPS = new Set(["maps.google.com", "maps.google.co.id"]);
const HOST_GOOGLE = new Set([
  "google.com",
  "www.google.com",
  "google.co.id",
  "www.google.co.id",
]);

/** true jika teks adalah link https ke Google Maps (lihat HOST_* di atas). */
function linkGoogleMaps(teks: string): boolean {
  if (!URL.canParse(teks)) return false;
  const url = new URL(teks);
  if (url.protocol !== "https:") return false;
  if (url.hostname === HOST_LINK_PENDEK) return url.pathname.length > 1;
  if (HOST_MAPS.has(url.hostname)) return true;
  return HOST_GOOGLE.has(url.hostname) && url.pathname.startsWith("/maps");
}

/**
 * Link Google Maps toko untuk tombol "Buka di Google Maps" di /toko-terdekat.
 * Wajib, juga saat mengubah toko lama yang belum punya link. Gagal jika kosong,
 * terlalu panjang, atau bukan link https Google Maps.
 */
export const skemaLinkMaps = teksWajib("Link Google Maps", 2000).refine(
  linkGoogleMaps,
  {
    error:
      "Tempel link dari tombol Bagikan di Google Maps, misalnya https://maps.app.goo.gl/AbCd1234.",
  },
);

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
 * longitude untuk menghitung jarak, link Google Maps untuk tombol di halaman
 * publik; produk hanya boleh dari daftar produk aktif yang dikirim form.
 */
export const skemaToko = z.object({
  namaToko: teksWajib("Nama toko", 200),
  alamat: teksWajib("Alamat", 500),
  koordinat: skemaKoordinat,
  linkMaps: skemaLinkMaps,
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
