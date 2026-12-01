"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { permintaanProduk, produk, users } from "@/lib/db/schema";
import { requireLogin } from "@/lib/require-login";
import { isCaraBeli } from "../types";
import {
  ISIAN_PERMINTAAN,
  skemaPermintaan,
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
