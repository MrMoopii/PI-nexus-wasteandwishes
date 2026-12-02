import "server-only";
import { getMidtransSnap } from "@/lib/midtrans";

// Transaksi Snap Midtrans untuk pesanan toko online (kode tugas 3.8). Dipakai Server Action
// checkout (features/toko/actions/checkout.ts). Konstanta di sini juga dipakai pesanan.ts
// dan notifikasi.ts. Tidak memakai "use server", supaya fungsi di sini tidak bisa dipanggil
// langsung dari browser.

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
    // Kembali ke riwayat pesanan (3.9). Pesanan yang belum dibayar bisa dibuka lagi dari
    // sana lewat pembayaran_toko.redirect_url selama batas bayarnya belum lewat.
    callbacks: {
      finish: `${pesanan.appBaseUrl}/toko/pesanan`,
      unfinish: `${pesanan.appBaseUrl}/toko/pesanan`,
      error: `${pesanan.appBaseUrl}/toko/pesanan`,
    },
    expiry: { unit: "minute", duration: MENIT_KEDALUWARSA_TOKO },
  });

  if (!transaksiSnap.redirect_url) {
    throw new Error("Midtrans tidak mengembalikan URL pembayaran.");
  }
  return transaksiSnap.redirect_url;
}
