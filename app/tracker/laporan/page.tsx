import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getLaporanTrackerSaya } from "@/features/kunjungan/queries/laporan-pelanggan";
import { getPermintaanSaya } from "@/features/kunjungan/queries/permintaan";
import { FormLaporan } from "../_components/form-laporan";
import { PermintaanSaya } from "../_components/permintaan-saya";

/** Halaman khusus laporan kendala dan permintaan lewati pelanggan. */
export default async function HalamanLaporanTracker({
  searchParams,
}: {
  searchParams: Promise<{ tanggal?: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-5 py-10 sm:py-14">
      <header>
        <Link href="/tracker" className="text-sm font-medium text-waste-dark hover:underline">
          ← Kembali ke Tracker
        </Link>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-waste">
          Laporan pelanggan
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Laporan ke admin
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Satu laporan untuk setiap kunjungan. Laporan yang belum ditanggapi masih bisa diedit.
        </p>
      </header>
      <Suspense fallback={<div className="h-128 animate-pulse rounded-xl border border-waste/20 bg-white" />}>
        <IsiLaporan searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// Data runtime dibaca di bawah Suspense sesuai Cache Components (CONTRIBUTING 8).
async function IsiLaporan({
  searchParams,
}: {
  searchParams: Promise<{ tanggal?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const tanggal = params.tanggal ?? "";
  const [data, permintaan] = await Promise.all([
    getLaporanTrackerSaya(),
    getPermintaanSaya(tanggal),
  ]);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <FormLaporan
        pilihanKendala={data.pilihanKendala}
        pilihanLewati={data.pilihanLewati}
        akhirLangganan={data.akhirLangganan}
      />
      <PermintaanSaya daftar={permintaan} tanggal={tanggal} />
    </div>
  );
}
