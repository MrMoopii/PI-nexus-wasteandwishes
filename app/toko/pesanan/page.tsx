import { Suspense } from "react";
import { connection } from "next/server";
import { getRiwayatPesananSaya } from "@/features/toko/queries/pesanan";
import { KerangkaRiwayat } from "./_components/kerangka-riwayat";
import { RiwayatPesanan } from "./_components/riwayat-pesanan";

/**
 * Halaman riwayat pesanan toko pelanggan (kode tugas 3.9), juga tujuan kembali dari Snap.
 * Hanya pesanan akun yang login; belum login dialihkan ke halaman login oleh query.
 */
export default function HalamanPesanan() {
  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-waste">
          Toko
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Pesanan Saya
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Semua pesanan Anda beserta isi dan harga saat dibeli. Status pembayaran
          berubah setelah Midtrans mengirim konfirmasi. Jika Anda baru saja
          membayar dan statusnya belum berubah, muat ulang halaman ini beberapa
          saat lagi.
        </p>
      </header>
      <Suspense fallback={<KerangkaRiwayat />}>
        <IsiRiwayat />
      </Suspense>
    </div>
  );
}

// Bagian yang membaca sesi dan database, dirender di dalam <Suspense> (CONTRIBUTING 8).
async function IsiRiwayat() {
  await connection();
  const daftar = await getRiwayatPesananSaya();
  return <RiwayatPesanan daftar={daftar} />;
}
