import { z } from "zod";
import { STATUS_PERMINTAAN } from "../types";
import { DAFTAR_STATUS_PERMINTAAN } from "../aturan";

// Skema input halaman dan aksi admin permintaan produk (kode tugas 3.7,
// CONTRIBUTING 9.8). File ini dipakai halaman server dan form klien, jadi
// tidak memakai "use server" maupun "server-only".
// idUser dan peran tidak pernah masuk ke skema: semuanya dari sesi
// (CONTRIBUTING 7.2, 9.8). statusAsal boleh masuk skema karena hanya
// dipakai sebagai syarat UPDATE bersyarat (CONTRIBUTING 6.2): kalau
// dipalsukan, tidak ada baris yang berubah.

const ID_TIDAK_VALID = { error: "Permintaan tidak valid." };

/** Teks catatan admin: dipangkas, maksimal 1.000 karakter. */
const catatanAdminSchema = z
  .string()
  .trim()
  .max(1000, { error: "Catatan paling banyak 1.000 karakter." })
  .nullish()
  .transform((nilai) => (nilai ? nilai : null));

/** Isian form ubah status di halaman detail admin. */
export const skemaUbahStatus = z.object({
  idPermintaan: z.coerce
    .number(ID_TIDAK_VALID)
    .int(ID_TIDAK_VALID)
    .positive(ID_TIDAK_VALID),
  // Syarat transisi dan UPDATE bersyarat memakai status asal dari form
  // (CONTRIBUTING 6.2): kalau status sudah berubah di tempat lain,
  // baris tidak ditemukan dan tidak ada yang ditimpa.
  statusAsal: z.enum(STATUS_PERMINTAAN, { error: "Status asal tidak dikenal." }),
  // Tujuan hanya divalidasi sebagai enum; syarat "boleh dari status apa"
  // diperiksa Server Action (CONTRIBUTING 6.2, 7.2 no. 3).
  status: z.enum(STATUS_PERMINTAAN, { error: "Status tidak dikenal." }),
  catatanAdmin: catatanAdminSchema,
});

export type InputUbahStatus = z.infer<typeof skemaUbahStatus>;

/** Nama isian form ubah status; sama dengan atribut name di form. */
export type IsianUbahStatus = keyof z.input<typeof skemaUbahStatus>;

/** Pesan error per isian, bentuk dari z.flattenError(...).fieldErrors. */
export type GalatIsianUbahStatus = Partial<Record<IsianUbahStatus, string[]>>;

/** Teks isian yang sudah diketik, dikembalikan ke form saat gagal. */
export type NilaiIsianUbahStatus = Partial<
  Record<IsianUbahStatus, string>
>;

/** Filter ?status= halaman daftar admin permintaan. Kosong berarti semua. */
export const skemaFilterStatus = z.object({
  status: z.preprocess(
    (nilai) => (nilai === "" ? undefined : nilai),
    z
      .enum(DAFTAR_STATUS_PERMINTAAN, { error: "Status tidak dikenal." })
      .optional(),
  ),
});

export type FilterStatusPermintaan = z.infer<typeof skemaFilterStatus>;

/** ID permintaan dari segmen [id] halaman detail admin. */
export const skemaIdPermintaan = z.object({
  id: z.coerce
    .number(ID_TIDAK_VALID)
    .int(ID_TIDAK_VALID)
    .positive(ID_TIDAK_VALID),
});

export type InputIdPermintaan = z.infer<typeof skemaIdPermintaan>;
