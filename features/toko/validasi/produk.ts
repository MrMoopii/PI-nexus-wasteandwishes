import { z } from "zod";

// Skema parameter URL untuk queries/produk.ts (kode tugas 3.16, CONTRIBUTING 9.8): segmen
// [id] halaman detail produk /toko/detail/[id], yang sebelumnya dicek manual di page.tsx.
// Tanpa "use server" dan tanpa "server-only", sama seperti skema validasi lain.

const ID_TIDAK_VALID = { error: "Produk tidak valid." };

/** ID produk dari segmen [id]. Kosong, bukan angka, desimal, atau kurang dari 1 ditolak. */
export const skemaIdProduk = z.object({
  id: z.coerce
    .number(ID_TIDAK_VALID)
    .int(ID_TIDAK_VALID)
    .positive(ID_TIDAK_VALID),
});

export type InputIdProduk = z.infer<typeof skemaIdProduk>;
