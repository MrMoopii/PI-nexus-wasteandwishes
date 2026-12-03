import "server-only";

import { redirect } from "next/navigation";
import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  detailTransaksi,
  pembayaranToko,
  produk,
  transaksi,
  users,
} from "@/lib/db/schema";
import { requireAdmin } from "@/lib/require-admin";
import { requireLogin } from "@/lib/require-login";
import {
  isStatusTransaksi,
  type DetailTransaksiTampilan,
  type StatusTransaksi,
  type TransaksiTampilan,
} from "../types";

// Query pesanan toko (kode tugas 3.9): riwayat milik pelanggan, serta daftar dan detail
// untuk admin. Harga isi pesanan selalu dari detail_transaksi.harga_beli (harga saat
// checkout), bukan harga produk sekarang, supaya riwayat tidak berubah saat harga diubah.
// Setiap pesanan punya tepat satu pembayaran_toko (dibuat buatPesanan()), jadi LEFT JOIN
// tidak menggandakan baris. LEFT, karena pesanan dari sebelum 3.8 tidak punya pembayaran.

/** Satu produk dalam pesanan: jumlah dan harga satuan saat checkout. */
export type ItemPesanan = Pick<
  DetailTransaksiTampilan,
  "idDetailTransaksi" | "jumlahProduk" | "hargaBeli"
> & { namaProduk: string };

/** Kolom pesanan yang dipakai riwayat pelanggan dan halaman admin. */
type RingkasanPesanan = Pick<
  TransaksiTampilan,
  "idTransaksi" | "tanggalTransaksi" | "status" | "totalHarga"
>;

/** Satu pesanan di riwayat pelanggan. urlBayar hanya terisi selama pesanan masih bisa dibayar. */
export type PesananPelanggan = RingkasanPesanan & {
  batasBayar: Date | null;
  urlBayar: string | null;
  item: ItemPesanan[];
};

/** Satu baris daftar pesanan admin, dengan akun pemesan. */
export type BarisPesananAdmin = RingkasanPesanan &
  Pick<TransaksiTampilan, "namaPenerima"> & {
    namaPelanggan: string | null;
    emailPelanggan: string;
  };

/** Detail satu pesanan untuk admin: penerima, alamat, pembayaran, dan isinya. */
export type DetailPesananAdmin = BarisPesananAdmin &
  Pick<TransaksiTampilan, "telpPenerima" | "alamatPengiriman" | "catatan"> & {
    orderId: string | null;
    tanggalDibayar: Date | null;
    batasBayar: Date | null;
    item: ItemPesanan[];
  };

/**
 * Status yang ditampilkan dan dipakai filter: pesanan menunggu_bayar yang batas bayarnya
 * sudah lewat dibaca kedaluwarsa (keputusan 3.9). Di database statusnya tetap
 * menunggu_bayar sampai dibersihkan batalkanPesananLewatBatas(); query tidak mengubah data.
 */
const statusTampilan = sql<string>`CASE
  WHEN ${transaksi.status} = 'menunggu_bayar'
    AND ${pembayaranToko.tanggalKedaluwarsa} <= now()
  THEN 'kedaluwarsa'
  ELSE ${transaksi.status}
END`;

/** URL Snap hanya dikirim selama pesanan menunggu bayar dan batasnya belum lewat. */
const urlBayar = sql<string | null>`CASE
  WHEN ${transaksi.status} = 'menunggu_bayar'
    AND ${pembayaranToko.tanggalKedaluwarsa} > now()
  THEN ${pembayaranToko.redirectUrl}
END`;

/** Kolom isi pesanan untuk keItem(). Dipakai juga queries/nota.ts. */
export const kolomItem = {
  idDetailTransaksi: detailTransaksi.idDetailTransaksi,
  transaksiId: detailTransaksi.transaksiId,
  jumlahProduk: detailTransaksi.jumlahProduk,
  hargaBeli: detailTransaksi.hargaBeli,
  namaProduk: produk.namaProduk,
};

const kolomPesananAdmin = {
  idTransaksi: transaksi.idTransaksi,
  tanggalTransaksi: transaksi.tanggalTransaksi,
  status: statusTampilan,
  totalHarga: transaksi.totalHarga,
  namaPenerima: transaksi.namaPenerima,
  namaPelanggan: users.namaPelanggan,
  emailPelanggan: users.email,
};

type BarisItemMentah = {
  idDetailTransaksi: number;
  transaksiId: number;
  jumlahProduk: number;
  hargaBeli: string;
  namaProduk: string;
};

/** Status dari database bertipe string; nilai asing berarti data rusak, jadi dilempar. */
export function keStatus(nilai: string): StatusTransaksi {
  if (!isStatusTransaksi(nilai)) {
    throw new Error(`Status transaksi tidak dikenal: ${nilai}`);
  }
  return nilai;
}

/** Baris isi pesanan ke bentuk tampilan; kolom numeric menjadi number (CONTRIBUTING 9.2). */
export function keItem(baris: BarisItemMentah): ItemPesanan {
  return {
    idDetailTransaksi: baris.idDetailTransaksi,
    jumlahProduk: baris.jumlahProduk,
    hargaBeli: Number(baris.hargaBeli),
    namaProduk: baris.namaProduk,
  };
}

/** Isi pesanan dikelompokkan per transaksi, urutannya tetap seperti hasil query. */
function kelompokkanItem(isi: BarisItemMentah[]): Map<number, ItemPesanan[]> {
  const peta = new Map<number, ItemPesanan[]>();
  for (const baris of isi) {
    const daftar = peta.get(baris.transaksiId) ?? [];
    daftar.push(keItem(baris));
    peta.set(baris.transaksiId, daftar);
  }
  return peta;
}

/** Baris admin ke bentuk tampilan: status dicek, total menjadi number. */
function keBarisAdmin<T extends { status: string; totalHarga: string }>(
  baris: T,
): Omit<T, "status" | "totalHarga"> & {
  status: StatusTransaksi;
  totalHarga: number;
} {
  return {
    ...baris,
    status: keStatus(baris.status),
    totalHarga: Number(baris.totalHarga),
  };
}

/**
 * Memastikan admin sebelum query membaca data (CONTRIBUTING 7.2).
 * Belum login ke halaman login, bukan admin ke beranda.
 */
async function pastikanAdmin(): Promise<void> {
  const cek = await requireAdmin();
  if (!cek.ok) redirect(cek.status === 401 ? "/auth/login" : "/");
}

/**
 * Riwayat pesanan toko milik pelanggan yang login, terbaru dulu, lengkap dengan isinya.
 * Hanya baris id_user dari sesi, jadi pesanan akun lain tidak pernah terbaca.
 * Belum login atau sesi idle dialihkan ke halaman login.
 */
export async function getRiwayatPesananSaya(): Promise<PesananPelanggan[]> {
  // 1. Cek login sebelum membaca data apa pun; idUser dari sesi (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");
  const idUser = cek.idUser;

  // 2. Pesanan dan isinya, keduanya disaring id_user dari sesi.
  const db = getDb();
  const [daftar, isi] = await Promise.all([
    db
      .select({
        idTransaksi: transaksi.idTransaksi,
        tanggalTransaksi: transaksi.tanggalTransaksi,
        status: statusTampilan,
        totalHarga: transaksi.totalHarga,
        batasBayar: pembayaranToko.tanggalKedaluwarsa,
        urlBayar,
      })
      .from(transaksi)
      .leftJoin(
        pembayaranToko,
        eq(pembayaranToko.transaksiId, transaksi.idTransaksi),
      )
      .where(eq(transaksi.userId, idUser))
      .orderBy(desc(transaksi.tanggalTransaksi), desc(transaksi.idTransaksi)),
    db
      .select(kolomItem)
      .from(detailTransaksi)
      .innerJoin(transaksi, eq(transaksi.idTransaksi, detailTransaksi.transaksiId))
      .innerJoin(produk, eq(produk.idProduk, detailTransaksi.produkId))
      .where(eq(transaksi.userId, idUser))
      .orderBy(asc(detailTransaksi.idDetailTransaksi)),
  ]);

  // 3. Gabungkan isi ke pesanannya, lalu ubah ke bentuk tampilan.
  const itemPerPesanan = kelompokkanItem(isi);
  return daftar.map((baris) => ({
    idTransaksi: baris.idTransaksi,
    tanggalTransaksi: baris.tanggalTransaksi,
    status: keStatus(baris.status),
    totalHarga: Number(baris.totalHarga),
    batasBayar: baris.batasBayar,
    urlBayar: baris.urlBayar,
    item: itemPerPesanan.get(baris.idTransaksi) ?? [],
  }));
}

/**
 * Daftar pesanan toko untuk admin, terbaru dulu. Filter kosong berarti semua status;
 * filter memakai status tampilan, jadi "kedaluwarsa" ikut memuat pesanan yang lewat batas
 * bayar tetapi belum dibersihkan. Hanya admin.
 */
export async function getDaftarPesananAdmin(
  status?: StatusTransaksi,
): Promise<BarisPesananAdmin[]> {
  // 1. Cek admin sebelum membaca data apa pun.
  await pastikanAdmin();

  // 2. Filter hanya dipasang jika ada (CONTRIBUTING 9.3).
  const daftar = await getDb()
    .select(kolomPesananAdmin)
    .from(transaksi)
    .innerJoin(users, eq(users.idUser, transaksi.userId))
    .leftJoin(
      pembayaranToko,
      eq(pembayaranToko.transaksiId, transaksi.idTransaksi),
    )
    .where(status ? sql`(${statusTampilan}) = ${status}` : undefined)
    .orderBy(desc(transaksi.tanggalTransaksi), desc(transaksi.idTransaksi));

  // 3. Status dicek dan total diubah ke number.
  return daftar.map(keBarisAdmin);
}

/**
 * Detail satu pesanan untuk admin: penerima, alamat, catatan, pembayaran, dan isinya.
 * null jika tidak ada (halaman memanggil notFound). Hanya admin.
 */
export async function getDetailPesananAdmin(
  idTransaksi: number,
): Promise<DetailPesananAdmin | null> {
  // 1. Cek admin sebelum membaca data apa pun.
  await pastikanAdmin();

  // 2. Pesanan beserta pembayarannya, dan isinya.
  const db = getDb();
  const [[baris], isi] = await Promise.all([
    db
      .select({
        ...kolomPesananAdmin,
        telpPenerima: transaksi.telpPenerima,
        alamatPengiriman: transaksi.alamatPengiriman,
        catatan: transaksi.catatan,
        orderId: pembayaranToko.orderId,
        tanggalDibayar: pembayaranToko.tanggalDibayar,
        batasBayar: pembayaranToko.tanggalKedaluwarsa,
      })
      .from(transaksi)
      .innerJoin(users, eq(users.idUser, transaksi.userId))
      .leftJoin(
        pembayaranToko,
        eq(pembayaranToko.transaksiId, transaksi.idTransaksi),
      )
      .where(eq(transaksi.idTransaksi, idTransaksi))
      .limit(1),
    db
      .select(kolomItem)
      .from(detailTransaksi)
      .innerJoin(produk, eq(produk.idProduk, detailTransaksi.produkId))
      .where(eq(detailTransaksi.transaksiId, idTransaksi))
      .orderBy(asc(detailTransaksi.idDetailTransaksi)),
  ]);
  if (!baris) return null;

  // 3. Ubah ke bentuk tampilan.
  return { ...keBarisAdmin(baris), item: isi.map(keItem) };
}

export {
  getRingkasanPembelianSaya,
  type PembelianTerakhir,
  type RingkasanPembelianSaya,
} from "./ringkasan";
