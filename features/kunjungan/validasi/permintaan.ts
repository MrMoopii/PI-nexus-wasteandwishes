import { z } from "zod";

/** Tanggal kunjungan pada filter Permintaan saya; kosong berarti seluruh riwayat. */
export const skemaFilterPermintaan = z.object({
  tanggal: z.union([
    z.literal(""),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Tanggal filter tidak valid." })
      .refine((nilai) => {
        const tanggal = new Date(`${nilai}T00:00:00Z`);
        return !Number.isNaN(tanggal.getTime()) && tanggal.toISOString().slice(0, 10) === nilai;
      }, { error: "Tanggal filter tidak valid." }),
  ]),
});
