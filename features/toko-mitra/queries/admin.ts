import "server-only";

import { asc, count, desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { produk, produkToko, tokoMitra } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/require-admin";
import type { ProdukTokoTampilan, TokoMitraTampilan } from "../types";

// Query admin toko mitra (kode tugas 3.4). Baris pertama import "server-only"
// supaya file ini tidak bisa terimpor dari komponen klien (CONTRIBUTING 4.2 no. 2).

/**
 * Satu toko untuk daftar admin, ditambah jumlah produk yang dijual.
 * Jumlah produk hanya untuk tampilan, jadi tipenya ditaruh di sini.
 */
export type TokoAdminTampilan = TokoMitraTampilan & {
  jumlahProduk: number;
};

/**
 * Memastikan pemanggil admin sebelum query membaca data.
 * Pengguna belum login dialihkan ke halaman login, bukan admin ke beranda.
 */
async function pastikanAdmin(): Promise<void> {
  const cek = await requireAdmin();
  if (!cek.ok) redirect(cek.status === 401 ? "/auth/login" : "/");
}

/**
 * Daftar semua toko mitra untuk halaman admin /admin/toko-mitra, aktif lebih dulu
 * lalu nama. Hanya admin; yang dikembalikan hanya kolom yang dipakai tampilan.
 */
export async function getDaftarTokoAdmin(): Promise<TokoAdminTampilan[]> {
  // 1. Pastikan yang memanggil adalah admin (CONTRIBUTING 7.2).
  await pastikanAdmin();

  // 2. Hitung produk per toko lewat left join, supaya toko tanpa produk tetap muncul.
  const baris = await getDb()
    .select({
      idToko: tokoMitra.idToko,
      namaToko: tokoMitra.namaToko,
      alamat: tokoMitra.alamat,
      latitude: tokoMitra.latitude,
      longitude: tokoMitra.longitude,
      linkMaps: tokoMitra.linkMaps,
      jamBuka: tokoMitra.jamBuka,
      kontak: tokoMitra.kontak,
      aktif: tokoMitra.aktif,
      dibuatPada: tokoMitra.dibuatPada,
      jumlahProduk: count(produkToko.produkId),
    })
    .from(tokoMitra)
    .leftJoin(produkToko, eq(produkToko.tokoId, tokoMitra.idToko))
    .groupBy(tokoMitra.idToko)
    .orderBy(desc(tokoMitra.aktif), asc(tokoMitra.namaToko));

  // 3. Kolom numeric dikembalikan sebagai string (CONTRIBUTING 9.2).
  return baris.map((toko) => ({
    ...toko,
    latitude: Number(toko.latitude),
    longitude: Number(toko.longitude),
  }));
}

/**
 * Detail satu toko untuk halaman ubah admin. Hanya admin; mengembalikan null
 * jika toko tidak ditemukan.
 */
export async function getTokoAdmin(
  idToko: number,
): Promise<TokoMitraTampilan | null> {
  // 1. Pastikan yang memanggil adalah admin (CONTRIBUTING 7.2).
  await pastikanAdmin();

  const [baris] = await getDb()
    .select({
      idToko: tokoMitra.idToko,
      namaToko: tokoMitra.namaToko,
      alamat: tokoMitra.alamat,
      latitude: tokoMitra.latitude,
      longitude: tokoMitra.longitude,
      linkMaps: tokoMitra.linkMaps,
      jamBuka: tokoMitra.jamBuka,
      kontak: tokoMitra.kontak,
      aktif: tokoMitra.aktif,
      dibuatPada: tokoMitra.dibuatPada,
    })
    .from(tokoMitra)
    .where(eq(tokoMitra.idToko, idToko))
    .limit(1);

  if (!baris) return null;

  return {
    ...baris,
    latitude: Number(baris.latitude),
    longitude: Number(baris.longitude),
  };
}

/**
 * Produk aktif untuk daftar centang form toko. Hanya admin. Produk nonaktif
 * tidak bisa dipilih karena tidak lagi dijual.
 */
export async function getProdukAktif(): Promise<ProdukTokoTampilan[]> {
  // 1. Pastikan yang memanggil adalah admin (CONTRIBUTING 7.2).
  await pastikanAdmin();

  // 2. Hanya kolom yang dipakai daftar centang, diurutkan menurut nama.
  return getDb()
    .select({
      idProduk: produk.idProduk,
      namaProduk: produk.namaProduk,
    })
    .from(produk)
    .where(eq(produk.statusProduk, "aktif"))
    .orderBy(asc(produk.namaProduk));
}

/** ID produk yang sudah dijual di satu toko, untuk centang awal form ubah. */
export async function getProdukToko(idToko: number): Promise<number[]> {
  // 1. Pastikan yang memanggil adalah admin (CONTRIBUTING 7.2).
  await pastikanAdmin();

  const baris = await getDb()
    .select({ produkId: produkToko.produkId })
    .from(produkToko)
    .where(eq(produkToko.tokoId, idToko));

  return baris.map((item) => item.produkId);
}
