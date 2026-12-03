"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { pembayaranToko, users } from "@/lib/db/schema";
import {
  batalkanPesananLewatBatas,
  batalkanTransaksiToko,
} from "@/lib/pembayaran-toko/pembatalan";
import {
  buatPesanan,
  isStokTidakCukup,
  type HasilBuatPesanan,
} from "@/lib/pembayaran-toko/pesanan";
import {
  AWALAN_ORDER_TOKO,
  buatPembayaranSnapToko,
} from "@/lib/pembayaran-toko/snap";
import { requireLogin } from "@/lib/require-login";
import {
  ISIAN_CHECKOUT,
  skemaCheckout,
  type GalatIsianCheckout,
  type NilaiIsianCheckout,
} from "../validasi/checkout";

/** Hasil checkoutToko() untuk useActionState di form checkout. */
export type HasilCheckout =
  | { ok: true; redirectUrl: string }
  | {
      ok: false;
      pesan: string;
      galat?: GalatIsianCheckout;
      nilai?: NilaiIsianCheckout;
    };

/** Teks isian apa adanya, hanya untuk dikembalikan ke form saat gagal. */
function nilaiDariForm(formData: FormData): NilaiIsianCheckout {
  const nilai: NilaiIsianCheckout = {};
  for (const nama of ISIAN_CHECKOUT) {
    const isian = formData.get(nama);
    if (typeof isian === "string") nilai[nama] = isian;
  }
  return nilai;
}

/** Pesan saat perintah tidak membuat pesanan, dibedakan dari hitungan isi keranjang. */
function pesanTanpaPesanan(hasil: HasilBuatPesanan | undefined): string {
  if (!hasil || hasil.jumlah_isi === 0) {
    return "Keranjang Anda kosong. Tambahkan produk dari toko terlebih dahulu.";
  }
  if (hasil.jumlah_tidak_valid > 0) {
    return "Ada produk di keranjang yang sudah tidak dijual atau hanya bisa dibeli lewat permintaan. Hapus produk itu dari keranjang, lalu coba lagi.";
  }
  return "Isi keranjang baru saja berubah. Muat ulang halaman, lalu coba lagi.";
}

/** Pesanan yang tidak bisa dibayar dibatalkan; stok dan isi keranjang dikembalikan. */
async function batalkanPesananBaru(idTransaksi: number): Promise<void> {
  await batalkanTransaksiToko({
    idTransaksi,
    statusTransaksi: "dibatalkan",
    statusPembayaran: "gagal",
    midtransTransactionId: null,
    kembalikanKeKeranjang: true,
  });
}

/**
 * Pelanggan membayar seluruh isi keranjang lewat Midtrans. Hanya akun berperan user.
 * Gagal jika isian salah, keranjang kosong, ada produk nonaktif atau permintaan, stok
 * tidak cukup, atau Midtrans gagal (pesanan lalu dibatalkan dan stok dikembalikan).
 * Sebelum membuat pesanan, pesanan siapa pun yang lewat batas bayar dibatalkan lebih dulu.
 */
export async function checkoutToko(
  _sebelumnya: HasilCheckout | null,
  formData: FormData,
): Promise<HasilCheckout> {
  // 1. Cek sesi sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi isian penerima (9.8). Teks yang diketik ikut dikembalikan, karena React
  //    mengosongkan form setelah action selesai.
  const nilai = nilaiDariForm(formData);
  const hasil = skemaCheckout.safeParse(nilai);
  if (!hasil.success) {
    return {
      ok: false,
      pesan: "Periksa kembali isian yang ditandai.",
      galat: z.flattenError(hasil.error).fieldErrors,
      nilai,
    };
  }

  // 3. Alamat kembali dari Snap dicek sebelum pesanan dibuat.
  const appBaseUrl = process.env.APP_BASE_URL?.trim().replace(/\/$/, "");
  if (!appBaseUrl || !URL.canParse(appBaseUrl)) {
    console.error("APP_BASE_URL kosong atau bukan URL yang valid.");
    return {
      ok: false,
      pesan:
        "Alamat aplikasi belum dikonfigurasi untuk kembali dari pembayaran.",
      nilai,
    };
  }

  // 4. Peran dibaca dari database: admin dan akun lain ditolak (7.2 no. 9).
  const [akun] = await getDb()
    .select({ peran: users.peran, email: users.email })
    .from(users)
    .where(eq(users.idUser, cek.idUser))
    .limit(1);
  if (!akun) return { ok: false, pesan: "Data akun tidak ditemukan.", nilai };
  if (akun.peran !== "user") {
    return {
      ok: false,
      pesan: "Hanya akun pelanggan yang dapat membeli produk.",
      nilai,
    };
  }

  // 5. Pesanan siapa pun yang belum dibayar sampai lewat batas waktu + tenggang dibatalkan
  //    dulu, supaya stoknya bisa dibeli di checkout ini (3.14). Kegagalan di sini hanya
  //    dicatat: checkout tetap berjalan dengan stok yang ada.
  try {
    await batalkanPesananLewatBatas();
  } catch (galat) {
    console.error(
      "Gagal membatalkan pesanan toko yang lewat batas waktu:",
      galat,
    );
  }

  // 6. Buat pesanan. Stok kurang menggagalkan seluruh perintah, jadi keranjang tetap utuh.
  const orderId = `${AWALAN_ORDER_TOKO}${cek.idUser}-${randomUUID()}`;
  let pesanan: HasilBuatPesanan | undefined;
  try {
    pesanan = await buatPesanan(cek.idUser, hasil.data, orderId);
  } catch (galat) {
    if (!isStokTidakCukup(galat)) throw galat;
    return {
      ok: false,
      pesan:
        "Stok tidak cukup untuk sebagian produk di keranjang. Kurangi jumlahnya di keranjang, lalu coba lagi.",
      nilai,
    };
  }
  if (!pesanan || pesanan.id_transaksi === null) {
    return { ok: false, pesan: pesanTanpaPesanan(pesanan), nilai };
  }
  const idTransaksi = pesanan.id_transaksi;
  revalidatePath("/toko/keranjang");

  // 7. Midtrans menerima Rupiah tanpa sen. Total yang tidak bulat berarti data harga
  //    rusak: pesanan dibatalkan, jangan dibulatkan.
  const total = Number(pesanan.total_harga);
  if (!(Number.isInteger(total) && total > 0)) {
    console.error(
      `Total transaksi toko ${idTransaksi} tidak valid untuk Midtrans:`,
      pesanan.total_harga,
    );
    await batalkanPesananBaru(idTransaksi);
    return {
      ok: false,
      pesan: "Pembayaran belum dapat dibuat. Silakan hubungi admin.",
      nilai,
    };
  }

  // 8. Buat transaksi Snap dengan nominal = total di database.
  let redirectUrl: string;
  try {
    redirectUrl = await buatPembayaranSnapToko({
      orderId,
      idTransaksi,
      total,
      namaPenerima: hasil.data.namaPenerima,
      telpPenerima: hasil.data.telpPenerima,
      email: akun.email,
      appBaseUrl,
    });
  } catch (galat) {
    // Pesanan dibatalkan, stok dan isi keranjang dikembalikan dalam satu perintah.
    console.error("Gagal membuat transaksi toko Midtrans:", galat);
    await batalkanPesananBaru(idTransaksi);
    return {
      ok: false,
      pesan: "Pembayaran belum dapat dibuat. Silakan coba beberapa saat lagi.",
      nilai,
    };
  }

  // 9. Simpan URL pembayaran supaya pesanan yang belum dibayar bisa dibuka lagi (3.9).
  await getDb()
    .update(pembayaranToko)
    .set({ redirectUrl })
    .where(eq(pembayaranToko.orderId, orderId));

  return { ok: true, redirectUrl };
}
