import { z } from "zod";
import { POLA_AKUN, tanggalLahirValid } from "../aturan";

const TEKS_WAJIB = (nama: string, maks: number) =>
  z
    .string()
    .trim()
    .min(1, { error: `${nama} wajib diisi.` })
    .max(maks, {
      error: `${nama} terlalu panjang.`,
    });

/** Skema validasi data yang dikirim form pendaftaran akun. */
export const skemaRegistrasi = z
  .object({
    username: TEKS_WAJIB("Username", 30).regex(POLA_AKUN.username, {
      error: "Username 3–30 karakter, hanya huruf, angka, dan garis bawah!",
    }),
    namaPelanggan: TEKS_WAJIB("Nama lengkap", 100).regex(
      POLA_AKUN.namaPelanggan,
      { error: "Nama hanya boleh berisi huruf, spasi, titik, dan strip!" },
    ),
    email: TEKS_WAJIB("Email", 254).pipe(
      z.email({ error: "Email tidak valid." }),
    ),
    password: z.string().min(8, { error: "Password minimal 8 karakter." }),
    nomorTelp: TEKS_WAJIB("Nomor telepon", 16).regex(POLA_AKUN.nomorTelp, {
      error: "Nomor telepon 9–15 angka, boleh diawali (+)!",
    }),
    alamat: TEKS_WAJIB("Alamat", 200).min(5, {
      error: "Alamat harus memiliki 5-200 karakter!",
    }),
    tanggalLahir: TEKS_WAJIB("Tanggal lahir", 10).refine(tanggalLahirValid, {
      error: "Tanggal lahir tidak valid atau tidak boleh di masa depan.",
    }),
    confirmPassword: z.string({ error: "Konfirmasi password wajib diisi." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Password dan konfirmasi password tidak sama.",
  });

export type InputRegistrasi = z.infer<typeof skemaRegistrasi>;
