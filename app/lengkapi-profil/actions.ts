"use server";

import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { requireLogin } from "@/lib/require-login";
import { skemaLengkapiProfil } from "@/features/akun/validasi/lengkapi-profil";

/** Menyimpan isian profil pelanggan yang login melalui Google. */
export async function lengkapiProfil(props: {
  username: string;
  namaPelanggan: string;
  nomorTelp: string;
  alamat: string;
  tanggalLahir: string;
}) {
  // 1. Pastikan sesi dan identitas akun valid sebelum memeriksa isian.
  const cek = await requireLogin();
  if (!cek.ok) return { error: cek.pesan };
  const idUser = cek.idUser;

  // 2. Validasi dan normalisasi input sebelum query database.
  const hasil = skemaLengkapiProfil.safeParse(props);
  if (!hasil.success) {
    return { error: hasil.error.issues[0]?.message ?? "Isian tidak valid." };
  }
  const { username, namaPelanggan, nomorTelp, alamat, tanggalLahir } = hasil.data;

  try {
    // 3. Pastikan username unik lalu simpan profil akun.
    const [checkUserTerpakai] = await getDb()
      .select()
      .from(users)
      .where(and(eq(users.username, username), ne(users.idUser, idUser)))
      .limit(1);

    if (checkUserTerpakai) {
      return { error: "Username sudah dipakai!" };
    }

    await getDb()
      .update(users)
      .set({
        username: username,
        namaPelanggan: namaPelanggan,
        nomorTelp: nomorTelp,
        alamat: alamat,
        tanggalLahir: tanggalLahir,
      })
      .where(eq(users.idUser, idUser));

    return { success: true };
  } catch (error) {
    console.error("Lengkapi profil error:", error);
    return { error: "Terjadi kesalahan saat melengkapi profil" };
  }
}
