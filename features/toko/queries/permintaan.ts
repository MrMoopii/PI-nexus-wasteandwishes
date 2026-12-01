import "server-only";

import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { permintaanProduk, produk, users } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/require-admin";
import { requireLogin } from "@/lib/require-login";
import {
  isStatusPermintaan,
  type PermintaanProdukTampilan,
  type StatusPermintaan,
} from "../types";

// Query permintaan produk (kode tugas 3.7). Halaman detail produk (3.6)
// sudah menulis baris permintaan; di sini pelanggan melihat riwayatnya dan
// admin melihat daftar plus detail.
// Bentuk data mengikuti PermintaanProdukTampilan (types.ts): status menjadi
// tipe sempitnya, jumlah kg menjadi number, dan id_user tidak ikut
// (CONTRIBUTING 9.2, 7.2 no. 7).

/** Satu baris daftar/detail admin: kolom permintaan plus nama produk dan
    data akun pelanggan, untuk menampilkan siapa yang meminta. */
export type BarisPermintaanAdmin = PermintaanProdukTampilan & {
  namaProduk: string;
  namaPelanggan: string | null;
  emailPelanggan: string;
};

/** Satu baris riwayat pelanggan: kolom permintaan plus nama produknya. */
export type BarisPermintaanPelanggan = PermintaanProdukTampilan & {
  namaProduk: string;
};

/** Hasil query riwayat pelanggan: baris sesuai akun, urut dari terbaru. */
export type RiwayatPermintaan = {
  daftar: BarisPermintaanPelanggan[];
};

// Tipe mentah Drizzle: status masih string, jumlah kg masih string.
type KolomMentah = {
  idPermintaan: number;
  produkId: number;
  jumlahKg: string;
  namaPic: string;
  telpPic: string;
  alamatPengiriman: string;
  catatan: string | null;
  status: string;
  catatanAdmin: string | null;
  dibuatPada: Date;
  diperbaruiPada: Date;
};

/**
 * Ubah baris mentah ke bentuk tampilan: status dicek tipe sempitnya,
 * jumlah kg dikonversi ke number (CONTRIBUTING 9.2). Nilai status asing
 * dilempar sebagai data rusak, supaya tidak diam-diam ditampilkan.
 */
function keTampilan<TTambahan>(
  baris: KolomMentah,
  tambahan: TTambahan,
): (Omit<PermintaanProdukTampilan, "jumlahKg"> & {
  jumlahKg: number;
} & TTambahan) {
  if (!isStatusPermintaan(baris.status)) {
    throw new Error(`Status permintaan tidak dikenal: ${baris.status}`);
  }
  return {
    ...tambahan,
    idPermintaan: baris.idPermintaan,
    produkId: baris.produkId,
    namaPic: baris.namaPic,
    telpPic: baris.telpPic,
    alamatPengiriman: baris.alamatPengiriman,
    catatan: baris.catatan,
    catatanAdmin: baris.catatanAdmin,
    dibuatPada: baris.dibuatPada,
    diperbaruiPada: baris.diperbaruiPada,
    status: baris.status,
    jumlahKg: Number(baris.jumlahKg),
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
 * Riwayat permintaan milik pelanggan, urut dari yang terbaru.
 * Hanya baris `id_user` dari sesi, jadi permintaan akun lain tidak tampil
 * (kriteria 3.7). Gagal jika belum login atau sesi idle.
 */
export async function getRiwayatPermintaanSaya(): Promise<RiwayatPermintaan> {
  // 1. Cek login sebelum membaca data apa pun.
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");
  const idUser = cek.idUser;

  // 2. Ambil hanya milik akun ini, urut dari yang terbaru.
  const daftar = await getDb()
    .select({
      idPermintaan: permintaanProduk.idPermintaan,
      produkId: permintaanProduk.produkId,
      jumlahKg: permintaanProduk.jumlahKg,
      namaPic: permintaanProduk.namaPic,
      telpPic: permintaanProduk.telpPic,
      alamatPengiriman: permintaanProduk.alamatPengiriman,
      catatan: permintaanProduk.catatan,
      status: permintaanProduk.status,
      catatanAdmin: permintaanProduk.catatanAdmin,
      dibuatPada: permintaanProduk.dibuatPada,
      diperbaruiPada: permintaanProduk.diperbaruiPada,
      namaProduk: produk.namaProduk,
    })
    .from(permintaanProduk)
    .innerJoin(produk, eq(produk.idProduk, permintaanProduk.produkId))
    .where(eq(permintaanProduk.idUser, idUser))
    .orderBy(desc(permintaanProduk.dibuatPada));

  // 3. Kolom status dan numeric diubah ke bentuk tampilan.
  return {
    daftar: daftar.map((baris) =>
      keTampilan(
        {
          idPermintaan: baris.idPermintaan,
          produkId: baris.produkId,
          jumlahKg: baris.jumlahKg,
          namaPic: baris.namaPic,
          telpPic: baris.telpPic,
          alamatPengiriman: baris.alamatPengiriman,
          catatan: baris.catatan,
          status: baris.status,
          catatanAdmin: baris.catatanAdmin,
          dibuatPada: baris.dibuatPada,
          diperbaruiPada: baris.diperbaruiPada,
        },
        { namaProduk: baris.namaProduk },
      ),
    ),
  };
}

/**
 * Daftar permintaan untuk admin, sesuai filter status.
 * Filter kosong berarti semua status. Hanya admin.
 */
export async function getDaftarPermintaanAdmin(
  status?: StatusPermintaan,
): Promise<{ daftar: BarisPermintaanAdmin[] }> {
  // 1. Cek admin sebelum membaca data apa pun.
  await pastikanAdmin();

  // 2. Filter hanya dipasang jika ada, karena kosong berarti semua (9.3).
  const daftar = await getDb()
    .select({
      idPermintaan: permintaanProduk.idPermintaan,
      produkId: permintaanProduk.produkId,
      jumlahKg: permintaanProduk.jumlahKg,
      namaPic: permintaanProduk.namaPic,
      telpPic: permintaanProduk.telpPic,
      alamatPengiriman: permintaanProduk.alamatPengiriman,
      catatan: permintaanProduk.catatan,
      status: permintaanProduk.status,
      catatanAdmin: permintaanProduk.catatanAdmin,
      dibuatPada: permintaanProduk.dibuatPada,
      diperbaruiPada: permintaanProduk.diperbaruiPada,
      namaProduk: produk.namaProduk,
      namaPelanggan: users.namaPelanggan,
      emailPelanggan: users.email,
    })
    .from(permintaanProduk)
    .innerJoin(produk, eq(produk.idProduk, permintaanProduk.produkId))
    .innerJoin(users, eq(users.idUser, permintaanProduk.idUser))
    .where(status ? eq(permintaanProduk.status, status) : undefined)
    .orderBy(desc(permintaanProduk.dibuatPada));

  // 3. Kolom status dan numeric diubah ke bentuk tampilan.
  return {
    daftar: daftar.map((baris) =>
      keTampilan(
        {
          idPermintaan: baris.idPermintaan,
          produkId: baris.produkId,
          jumlahKg: baris.jumlahKg,
          namaPic: baris.namaPic,
          telpPic: baris.telpPic,
          alamatPengiriman: baris.alamatPengiriman,
          catatan: baris.catatan,
          status: baris.status,
          catatanAdmin: baris.catatanAdmin,
          dibuatPada: baris.dibuatPada,
          diperbaruiPada: baris.diperbaruiPada,
        },
        {
          namaProduk: baris.namaProduk,
          namaPelanggan: baris.namaPelanggan,
          emailPelanggan: baris.emailPelanggan,
        },
      ),
    ),
  };
}

/**
 * Detail satu permintaan untuk halaman admin.
 * null jika tidak ada (halaman memanggil notFound). Hanya admin.
 */
export async function getDetailPermintaanAdmin(
  idPermintaan: number,
): Promise<BarisPermintaanAdmin | null> {
  // 1. Cek admin sebelum membaca data apa pun.
  await pastikanAdmin();

  // 2. Ambil satu baris lengkap dengan nama produk dan data akun pelanggan.
  const [baris] = await getDb()
    .select({
      idPermintaan: permintaanProduk.idPermintaan,
      produkId: permintaanProduk.produkId,
      jumlahKg: permintaanProduk.jumlahKg,
      namaPic: permintaanProduk.namaPic,
      telpPic: permintaanProduk.telpPic,
      alamatPengiriman: permintaanProduk.alamatPengiriman,
      catatan: permintaanProduk.catatan,
      status: permintaanProduk.status,
      catatanAdmin: permintaanProduk.catatanAdmin,
      dibuatPada: permintaanProduk.dibuatPada,
      diperbaruiPada: permintaanProduk.diperbaruiPada,
      namaProduk: produk.namaProduk,
      namaPelanggan: users.namaPelanggan,
      emailPelanggan: users.email,
    })
    .from(permintaanProduk)
    .innerJoin(produk, eq(produk.idProduk, permintaanProduk.produkId))
    .innerJoin(users, eq(users.idUser, permintaanProduk.idUser))
    .where(eq(permintaanProduk.idPermintaan, idPermintaan))
    .limit(1);

  if (!baris) return null;

  // 3. Kolom status dan numeric diubah ke bentuk tampilan.
  return keTampilan(
    {
      idPermintaan: baris.idPermintaan,
      produkId: baris.produkId,
      jumlahKg: baris.jumlahKg,
      namaPic: baris.namaPic,
      telpPic: baris.telpPic,
      alamatPengiriman: baris.alamatPengiriman,
      catatan: baris.catatan,
      status: baris.status,
      catatanAdmin: baris.catatanAdmin,
      dibuatPada: baris.dibuatPada,
      diperbaruiPada: baris.diperbaruiPada,
    },
    {
      namaProduk: baris.namaProduk,
      namaPelanggan: baris.namaPelanggan,
      emailPelanggan: baris.emailPelanggan,
    },
  );
}
