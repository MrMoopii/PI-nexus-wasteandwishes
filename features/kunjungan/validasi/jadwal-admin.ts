import { z } from "zod";

// Skema input halaman /admin/jadwal-kunjungan (perbaikan kode tugas 2.2,
// CONTRIBUTING 9.8). Dipakai query di queries/jadwal-admin.ts untuk memvalidasi
// searchParams. Tanpa "use server" dan "server-only", jadi komponen klien boleh
// memakai tipe yang sama. Halaman ini hanya membaca data.

/** Pilihan filter. Hanya satu filter yang dipakai pada satu waktu. */
export const MODE_FILTER_JADWAL = ["tanggal", "instansi"] as const;

export type ModeFilterJadwal = (typeof MODE_FILTER_JADWAL)[number];

/** Filter yang sudah divalidasi dan dipakai query. */
export type FilterJadwal =
  | { mode: "tanggal"; tanggal: string }
  | { mode: "instansi"; instansi: string };

/** Isian kosong atau tidak dikirim dianggap tidak ada. */
function kosongJadiUndefined(nilai: unknown): unknown {
  return nilai === "" || nilai === null ? undefined : nilai;
}

/**
 * Filter halaman jadwal kunjungan. `mode` bawaan "tanggal". Tanggal kosong berarti
 * hari ini (diisi query). Mode "instansi" wajib disertai nama instansi.
 */
export const skemaFilterJadwal = z
  .object({
    mode: z.preprocess(
      kosongJadiUndefined,
      z
        .enum(MODE_FILTER_JADWAL, { error: "Filter tidak dikenal." })
        .default("tanggal"),
    ),
    tanggal: z.preprocess(
      kosongJadiUndefined,
      z.iso.date({ error: "Tanggal tidak valid." }).optional(),
    ),
    instansi: z.preprocess(
      kosongJadiUndefined,
      z
        .string({ error: "Nama instansi tidak valid." })
        .trim()
        .min(1, { error: "Nama instansi tidak valid." })
        .max(200, { error: "Nama instansi paling banyak 200 karakter." })
        .optional(),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "instansi" && !data.instansi) {
      ctx.addIssue({
        code: "custom",
        message: "Pilih nama instansi.",
        path: ["instansi"],
      });
    }
  });

export type InputFilterJadwal = z.infer<typeof skemaFilterJadwal>;
