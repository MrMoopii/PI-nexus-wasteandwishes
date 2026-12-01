import "server-only";
import { NeonDbError } from "@neondatabase/serverless";
import { DrizzleQueryError, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { MENIT_KEDALUWARSA_TOKO } from "./snap";

// Pembuatan pesanan toko dari isi keranjang (kode tugas 3.8). Dipakai Server Action checkout
// (features/toko/actions/checkout.ts) setelah sesi, peran, dan isian dicek. Tidak memakai
// "use server", supaya pesanan tidak bisa dibuat dengan memanggil fungsi ini langsung dari
// browser.

/**
 * Isian penerima yang disimpan di transaksi, sudah divalidasi skemaCheckout. Ditulis di
 * sini, bukan diimpor dari features/, karena lib/ tidak mengimpor fitur (CONTRIBUTING 4.2
 * no. 6). InputCheckout di features/toko/validasi/checkout.ts harus tetap cocok.
 */
type PenerimaPesanan = {
  namaPenerima: string;
  telpPenerima: string;
  alamatPengiriman: string;
  catatan: string | null;
};

/** CHECK produk_jumlah_stok_tidak_negatif menolak pengurangan stok. Kode 23514 juga
    dipakai CHECK lain, jadi nama constraint ikut dicek (README toko). */
export function isStokTidakCukup(galat: unknown): boolean {
  return (
    galat instanceof DrizzleQueryError &&
    galat.cause instanceof NeonDbError &&
    galat.cause.code === "23514" &&
    galat.cause.constraint === "produk_jumlah_stok_tidak_negatif"
  );
}

/** Hasil buatPesanan(). id_transaksi null berarti tidak ada pesanan yang dibuat. */
export type HasilBuatPesanan = {
  jumlah_isi: number;
  jumlah_tidak_valid: number;
  id_transaksi: number | null;
  total_harga: string | null;
};

/**
 * Satu perintah (CONTRIBUTING 6.2, neon-http tanpa transaksi): ambil isi keranjang, buat
 * transaksi dan detailnya dengan harga dari database, kurangi stok, dan buat pembayaran.
 * DELETE isi keranjang menjadi gerbang: Bayar yang ditekan dua kali menunggu kunci baris
 * lalu tidak menemukan isi keranjang lagi, jadi tidak membuat pesanan kedua.
 * Keranjang yang berisi produk nonaktif atau produk permintaan tidak diubah sama sekali.
 * Stok kurang membuat perintah ini melempar error; kenali dengan isStokTidakCukup().
 */
export async function buatPesanan(
  idUser: number,
  penerima: PenerimaPesanan,
  orderId: string,
): Promise<HasilBuatPesanan | undefined> {
  // Syarat di CTE tidak_valid harus sama dengan kendalaProdukKeranjang() di
  // features/toko/aturan.ts. Stok kurang tidak dicek di CTE itu, tetapi oleh CHECK
  // produk_jumlah_stok_tidak_negatif saat stok dikurangi.
  const hasil = await getDb().execute<HasilBuatPesanan>(sql`
    WITH isi AS (
      SELECT detail.produk_id, produk.status_produk, produk.cara_beli
      FROM detail_keranjang AS detail
      INNER JOIN keranjang ON keranjang.id_keranjang = detail.keranjang_id
      INNER JOIN produk ON produk.id_produk = detail.produk_id
      WHERE keranjang.id_user = ${idUser}
    ),
    tidak_valid AS (
      SELECT produk_id FROM isi
      WHERE status_produk <> 'aktif' OR cara_beli <> 'keranjang'
    ),
    diambil AS (
      DELETE FROM detail_keranjang AS detail
      USING keranjang
      WHERE keranjang.id_keranjang = detail.keranjang_id
        AND keranjang.id_user = ${idUser}
        AND NOT EXISTS (SELECT 1 FROM tidak_valid)
      RETURNING detail.produk_id, detail.jumlah_produk
    ),
    pesanan AS (
      INSERT INTO transaksi (
        id_user, metode_pembayaran, status, total_harga,
        nama_penerima, telp_penerima, alamat_pengiriman, catatan
      )
      SELECT ${idUser}::int, 'midtrans', 'menunggu_bayar',
        sum(produk.harga_produk * diambil.jumlah_produk),
        ${penerima.namaPenerima}::text, ${penerima.telpPenerima}::text,
        ${penerima.alamatPengiriman}::text, ${penerima.catatan}::text
      FROM diambil
      INNER JOIN produk ON produk.id_produk = diambil.produk_id
      HAVING count(*) > 0
      RETURNING id_transaksi, total_harga
    ),
    detail_dibuat AS (
      INSERT INTO detail_transaksi (transaksi_id, produk_id, jumlah_produk, harga_beli)
      SELECT pesanan.id_transaksi, diambil.produk_id, diambil.jumlah_produk,
        produk.harga_produk
      FROM diambil
      INNER JOIN produk ON produk.id_produk = diambil.produk_id
      CROSS JOIN pesanan
    ),
    stok_dikurangi AS (
      UPDATE produk
      SET jumlah_stok = produk.jumlah_stok - diambil.jumlah_produk
      FROM diambil
      WHERE produk.id_produk = diambil.produk_id
    ),
    pembayaran_dibuat AS (
      INSERT INTO pembayaran_toko (
        transaksi_id, order_id, jumlah, status_pembayaran, tanggal_kedaluwarsa
      )
      SELECT id_transaksi, ${orderId}::text, total_harga, 'pending',
        now() + make_interval(mins => ${MENIT_KEDALUWARSA_TOKO}::int)
      FROM pesanan
    )
    SELECT
      (SELECT count(*) FROM isi)::int AS jumlah_isi,
      (SELECT count(*) FROM tidak_valid)::int AS jumlah_tidak_valid,
      (SELECT id_transaksi FROM pesanan) AS id_transaksi,
      (SELECT total_harga::text FROM pesanan) AS total_harga
  `);
  return hasil.rows[0];
}
