"use server";

import { requireLogin } from "@/lib/require-login";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { skemaEditProfil } from "@/features/akun/validasi/edit-profil";

/** Memperbarui profil milik pelanggan yang sedang login. */
export async function updateProfil(props: {
  username: string;
  namaPelanggan: string;
  nomorTelp: string;
  alamat: string;
  tanggalLahir: string;
}) {
  // 1. Pastikan sesi valid sebelum memproses input.
  const cek = await requireLogin();
  if (!cek.ok) return { error: cek.pesan };
  const idUser = cek.idUser;

  // 2. Validasi dan normalisasi input dengan skema akun.
  const hasil = skemaEditProfil.safeParse(props);
  if (!hasil.success) {
    return { error: hasil.error.issues[0]?.message ?? "Isian tidak valid." };
  }
  const { username, namaPelanggan, nomorTelp, alamat, tanggalLahir } = hasil.data;

  try {
    // 3. Pastikan username unik lalu simpan perubahan profil.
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
        updatedAt: new Date(),
      })
      .where(eq(users.idUser, idUser));

    return { success: true };
  } catch (error) {
    console.error("Update profil error:", error);
    return { error: "Terjadi kesalahan saat memperbarui profil" };
  }
}
