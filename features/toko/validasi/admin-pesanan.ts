import { z } from "zod";

// Skema isian actions/admin-pesanan.ts (kode tugas 3.9, CONTRIBUTING 9.8).
// Status tujuan tidak masuk skema: "Tandai selesai" selalu dibayar → selesai, dan syarat
// status asal ditulis di UPDATE-nya sendiri (CONTRIBUTING 6.2).

const ID_TIDAK_VALID = { error: "Pesanan tidak valid." };

/** Isian form "Tandai selesai" di halaman detail pesanan admin. */
export const skemaTandaiSelesai = z.object({
  idTransaksi: z.coerce
    .number(ID_TIDAK_VALID)
    .int(ID_TIDAK_VALID)
    .positive(ID_TIDAK_VALID),
});

export type InputTandaiSelesai = z.infer<typeof skemaTandaiSelesai>;
