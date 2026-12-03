import "server-only";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { detailKeranjang, keranjang, produk, users } from "@/lib/db/schema";
import { stokTersediaProduk } from "@/lib/pembayaran-toko/stok";
import { requireLogin } from "@/lib/require-login";
import { kendalaProdukKeranjang } from "../aturan";
import type { KendalaProduk } from "../types";
import type { NilaiIsianCheckout } from "../validasi/checkout";

/** Satu produk di ringkasan checkout, dengan harga dari database saat halaman dibuka. */
export type ItemCheckout = {
  idProduk: number;
  namaProduk: string;
  jenisProduk: string;
  gambarUrl: string | null;
  hargaProduk: number;
  jumlah: number;
  /** Stok tersedia (3.16): jumlah_stok ditambah isi pesanan yang lewat batas bayar. */
  stok: number;
  /** Server Action checkout menolak hal yang sama, jadi ini hanya supaya pelanggan
      tahu sebelum menekan Bayar. */
  kendala: KendalaProduk | null;
};

/** Data halaman checkout. Admin dan akun selain user tidak mendapat isi keranjang. */
export type DataCheckout =
  | { keadaan: "bukan_pelanggan" }
  | {
      keadaan: "siap";
      items: ItemCheckout[];
      total: number;
      isianAwal: NilaiIsianCheckout;
    };

/**
 * Isi keranjang dan isian awal penerima (dari profil) untuk pelanggan yang sedang login.
 * Belum login atau sesi idle dialihkan ke halaman login.
 */
export async function getDataCheckout(): Promise<DataCheckout> {
  // 1. Pastikan login. idUser dari sesi, bukan dari URL (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");

  // 2. Peran dibaca dari database: hanya akun user yang boleh checkout (7.2 no. 9).
  //    Kolom profil dipilih seperlunya untuk isian awal (7.2 no. 7).
  const [akun] = await getDb()
    .select({
      peran: users.peran,
      namaPelanggan: users.namaPelanggan,
      nomorTelp: users.nomorTelp,
      alamat: users.alamat,
    })
    .from(users)
    .where(eq(users.idUser, cek.idUser))
    .limit(1);
  if (!akun || akun.peran !== "user") return { keadaan: "bukan_pelanggan" };

  // 3. Isi keranjang dengan harga terkini dan stok tersedia (3.16). Pesanan lewat batas
  //    dibersihkan checkoutToko() sebelum buatPesanan(), jadi stoknya sudah dihitung di sini.
  const baris = await getDb()
    .select({
      idProduk: produk.idProduk,
      namaProduk: produk.namaProduk,
      jenisProduk: produk.jenisProduk,
      gambarUrl: produk.gambarUrl,
      hargaProduk: produk.hargaProduk,
      statusProduk: produk.statusProduk,
      caraBeli: produk.caraBeli,
      stok: stokTersediaProduk(),
      jumlah: detailKeranjang.jumlahProduk,
    })
    .from(detailKeranjang)
    .innerJoin(
      keranjang,
      eq(keranjang.idKeranjang, detailKeranjang.keranjangId),
    )
    .innerJoin(produk, eq(produk.idProduk, detailKeranjang.produkId))
    .where(eq(keranjang.userId, cek.idUser))
    .orderBy(produk.namaProduk);

  // 4. Ubah ke bentuk tampilan. Kolom numeric dikembalikan sebagai string (9.2).
  const items: ItemCheckout[] = baris.map((item) => ({
    idProduk: item.idProduk,
    namaProduk: item.namaProduk,
    jenisProduk: item.jenisProduk,
    gambarUrl: item.gambarUrl,
    hargaProduk: Number(item.hargaProduk),
    jumlah: item.jumlah,
    stok: item.stok,
    kendala: kendalaProdukKeranjang(item),
  }));
  const total = items.reduce(
    (jumlah, item) => jumlah + item.hargaProduk * item.jumlah,
    0,
  );

  // Profil yang kosong menjadi isian kosong, bukan teks pengganti (9.2).
  return {
    keadaan: "siap",
    items,
    total,
    isianAwal: {
      namaPenerima: akun.namaPelanggan ?? "",
      telpPenerima: akun.nomorTelp ?? "",
      alamatPengiriman: akun.alamat ?? "",
    },
  };
}
