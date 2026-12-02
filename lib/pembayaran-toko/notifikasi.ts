import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { pembayaranToko } from "@/lib/db/schema";
import { batalkanTransaksiToko } from "./pembatalan";
import { AWALAN_ORDER_TOKO } from "./snap";

// Notifikasi Midtrans untuk pesanan toko online (kode tugas 3.8). Dipakai webhook
// (app/api/midtrans/notification/route.ts) setelah status transaksi diverifikasi ke
// Midtrans. Tidak memakai "use server", supaya fungsi di sini tidak bisa dipanggil langsung
// dari browser.
//
// Status hanya berubah lewat UPDATE bersyarat ('pending' / 'menunggu_bayar'), jadi
// notifikasi yang dikirim ulang tidak mengubah data atau stok dua kali (CONTRIBUTING 6.2).

/** Bagian notifikasi Midtrans yang dipakai, sudah divalidasi route dengan skemaNotifikasiMidtrans. */
type NotifikasiToko = {
  order_id: string;
  transaction_status: string;
  fraud_status?: string | null;
  transaction_id?: string | null;
  gross_amount: number;
};

/** "tidak_ada": order_id bukan milik pembayaran_toko, route lanjut ke pembayaran lain. */
export type HasilNotifikasiToko =
  "tidak_ada" | "nominal_tidak_cocok" | "diterima";

/** Pembayaran berhasil: pembayaran_toko menjadi berhasil dan transaksi menjadi dibayar. */
async function tandaiDibayar(
  idPembayaran: number,
  notifikasi: NotifikasiToko,
): Promise<void> {
  // Satu perintah: transaksi hanya berubah jika pembayarannya baru saja ditandai berhasil.
  const hasil = await getDb().execute<{
    jumlah_pembayaran: number;
    jumlah_transaksi: number;
  }>(sql`
    WITH bayar AS (
      UPDATE pembayaran_toko
      SET status_pembayaran = 'berhasil',
          midtrans_transaction_id = ${notifikasi.transaction_id ?? null},
          tanggal_dibayar = now()
      WHERE id_pembayaran_toko = ${idPembayaran}
        AND status_pembayaran = 'pending'
        AND jumlah = ${String(notifikasi.gross_amount)}::numeric
      RETURNING transaksi_id
    ),
    dibayar AS (
      UPDATE transaksi
      SET status = 'dibayar'
      FROM bayar
      WHERE transaksi.id_transaksi = bayar.transaksi_id
        AND transaksi.status = 'menunggu_bayar'
      RETURNING transaksi.id_transaksi
    )
    SELECT
      (SELECT count(*) FROM bayar)::int AS jumlah_pembayaran,
      (SELECT count(*) FROM dibayar)::int AS jumlah_transaksi
  `);

  // Uang masuk tetapi transaksi sudah tidak menunggu_bayar: catat untuk ditindaklanjuti admin.
  const [ringkasan] = hasil.rows;
  if (
    ringkasan &&
    ringkasan.jumlah_pembayaran > 0 &&
    ringkasan.jumlah_transaksi === 0
  ) {
    console.error(
      `Pembayaran toko ${notifikasi.order_id} berhasil, tetapi transaksinya sudah tidak menunggu_bayar.`,
    );
  }
}

/**
 * Memproses notifikasi Midtrans untuk pesanan toko. Dipanggil webhook setelah status
 * transaksi diverifikasi ke Midtrans. Status yang tidak dikenal diabaikan.
 */
export async function prosesNotifikasiToko(
  notifikasi: NotifikasiToko,
): Promise<HasilNotifikasiToko> {
  // 1. Hanya order_id berawalan "toko-", supaya notifikasi event dan langganan tidak
  //    mendapat query tambahan.
  if (!notifikasi.order_id.startsWith(AWALAN_ORDER_TOKO)) return "tidak_ada";

  const [pembayaran] = await getDb()
    .select({
      idPembayaran: pembayaranToko.idPembayaranToko,
      idTransaksi: pembayaranToko.transaksiId,
      jumlah: pembayaranToko.jumlah,
      status: pembayaranToko.statusPembayaran,
    })
    .from(pembayaranToko)
    .where(eq(pembayaranToko.orderId, notifikasi.order_id))
    .limit(1);
  if (!pembayaran) return "tidak_ada";

  // 2. Nominal dari Midtrans harus sama dengan jumlah yang dicatat checkout.
  if (notifikasi.gross_amount !== Number(pembayaran.jumlah)) {
    return "nominal_tidak_cocok";
  }

  const status = notifikasi.transaction_status;
  const sukses =
    status === "settlement" ||
    (status === "capture" && notifikasi.fraud_status === "accept");

  // 3. Ubah status menurut hasil transaksi.
  if (sukses) {
    if (pembayaran.status === "pending") {
      await tandaiDibayar(pembayaran.idPembayaran, notifikasi);
    } else if (pembayaran.status !== "berhasil") {
      // Misalnya notifikasi berhasil yang terlambat datang setelah pesanan dibersihkan
      // karena lewat batas bayar (batalkanPesananLewatBatas(), 3.14): pesanan sudah batal
      // dan stoknya kembali. Admin perlu mengembalikan uangnya.
      console.error(
        `Pembayaran toko ${notifikasi.order_id} berhasil, tetapi pembayarannya sudah berstatus ${pembayaran.status}.`,
      );
    }
  } else if (status === "expire" || status === "cancel") {
    // Hanya expire dan cancel yang membatalkan pesanan dan mengembalikan stok (3.14).
    await batalkanTransaksiToko({
      idTransaksi: pembayaran.idTransaksi,
      statusTransaksi: status === "expire" ? "kedaluwarsa" : "dibatalkan",
      statusPembayaran: status === "expire" ? "kedaluwarsa" : "dibatalkan",
      midtransTransactionId: notifikasi.transaction_id ?? null,
      kembalikanKeKeranjang: false,
    });
  } else if (status === "pending" || status === "deny") {
    // deny (misalnya kartu ditolak) hanya dicatat seperti pending (keputusan 3.14):
    // pelanggan masih bisa membayar dengan cara lain di Snap dengan order_id yang sama.
    // Jika tidak dibayar, pesanan dibatalkan batalkanPesananLewatBatas() setelah lewat batas.
    await getDb()
      .update(pembayaranToko)
      .set({ midtransTransactionId: notifikasi.transaction_id ?? null })
      .where(
        and(
          eq(pembayaranToko.idPembayaranToko, pembayaran.idPembayaran),
          eq(pembayaranToko.statusPembayaran, "pending"),
        ),
      );
  }

  return "diterima";
}
