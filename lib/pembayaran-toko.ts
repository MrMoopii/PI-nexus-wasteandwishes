import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { pembayaranToko } from "@/lib/db/schema";
import { getMidtransSnap } from "@/lib/midtrans";

// Pembayaran Midtrans untuk pesanan toko online (kode tugas 3.8). Dipakai Server Action
// checkout (features/toko/actions/checkout.ts) dan webhook Midtrans
// (app/api/midtrans/notification/route.ts). Tidak memakai "use server", supaya fungsi di
// sini tidak bisa dipanggil langsung dari browser.
//
// Status transaksi hanya berubah dari 'menunggu_bayar' lewat satu UPDATE bersyarat, jadi
// notifikasi yang dikirim ulang tidak mengubah stok dua kali (CONTRIBUTING 6.2).

/** Awalan order_id pesanan toko. Harus berbeda dari "event-" dan "lang-" (README toko). */
export const AWALAN_ORDER_TOKO = "toko-";

/**
 * Batas waktu bayar pesanan toko (keputusan 3.8: 6 jam). Stok pesanan tertahan selama ini.
 * Snap memakai satuan menit, dan checkout mengisi tanggal_kedaluwarsa dengan angka yang sama.
 */
export const MENIT_KEDALUWARSA_TOKO = 6 * 60;

type PesananSnap = {
  orderId: string;
  idTransaksi: number;
  /** Total dari database, sudah dipastikan bilangan bulat lebih dari 0. */
  total: number;
  namaPenerima: string;
  telpPenerima: string;
  email: string;
  appBaseUrl: string;
};

/**
 * Membuat transaksi Snap untuk satu pesanan toko dan mengembalikan URL pembayarannya.
 * Nominal = total di database, sebagai satu item supaya jumlah item selalu sama dengan
 * gross_amount. Melempar error jika Midtrans gagal; pemanggil membatalkan pesanannya.
 */
export async function buatPembayaranSnapToko(
  pesanan: PesananSnap,
): Promise<string> {
  const transaksiSnap = await getMidtransSnap().createTransaction({
    transaction_details: {
      order_id: pesanan.orderId,
      gross_amount: pesanan.total,
    },
    customer_details: {
      first_name: pesanan.namaPenerima,
      email: pesanan.email,
      phone: pesanan.telpPenerima,
    },
    item_details: [
      {
        id: `pesanan-toko-${pesanan.idTransaksi}`,
        price: pesanan.total,
        quantity: 1,
        name: `Pesanan toko WW #${pesanan.idTransaksi}`,
      },
    ],
    // TUGAS 3.9 (#178): ganti tujuan kembali ke /toko/pesanan setelah halaman riwayat
    // pesanan ada. URL Snap yang belum dibayar tersimpan di pembayaran_toko.redirect_url.
    callbacks: {
      finish: `${pesanan.appBaseUrl}/toko`,
      unfinish: `${pesanan.appBaseUrl}/toko`,
      error: `${pesanan.appBaseUrl}/toko`,
    },
    expiry: { unit: "minute", duration: MENIT_KEDALUWARSA_TOKO },
  });

  if (!transaksiSnap.redirect_url) {
    throw new Error("Midtrans tidak mengembalikan URL pembayaran.");
  }
  return transaksiSnap.redirect_url;
}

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
      // Misalnya kartu ditolak (deny) lalu pelanggan berhasil membayar dengan cara lain:
      // pesanan sudah dibatalkan dan stoknya kembali. Admin perlu mengembalikan uangnya.
      console.error(
        `Pembayaran toko ${notifikasi.order_id} berhasil, tetapi pembayarannya sudah berstatus ${pembayaran.status}.`,
      );
    }
  } else if (status === "expire" || status === "cancel" || status === "deny") {
    // Keputusan 3.8: deny juga membatalkan pesanan dan mengembalikan stok.
    await batalkanTransaksiToko({
      idTransaksi: pembayaran.idTransaksi,
      statusTransaksi: status === "expire" ? "kedaluwarsa" : "dibatalkan",
      statusPembayaran:
        status === "expire"
          ? "kedaluwarsa"
          : status === "cancel"
            ? "dibatalkan"
            : "ditolak",
      midtransTransactionId: notifikasi.transaction_id ?? null,
      kembalikanKeKeranjang: false,
    });
  } else if (status === "pending") {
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
