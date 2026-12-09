"use server";

import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { skemaRegistrasi } from "@/features/akun/validasi/registrasi";

/** Membuat akun baru setelah seluruh isian registrasi lolos validasi. */
export async function register(formData: unknown) {
  const hasil = skemaRegistrasi.safeParse(formData);
  if (!hasil.success) {
    return { error: hasil.error.issues[0]?.message ?? "Isian tidak valid." };
  }
  const { username, namaPelanggan, email: emailAsli, password, nomorTelp, alamat, tanggalLahir } = hasil.data;
  const email = emailAsli.toLowerCase();

  try {
    // 1. Cegah email dan username ganda.
    const [checkEmailTerpakai] = await getDb()
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (checkEmailTerpakai) {
      return { error: "Email sudah terdaftar" };
    }

    const [existingUsername] = await getDb()
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existingUsername) {
      return { error: "Username sudah dipakai!" };
    }

    // 2. Hash password sebelum menyimpan akun.
    const hashedPassword = await bcrypt.hash(password, 12);

    // 3. Simpan akun dengan peran pelanggan.
    await getDb().insert(users).values({
      username: username,
      namaPelanggan: namaPelanggan,
      peran: "user",
      password: hashedPassword,
      email: email,
      nomorTelp: nomorTelp,
      alamat: alamat,
      tanggalLahir: tanggalLahir,
    });

    return { success: true };
  } catch (error) {
    console.error("Register error:", error);
    return { error: "Terjadi kesalahan saat mendaftar" };
  }
}
