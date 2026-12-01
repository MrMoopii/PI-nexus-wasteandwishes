import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";

// Pembatalan pesanan toko yang belum dibayar beserta pengembalian stoknya (kode tugas 3.8).
// Dipakai checkout (features/toko/actions/checkout.ts) saat Snap gagal, dan notifikasi.ts
// saat Midtrans mengirim expire, cancel, atau deny. Tidak memakai "use server", supaya
// fungsi di sini tidak bisa dipanggil langsung dari browser.
//
// Status transaksi hanya berubah dari 'menunggu_bayar' lewat satu UPDATE bersyarat, jadi
// notifikasi yang dikirim ulang tidak mengubah stok dua kali (CONTRIBUTING 6.2).

/** Status pembayaran_toko. Tabelnya tanpa CHECK, jadi daftarnya ditulis di sini. */
type StatusPembayaranToko =
  "pending" | "berhasil" | "kedaluwarsa" | "dibatalkan" | "ditolak" | "gagal";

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
 * Dipanggil checkout saat Snap gagal dan webhook saat expire, cancel, atau deny.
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
