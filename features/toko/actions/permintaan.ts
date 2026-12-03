"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { permintaanProduk, produk, users } from "@/lib/db/schema";
import { requireLogin } from "@/lib/require-login";
import { isCaraBeli } from "../types";
import {
  ISIAN_PERMINTAAN,
  skemaPermintaan,
  skemaBatal,
  type GalatIsianPermintaan,
  type NilaiIsianPermintaan,
} from "../validasi/permintaan";

/** Hasil ajukanPermintaan() untuk useActionState di form detail produk. */
export type HasilPermintaan =
  | { ok: true }
  | {
      ok: false;
      pesan: string;
      galat?: GalatIsianPermintaan;
      nilai?: NilaiIsianPermintaan;
    };

/** Hasil batalkanPermintaan() untuk useActionState di riwayat pelanggan. */
export type HasilBatal =
  | { ok: true; pesan: string }
  | { ok: false; pesan: string };

/** Teks isian apa adanya, hanya untuk dikembalikan ke form saat gagal. */
function nilaiDariForm(formData: FormData): NilaiIsianPermintaan {
  const nilai: NilaiIsianPermintaan = {};
  for (const nama of ISIAN_PERMINTAAN) {
    const isian = formData.get(nama);
    if (typeof isian === "string") nilai[nama] = isian;
  }
  return nilai;
}

/**
 * Pelanggan mengajukan permintaan untuk produk by request.
 * Hanya akun berperan user. Gagal jika belum login, isian salah, produk
 * bukan permintaan, atau produk tidak aktif.
 */
export async function ajukanPermintaan(
  _sebelumnya: HasilPermintaan | null,
  formData: FormData,
): Promise<HasilPermintaan> {
  // 1. Cek sesi sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi isian (CONTRIBUTING 9.8). idUser tidak masuk skema.
  const nilai = nilaiDariForm(formData);
  const hasil = skemaPermintaan.safeParse({
    idProduk: formData.get("idProduk"),
    ...nilai,
  });
  if (!hasil.success) {
    return {
      ok: false,
      pesan: "Periksa kembali isian yang ditandai.",
      galat: z.flattenError(hasil.error).fieldErrors,
      nilai,
    };
  }

  // 3. Hanya peran user. Peran dibaca dari database, bukan dari token (7.3).
  const [akun] = await getDb()
    .select({ peran: users.peran })
    .from(users)
    .where(eq(users.idUser, cek.idUser))
    .limit(1);
  if (!akun || akun.peran !== "user") {
    return {
      ok: false,
      pesan: "Hanya akun pelanggan yang dapat mengajukan permintaan.",
      nilai,
    };
  }

  // 4. Produk harus aktif dan ber-cara_beli permintaan (README toko).
  const [baris] = await getDb()
    .select({
      statusProduk: produk.statusProduk,
      caraBeli: produk.caraBeli,
    })
    .from(produk)
    .where(eq(produk.idProduk, hasil.data.idProduk))
    .limit(1);

  if (!baris || baris.statusProduk !== "aktif" || !isCaraBeli(baris.caraBeli)) {
    return { ok: false, pesan: "Produk tidak ditemukan.", nilai };
  }
  if (baris.caraBeli !== "permintaan") {
    return {
      ok: false,
      pesan: "Produk ini dibeli lewat keranjang, bukan permintaan.",
      nilai,
    };
  }

  // 5. Simpan berstatus baru. Tidak ada pembayaran online untuk permintaan.
  await getDb().insert(permintaanProduk).values({
    idUser: cek.idUser,
    produkId: hasil.data.idProduk,
    jumlahKg: hasil.data.jumlahKg.toFixed(2),
    namaPic: hasil.data.namaPic,
    telpPic: hasil.data.telpPic,
    alamatPengiriman: hasil.data.alamatPengiriman,
    catatan: hasil.data.catatan,
  });

  revalidatePath(`/toko/detail/${hasil.data.idProduk}`);
  return { ok: true };
}

/**
 * Pelanggan membatalkan permintaannya sendiri selama status masih `baru`
 * (kode tugas 3.7). Hanya permintaan `id_user = idUser` dari sesi yang bisa
 * dibatalkan; permintaan akun lain tidak terlihat dan tidak bisa dibatalkan.
 * Gagal jika sudah tidak `baru` atau bukan miliknya (pesan sama, tidak
 * membocorkan keberadaan baris akun lain — pola CONTRIBUTING 7.2 no. 8).
 */
export async function batalkanPermintaan(
  _sebelumnya: HasilBatal | null,
  formData: FormData,
): Promise<HasilBatal> {
  // 1. Cek sesi sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi isian (CONTRIBUTING 9.8). idUser dan status asal tidak masuk
  //    skema: semuanya dari sesi dan database.
  const hasil = skemaBatal.safeParse({
    idPermintaan: formData.get("idPermintaan"),
  });
  if (!hasil.success) {
    return {
      ok: false,
      pesan: hasil.error.issues[0]?.message ?? "Isian tidak valid.",
    };
  }

  // 3. Satu UPDATE bersyarat (CONTRIBUTING 6.2): hanya permintaan milik
  //    sendiri yang masih `baru` yang berubah. Baris kosong berarti bukan
  //    miliknya, sudah berubah, atau tidak ada. catatan_admin tidak ikut
  //    diubah, karena kolom itu diisi admin (3.17).
  const [diubah] = await getDb()
    .update(permintaanProduk)
    .set({
      status: "dibatalkan",
      diperbaruiPada: sql`now()`,
    })
    .where(
      and(
        eq(permintaanProduk.idPermintaan, hasil.data.idPermintaan),
        eq(permintaanProduk.idUser, cek.idUser),
        eq(permintaanProduk.status, "baru"),
      ),
    )
    .returning({ idPermintaan: permintaanProduk.idPermintaan });
  if (!diubah) {
    return {
      ok: false,
      pesan: "Permintaan tidak bisa dibatalkan. Muat ulang halaman.",
    };
  }

  // 4. Segarkan riwayat permintaan pelanggan.
  revalidatePath("/toko/permintaan");
  return { ok: true, pesan: "Permintaan dibatalkan." };
}
