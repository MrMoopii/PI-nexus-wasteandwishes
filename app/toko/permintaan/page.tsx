import { Suspense } from "react";
import { connection } from "next/server";
import { getRiwayatPermintaanSaya } from "@/features/toko/queries/permintaan";
import { RiwayatPermintaan } from "./_components/riwayat-permintaan";
import { KerangkaRiwayat } from "./_components/kerangka-riwayat";

/**
 * Halaman riwayat permintaan produk pelanggan (kode tugas 3.7).
 * Menampilkan permintaan milik akun login beserta status dan catatan
 * admin; tombol batalkan hanya untuk status `baru`.
 */
export default function HalamanPermintaan() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-waste">
          Permintaan produk
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Permintaan Saya
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Semua permintaan produk yang Anda ajukan beserta status dan catatan
          dari tim kami. Anda bisa membatalkan permintaan yang masih berstatus
          Baru.
        </p>
      </header>
      <Suspense fallback={<KerangkaRiwayat />}>
        <IsiRiwayat />
      </Suspense>
    </div>
  );
}

async function IsiRiwayat() {
  await connection();
  const { daftar } = await getRiwayatPermintaanSaya();
  return <RiwayatPermintaan daftar={daftar} />;
}
