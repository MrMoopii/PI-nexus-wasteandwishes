import "server-only";

import { redirect } from "next/navigation";
import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { detailTransaksi, produk, transaksi } from "@/lib/db/schema";
import { requireLogin } from "@/lib/require-login";
import type { StatusTransaksi } from "../types";

// Query ringkasan pembelian toko untuk halaman /profil (kode tugas 3.11). Dipisah dari
// queries/pesanan.ts supaya tiap file tetap di bawah 300 baris, lalu diekspor ulang dari sana.

/** Status pesanan yang sudah lunas dan dihitung di ringkasan pembelian pelanggan. */
const STATUS_PEMBELIAN_LUNAS: StatusTransaksi[] = ["dibayar", "selesai"];

/** Satu item pembelian terakhir pelanggan dengan harga saat checkout (harga_beli). */
export type PembelianTerakhir = {
  idDetailTransaksi: number;
  namaProduk: string;
  jumlahProduk: number;
  hargaBeli: number;
  tanggalTransaksi: Date;
};

/** Ringkasan pembelian pelanggan untuk /profil: total item dan 5 pembelian terakhir. */
export type RingkasanPembelianSaya = {
  totalProdukDibeli: number;
  pembelianTerakhir: PembelianTerakhir[];
};

/**
 * Jumlah item produk dibeli dan 5 pembelian terakhir milik pelanggan yang login, hanya
 * dari transaksi berstatus dibayar atau selesai dengan harga detail_transaksi.harga_beli.
 * Belum login atau sesi idle dialihkan ke halaman login.
 */
export async function getRingkasanPembelianSaya(): Promise<RingkasanPembelianSaya> {
  // 1. Cek login sebelum membaca data apa pun; idUser dari sesi (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");

  // 2. Hitung total item dan ambil 5 pembelian terbaru dari transaksi lunas akun ini.
  const syaratLunas = and(
    eq(transaksi.userId, cek.idUser),
    inArray(transaksi.status, STATUS_PEMBELIAN_LUNAS),
  );
  const db = getDb();

  const [totalResult, daftar] = await Promise.all([
    db
      .select({ total: count(detailTransaksi.idDetailTransaksi) })
      .from(detailTransaksi)
      .innerJoin(transaksi, eq(detailTransaksi.transaksiId, transaksi.idTransaksi))
      .where(syaratLunas),
    db
      .select({
        idDetailTransaksi: detailTransaksi.idDetailTransaksi,
        namaProduk: produk.namaProduk,
        jumlahProduk: detailTransaksi.jumlahProduk,
        hargaBeli: detailTransaksi.hargaBeli,
        tanggalTransaksi: transaksi.tanggalTransaksi,
      })
      .from(detailTransaksi)
      .innerJoin(transaksi, eq(detailTransaksi.transaksiId, transaksi.idTransaksi))
      .innerJoin(produk, eq(detailTransaksi.produkId, produk.idProduk))
      .where(syaratLunas)
      .orderBy(
        desc(transaksi.tanggalTransaksi),
        desc(transaksi.idTransaksi),
        asc(detailTransaksi.idDetailTransaksi),
      )
      .limit(5),
  ]);

  // 3. Ubah kolom numeric ke number (CONTRIBUTING 9.2).
  return {
    totalProdukDibeli: Number(totalResult[0]?.total ?? 0),
    pembelianTerakhir: daftar.map((baris) => ({
      ...baris,
      hargaBeli: Number(baris.hargaBeli),
    })),
  };
}
