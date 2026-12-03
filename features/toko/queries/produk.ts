import "server-only";

import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { produk, users } from "@/lib/db/schema";
import { stokTersediaProduk } from "@/lib/pembayaran-toko/stok";
import type { NilaiIsianPermintaan } from "../validasi/permintaan";

// Query halaman detail produk /toko/detail/[id] (kode tugas 3.16), dipindah dari page.tsx
// supaya halaman tetap tipis (CONTRIBUTING 4.2). Halaman ini terbuka untuk publik: sesi
// hanya mengatur tampilan form permintaan (3.12), dan ajukanPermintaan() tetap mengecek
// sesi sendiri.

type BarisProduk = typeof produk.$inferSelect;

/** Data halaman detail produk. stokTersedia dipakai sebagai pengganti jumlahStok (3.16). */
export type DetailProduk = {
  produkUtama: BarisProduk;
  stokTersedia: number;
  produkLainnya: BarisProduk[];
  isianAwal: NilaiIsianPermintaan;
  sudahLogin: boolean;
};

/**
 * Produk aktif beserta stok tersedia, produk aktif lain, dan isian awal form permintaan.
 * Publik. null jika produk tidak ada atau tidak aktif (halaman memanggil notFound()).
 */
export async function getDetailProduk(
  idProduk: number,
): Promise<DetailProduk | null> {
  // 1. Produk dan stok tersedia: stok yang tertahan pesanan lewat batas bayar ikut
  //    dihitung (3.16).
  const [hasil] = await getDb()
    .select({ produkUtama: produk, stokTersedia: stokTersediaProduk() })
    .from(produk)
    .where(eq(produk.idProduk, idProduk))
    .limit(1);
  if (!hasil || hasil.produkUtama.statusProduk !== "aktif") return null;

  // 2. Status login dan isian awal form permintaan dari profil.
  const { sudahLogin, isianAwal } = await getIsianAwalPermintaan();

  // 3. Produk aktif lain untuk bagian "Produk Lainnya", tanpa produk yang sedang dibuka.
  const produkLainnya = await getDb()
    .select()
    .from(produk)
    .where(eq(produk.statusProduk, "aktif"))
    .orderBy(produk.createdAt)
    .limit(3);

  return {
    ...hasil,
    produkLainnya: produkLainnya.filter((item) => item.idProduk !== idProduk),
    isianAwal,
    sudahLogin,
  };
}

/**
 * Isian awal hanya jika sudah login dan sesi tidak idle. Pengunjung tetap melihat halaman;
 * status login hanya mengatur tampilan (tombol masuk atau form, 3.12).
 */
async function getIsianAwalPermintaan(): Promise<{
  sudahLogin: boolean;
  isianAwal: NilaiIsianPermintaan;
}> {
  const session = await auth();
  const idUser = Number(session?.user?.idUser);
  const sudahLogin =
    Number.isInteger(idUser) && idUser > 0 && session?.user?.isIdle === false;
  if (!sudahLogin) return { sudahLogin, isianAwal: {} };

  const [akun] = await getDb()
    .select({
      namaPelanggan: users.namaPelanggan,
      nomorTelp: users.nomorTelp,
      alamat: users.alamat,
    })
    .from(users)
    .where(eq(users.idUser, idUser))
    .limit(1);
  if (!akun) return { sudahLogin, isianAwal: {} };

  return {
    sudahLogin,
    isianAwal: {
      namaPic: akun.namaPelanggan ?? undefined,
      telpPic: akun.nomorTelp ?? undefined,
      alamatPengiriman: akun.alamat ?? undefined,
    },
  };
}
