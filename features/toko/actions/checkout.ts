"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NeonDbError } from "@neondatabase/serverless";
import { DrizzleQueryError, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { pembayaranToko, users } from "@/lib/db/schema";
import {
  AWALAN_ORDER_TOKO,
  MENIT_KEDALUWARSA_TOKO,
  batalkanTransaksiToko,
  buatPembayaranSnapToko,
} from "@/lib/pembayaran-toko";
import { requireLogin } from "@/lib/require-login";
import {
  ISIAN_CHECKOUT,
  skemaCheckout,
  type GalatIsianCheckout,
  type InputCheckout,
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

/** CHECK produk_jumlah_stok_tidak_negatif menolak pengurangan stok. Kode 23514 juga
    dipakai CHECK lain, jadi nama constraint ikut dicek (README toko). */
function isStokTidakCukup(galat: unknown): boolean {
  return (
    galat instanceof DrizzleQueryError &&
    galat.cause instanceof NeonDbError &&
    galat.cause.code === "23514" &&
    galat.cause.constraint === "produk_jumlah_stok_tidak_negatif"
  );
}

type HasilBuatPesanan = {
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
 */
async function buatPesanan(
  idUser: number,
  penerima: InputCheckout,
  orderId: string,
): Promise<HasilBuatPesanan | undefined> {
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

  // 5. Buat pesanan. Stok kurang menggagalkan seluruh perintah, jadi keranjang tetap utuh.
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

  // 6. Midtrans menerima Rupiah tanpa sen. Total yang tidak bulat berarti data harga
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

  // 7. Buat transaksi Snap dengan nominal = total di database.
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

  // 8. Simpan URL pembayaran supaya pesanan yang belum dibayar bisa dibuka lagi (3.9).
  await getDb()
    .update(pembayaranToko)
    .set({ redirectUrl })
    .where(eq(pembayaranToko.orderId, orderId));

  return { ok: true, redirectUrl };
}
