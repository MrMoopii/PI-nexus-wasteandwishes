import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { produk, produkToko, tokoMitra } from "@/lib/db/schema";
import type { ProdukTokoTampilan, TokoMitraTampilan } from "../types";

// Query halaman publik /toko-terdekat (kode tugas 3.5). Tidak ada cek sesi
// karena halamannya boleh dibuka tanpa login, jadi yang boleh dilihat publik
// disaring di sini: hanya toko dan produk yang aktif (CONTRIBUTING 7.2 no. 4).

/**
 * Satu toko untuk halaman publik beserta produk yang dijualnya. Status aktif
 * dan tanggal dibuat tidak dikirim ke browser karena tidak ditampilkan.
 */
export type TokoPublik = Omit<TokoMitraTampilan, "aktif" | "dibuatPada"> & {
  produk: ProdukTokoTampilan[];
};

/**
 * Toko mitra aktif beserta produk aktif yang dijual, urut nama toko, untuk
 * /toko-terdekat. Boleh dipanggil tanpa login. Query yang gagal dilempar ke
 * error.tsx halaman itu.
 */
export async function getTokoMitraPublik(): Promise<TokoPublik[]> {
  // 1. Satu query: toko aktif digabung ke produknya. Syarat produk aktif ada
  //    di ON, bukan WHERE, supaya toko tanpa produk aktif tetap muncul.
  //    Produk yang dinonaktifkan setelah dicentang masih ada di produk_toko,
  //    jadi disaring di sini.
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
      idProduk: produk.idProduk,
      namaProduk: produk.namaProduk,
    })
    .from(tokoMitra)
    .leftJoin(produkToko, eq(produkToko.tokoId, tokoMitra.idToko))
    .leftJoin(
      produk,
      and(
        eq(produk.idProduk, produkToko.produkId),
        eq(produk.statusProduk, "aktif"),
      ),
    )
    .where(eq(tokoMitra.aktif, true))
    .orderBy(
      asc(tokoMitra.namaToko),
      asc(tokoMitra.idToko),
      asc(produk.namaProduk),
    );

  // 2. Kelompokkan baris per toko. Map menjaga urutan nama dari query.
  const perToko = new Map<number, TokoPublik>();
  for (const { idProduk, namaProduk, ...toko } of baris) {
    let tokoPublik = perToko.get(toko.idToko);
    if (!tokoPublik) {
      // 3. Kolom numeric dikembalikan sebagai string (CONTRIBUTING 9.2).
      tokoPublik = {
        ...toko,
        latitude: Number(toko.latitude),
        longitude: Number(toko.longitude),
        produk: [],
      };
      perToko.set(toko.idToko, tokoPublik);
    }
    // Toko tanpa produk aktif menghasilkan satu baris dengan produk null.
    if (idProduk !== null && namaProduk !== null) {
      tokoPublik.produk.push({ idProduk, namaProduk });
    }
  }

  return [...perToko.values()];
}
