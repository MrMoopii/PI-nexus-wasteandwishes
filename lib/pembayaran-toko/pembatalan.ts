import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";

// Pembatalan pesanan toko yang belum dibayar beserta pengembalian stoknya (kode tugas 3.8,
// 3.14). Dipakai checkout (features/toko/actions/checkout.ts) saat Snap gagal dan sebelum
// membuat pesanan baru, serta notifikasi.ts saat Midtrans mengirim expire atau cancel.
// Tidak memakai "use server", supaya fungsi di sini tidak bisa dipanggil langsung dari
// browser.
//
// Status transaksi hanya berubah dari 'menunggu_bayar' lewat satu UPDATE bersyarat, jadi
// notifikasi yang dikirim ulang atau pembersihan yang berjalan bersamaan tidak mengubah
// stok dua kali (CONTRIBUTING 6.2).

/** Status pembayaran_toko. Tabelnya tanpa CHECK, jadi daftarnya ditulis di sini. */
type StatusPembayaranToko =
  "pending" | "berhasil" | "kedaluwarsa" | "dibatalkan" | "gagal";

type PembatalanToko = {
  idTransaksi: number;
  statusTransaksi: "kedaluwarsa" | "dibatalkan";
  statusPembayaran: Exclude<StatusPembayaranToko, "pending" | "berhasil">;
  midtransTransactionId: string | null;
  /** true hanya saat Snap gagal dibuat, supaya pelanggan bisa langsung mencoba lagi. */
  kembalikanKeKeranjang: boolean;
};

/**
 * Membatalkan pesanan toko yang masih menunggu_bayar dan mengembalikan stoknya.
 * Dipanggil checkout saat Snap gagal dan webhook saat expire atau cancel.
 * Mengembalikan false jika transaksi sudah tidak menunggu_bayar (tidak ada yang diubah).
 */
export async function batalkanTransaksiToko(
  pembatalan: PembatalanToko,
): Promise<boolean> {
  // Satu perintah (neon-http tanpa transaksi). Semua langkah bergantung pada baris yang
  // dikembalikan "batal", jadi stok hanya bertambah sekali walaupun dipanggil dua kali.
  const hasil = await getDb().execute<{ jumlah: number }>(sql`
    WITH batal AS (
      UPDATE transaksi
      SET status = ${pembatalan.statusTransaksi}
      WHERE id_transaksi = ${pembatalan.idTransaksi}
        AND status = 'menunggu_bayar'
      RETURNING id_transaksi, id_user
    ),
    isi AS (
      SELECT detail.produk_id, detail.jumlah_produk, batal.id_user
      FROM detail_transaksi AS detail
      INNER JOIN batal ON batal.id_transaksi = detail.transaksi_id
    ),
    stok_kembali AS (
      UPDATE produk
      SET jumlah_stok = produk.jumlah_stok + isi.jumlah_produk
      FROM isi
      WHERE produk.id_produk = isi.produk_id
    ),
    keranjang_kembali AS (
      INSERT INTO detail_keranjang (keranjang_id, produk_id, jumlah_produk)
      SELECT keranjang.id_keranjang, isi.produk_id, isi.jumlah_produk
      FROM isi
      INNER JOIN keranjang ON keranjang.id_user = isi.id_user
      WHERE ${pembatalan.kembalikanKeKeranjang}::boolean
      ON CONFLICT (keranjang_id, produk_id) DO UPDATE
        SET jumlah_produk = detail_keranjang.jumlah_produk + EXCLUDED.jumlah_produk
    ),
    pembayaran_batal AS (
      UPDATE pembayaran_toko
      SET status_pembayaran = ${pembatalan.statusPembayaran},
          midtrans_transaction_id = COALESCE(
            ${pembatalan.midtransTransactionId}, pembayaran_toko.midtrans_transaction_id
          )
      FROM batal
      WHERE pembayaran_toko.transaksi_id = batal.id_transaksi
        AND pembayaran_toko.status_pembayaran = 'pending'
    )
    SELECT count(*)::int AS jumlah FROM batal
  `);

  return (hasil.rows[0]?.jumlah ?? 0) > 0;
}

/**
 * Tenggang setelah pembayaran_toko.tanggal_kedaluwarsa sebelum pesanan dibersihkan
 * (keputusan 3.14). Notifikasi Midtrans bisa terlambat atau dikirim ulang, jadi pesanan
 * yang dibayar menjelang batas tidak dibatalkan sebelum notifikasinya sampai.
 */
const MENIT_TENGGANG_KEDALUWARSA = 15;

/**
 * Membatalkan semua pesanan toko menunggu_bayar, milik siapa pun, yang batas bayarnya
 * sudah lewat lebih dari MENIT_TENGGANG_KEDALUWARSA (misalnya Snap ditutup tanpa memilih
 * cara bayar, jadi Midtrans tidak mengirim expire). Dipanggil checkout sebelum membuat
 * pesanan. Mengembalikan jumlah pesanan yang dibatalkan; melempar error jika query gagal.
 */
export async function batalkanPesananLewatBatas(): Promise<number> {
  // Satu perintah (neon-http tanpa transaksi). Waktu dibandingkan dengan now() di database.
  // 1. batal: transaksi menunggu_bayar yang batas bayarnya lewat + tenggang menjadi
  //    kedaluwarsa. Syarat status menjadi gerbang: notifikasi expire atau checkout lain
  //    yang membatalkan pesanan yang sama pada saat bersamaan tidak ikut lolos.
  // 2. isi: isi pesanan yang dibatalkan, dijumlahkan per produk. UPDATE … FROM hanya
  //    memakai satu baris gabungan per produk, padahal beberapa pesanan bisa berisi
  //    produk yang sama.
  // 3. stok_kembali: stok ditambah. Isi keranjang tidak dikembalikan.
  // 4. pembayaran_kedaluwarsa: pembayaran yang masih pending ikut menjadi kedaluwarsa.
  const hasil = await getDb().execute<{ jumlah: number }>(sql`
    WITH batal AS (
      UPDATE transaksi
      SET status = 'kedaluwarsa'
      WHERE status = 'menunggu_bayar'
        AND EXISTS (
          SELECT 1
          FROM pembayaran_toko
          WHERE pembayaran_toko.transaksi_id = transaksi.id_transaksi
            AND pembayaran_toko.tanggal_kedaluwarsa
              < now() - make_interval(mins => ${MENIT_TENGGANG_KEDALUWARSA}::int)
        )
      RETURNING id_transaksi
    ),
    isi AS (
      SELECT detail.produk_id, sum(detail.jumlah_produk)::int AS jumlah
      FROM detail_transaksi AS detail
      INNER JOIN batal ON batal.id_transaksi = detail.transaksi_id
      GROUP BY detail.produk_id
    ),
    stok_kembali AS (
      UPDATE produk
      SET jumlah_stok = produk.jumlah_stok + isi.jumlah
      FROM isi
      WHERE produk.id_produk = isi.produk_id
    ),
    pembayaran_kedaluwarsa AS (
      UPDATE pembayaran_toko
      SET status_pembayaran = 'kedaluwarsa'
      FROM batal
      WHERE pembayaran_toko.transaksi_id = batal.id_transaksi
        AND pembayaran_toko.status_pembayaran = 'pending'
    )
    SELECT count(*)::int AS jumlah FROM batal
  `);

  return hasil.rows[0]?.jumlah ?? 0;
}
