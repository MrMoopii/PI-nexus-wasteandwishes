import "server-only";
import { sql, type SQL } from "drizzle-orm";

// Stok produk toko untuk pelanggan (kode tugas 3.16, lanjutan 3.14). Pesanan
// menunggu_bayar yang lewat batas baru dibatalkan saat ada checkout berikutnya
// (batalkanPesananLewatBatas() di pembatalan.ts), jadi sampai saat itu
// produk.jumlah_stok masih terpotong. Halaman pelanggan membaca stok tersedia, dan
// database tetap hanya diubah saat checkout. Admin produk tetap membaca jumlah_stok.
//
// Nama tabel ditulis langsung di SQL, sama seperti pembatalan.ts. Pada select dari satu
// tabel tanpa join, Drizzle menulis kolom skema (misalnya produk.idProduk) di dalam sql
// tanpa nama tabelnya (buildSelection di drizzle-orm/pg-core/dialect.js), padahal
// potongan di bawah dipakai di subquery yang juga membaca detail_transaksi dan transaksi.

/**
 * Tenggang setelah pembayaran_toko.tanggal_kedaluwarsa sebelum pesanan dianggap lewat
 * batas (keputusan 3.14). Notifikasi Midtrans bisa terlambat atau dikirim ulang, jadi
 * pesanan yang dibayar menjelang batas tidak dibatalkan sebelum notifikasinya sampai.
 */
const MENIT_TENGGANG_KEDALUWARSA = 15;

/**
 * Syarat pesanan lewat batas untuk baris tabel transaksi (tanpa alias): masih
 * menunggu_bayar dan batas bayarnya lewat lebih dari tenggang, dibanding now() di
 * database. Satu-satunya tempat aturan ini: dipakai pembersihan dan stokTersediaProduk().
 */
export function kondisiPesananLewatBatas(): SQL {
  return sql`(
    transaksi.status = 'menunggu_bayar'
    AND EXISTS (
      SELECT 1
      FROM pembayaran_toko
      WHERE pembayaran_toko.transaksi_id = transaksi.id_transaksi
        AND pembayaran_toko.tanggal_kedaluwarsa
          < now() - make_interval(mins => ${MENIT_TENGGANG_KEDALUWARSA}::int)
    )
  )`;
}

/**
 * Stok tersedia satu produk: jumlah_stok ditambah isi pesanan lewat batas yang belum
 * dibersihkan. Untuk select yang menyebut tabel produk tanpa alias, dan hanya membaca.
 * Dipakai detail produk, aksi keranjang, dan getDataCheckout(), bukan buatPesanan().
 */
export function stokTersediaProduk(): SQL<number> {
  // sum() menghasilkan bigint yang dikirim driver sebagai string, jadi hasilnya ::int.
  return sql<number>`(
    produk.jumlah_stok + COALESCE((
      SELECT sum(detail.jumlah_produk)
      FROM detail_transaksi AS detail
      INNER JOIN transaksi ON transaksi.id_transaksi = detail.transaksi_id
      WHERE detail.produk_id = produk.id_produk
        AND ${kondisiPesananLewatBatas()}
    ), 0)
  )::int`;
}
