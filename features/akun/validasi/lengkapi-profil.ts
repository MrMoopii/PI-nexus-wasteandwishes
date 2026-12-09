import { z } from "zod";
import { POLA_AKUN, tanggalLahirValid } from "../aturan";

/** Skema validasi isian profil yang dilengkapi setelah login Google. */
export const skemaLengkapiProfil = z.object({
  username: z.string().trim().min(3, { error: "Username wajib diisi." }).max(30)
    .regex(POLA_AKUN.username, { error: "Username 3–30 karakter, hanya huruf, angka, dan garis bawah!" }),
  namaPelanggan: z.string().trim().min(2, { error: "Nama lengkap wajib diisi." }).max(100)
    .regex(POLA_AKUN.namaPelanggan, { error: "Nama hanya boleh berisi huruf, spasi, titik, dan strip!" }),
  nomorTelp: z.string().trim().transform((nilai) => nilai.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(POLA_AKUN.nomorTelp, { error: "Nomor telepon 9–15 angka, boleh diawali (+)!" })),
  alamat: z.string().trim().min(5, { error: "Alamat harus memiliki 5-200 karakter!" }).max(200),
  tanggalLahir: z.string().trim().refine(tanggalLahirValid, {
    error: "Tanggal lahir tidak valid atau tidak boleh di masa depan.",
  }),
});

export type InputLengkapiProfil = z.infer<typeof skemaLengkapiProfil>;
