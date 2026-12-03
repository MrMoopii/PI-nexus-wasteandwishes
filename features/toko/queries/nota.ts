import "server-only";

import { redirect } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  detailTransaksi,
  pembayaranToko,
  produk,
  transaksi,
  users,
} from "@/lib/db/schema";
import { requireLogin } from "@/lib/require-login";
import type { StatusTransaksi, TransaksiTampilan } from "../types";
import { keItem, keStatus, kolomItem, type ItemPesanan } from "./pesanan";

// Query nota pembelian toko untuk pelanggan (kode tugas 3.9). Dipisah dari
// queries/pesanan.ts supaya tiap file tetap di bawah 300 baris. Nota hanya untuk pesanan
// milik akun yang login dan sudah lunas, jadi URL nota pesanan akun lain atau pesanan
// yang belum dibayar sama-sama tidak menemukan baris (halaman menampilkan 404).

/** Status pesanan yang sudah lunas dan punya nota. */
const STATUS_BERNOTA: StatusTransaksi[] = ["dibayar", "selesai"];

/**
 * Pesanan punya nota jika sudah lunas (dibayar atau selesai). Dipakai riwayat pesanan
 * untuk menampilkan tombol "Lihat nota"; syarat yang sama dicek ulang di query nota.
 */
export function adaNota(status: StatusTransaksi): boolean {
  return STATUS_BERNOTA.includes(status);
}

/** Isi nota: pesanan, pembeli, penerima, pembayaran, dan isi dengan harga saat checkout. */
export type NotaPesanan = Pick<
  TransaksiTampilan,
  | "idTransaksi"
  | "tanggalTransaksi"
  | "status"
  | "totalHarga"
  | "namaPenerima"
  | "telpPenerima"
  | "alamatPengiriman"
  | "catatan"
> & {
  namaPembeli: string | null;
  emailPembeli: string;
  orderId: string | null;
  tanggalDibayar: Date | null;
  item: ItemPesanan[];
};

/**
 * Nota satu pesanan toko milik pelanggan yang login. null jika pesanan tidak ada, milik
 * akun lain, atau belum lunas (halaman memanggil notFound). Belum login atau sesi idle
 * dialihkan ke halaman login.
 */
export async function getNotaPesananSaya(
  idTransaksi: number,
): Promise<NotaPesanan | null> {
  // 1. Cek login sebelum membaca data apa pun; idUser dari sesi (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");
  const idUser = cek.idUser;

  // 2. Pesanan dan isinya, keduanya disaring id_user dari sesi. Syarat lunas ditulis di
  //    query, bukan di tampilan (CONTRIBUTING 7.2 no. 4).
  const db = getDb();
  const [[baris], isi] = await Promise.all([
    db
      .select({
        idTransaksi: transaksi.idTransaksi,
        tanggalTransaksi: transaksi.tanggalTransaksi,
        status: transaksi.status,
        totalHarga: transaksi.totalHarga,
        namaPenerima: transaksi.namaPenerima,
        telpPenerima: transaksi.telpPenerima,
        alamatPengiriman: transaksi.alamatPengiriman,
        catatan: transaksi.catatan,
        namaPembeli: users.namaPelanggan,
        emailPembeli: users.email,
        orderId: pembayaranToko.orderId,
        tanggalDibayar: pembayaranToko.tanggalDibayar,
      })
      .from(transaksi)
      .innerJoin(users, eq(users.idUser, transaksi.userId))
      .leftJoin(
        pembayaranToko,
        eq(pembayaranToko.transaksiId, transaksi.idTransaksi),
      )
      .where(
        and(
          eq(transaksi.idTransaksi, idTransaksi),
          eq(transaksi.userId, idUser),
          inArray(transaksi.status, STATUS_BERNOTA),
        ),
      )
      .limit(1),
    db
      .select(kolomItem)
      .from(detailTransaksi)
      .innerJoin(transaksi, eq(transaksi.idTransaksi, detailTransaksi.transaksiId))
      .innerJoin(produk, eq(produk.idProduk, detailTransaksi.produkId))
      .where(
        and(
          eq(detailTransaksi.transaksiId, idTransaksi),
          eq(transaksi.userId, idUser),
        ),
      )
      .orderBy(asc(detailTransaksi.idDetailTransaksi)),
  ]);
  if (!baris) return null;

  // 3. Ubah ke bentuk tampilan: status dicek, kolom numeric menjadi number.
  return {
    ...baris,
    status: keStatus(baris.status),
    totalHarga: Number(baris.totalHarga),
    item: isi.map(keItem),
  };
}
