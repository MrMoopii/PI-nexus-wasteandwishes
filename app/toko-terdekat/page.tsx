import { Suspense } from "react";
import { connection } from "next/server";
import { Alert } from "@/components/ui/alert";
import { getTokoMitraPublik } from "@/features/toko-mitra/queries/publik";
import { DaftarTokoTerdekat } from "./_components/daftar-toko-terdekat";
import { KerangkaTokoTerdekat } from "./_components/kerangka-toko-terdekat";

/**
 * Halaman publik toko mitra terdekat (kode tugas 3.5), boleh dibuka tanpa
 * login. Judulnya statis; daftar toko dibaca per permintaan di dalam
 * <Suspense>.
 */
export default function HalamanTokoTerdekat() {
  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-waste">
          Mitra
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Toko Mitra Terdekat
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Toko yang menjual produk Waste and Wishes. Produknya dibeli langsung
          di toko. Tekan “Gunakan lokasi saya” untuk mengurutkan toko dari yang
          terdekat. Lokasi Anda hanya dipakai di browser ini, tidak dikirim dan
          tidak disimpan.
        </p>
      </header>
      <Suspense fallback={<KerangkaTokoTerdekat />}>
        <IsiTokoTerdekat />
      </Suspense>
    </div>
  );
}

// Bagian yang membaca database per permintaan, dirender di dalam <Suspense>
// (CONTRIBUTING 8). Daftar kosong berarti belum ada toko aktif, bukan gagal.
async function IsiTokoTerdekat() {
  await connection();
  const daftar = await getTokoMitraPublik();

  if (daftar.length === 0) {
    return (
      <Alert>
        Belum ada toko mitra yang aktif. Silakan kembali lagi nanti.
      </Alert>
    );
  }
  return <DaftarTokoTerdekat daftar={daftar} />;
}
