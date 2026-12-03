import { z } from "zod";
import { STATUS_TRANSAKSI } from "../types";

// Skema parameter URL untuk queries/pesanan.ts (kode tugas 3.9, CONTRIBUTING 9.8):
// filter ?status= di daftar pesanan admin, serta segmen [id] di detail pesanan admin dan
// nota pelanggan (queries/nota.ts).
// Tanpa "use server" dan tanpa "server-only", sama seperti skema validasi lain.

const ID_TIDAK_VALID = { error: "Pesanan tidak valid." };

/**
 * Filter ?status= halaman daftar pesanan toko admin. Kosong atau tidak dikirim berarti
 * semua status; diisi tetapi di luar STATUS_TRANSAKSI berarti ditolak (CONTRIBUTING 9.3).
 */
export const skemaFilterStatusPesanan = z.object({
  status: z.preprocess(
    (nilai) => (nilai === "" ? undefined : nilai),
    z.enum(STATUS_TRANSAKSI, { error: "Status tidak dikenal." }).optional(),
  ),
});

export type FilterStatusPesanan = z.infer<typeof skemaFilterStatusPesanan>;

/** ID pesanan (transaksi) dari segmen [id]: detail pesanan admin dan nota pelanggan. */
export const skemaIdPesanan = z.object({
  id: z.coerce
    .number(ID_TIDAK_VALID)
    .int(ID_TIDAK_VALID)
    .positive(ID_TIDAK_VALID),
});

export type InputIdPesanan = z.infer<typeof skemaIdPesanan>;
