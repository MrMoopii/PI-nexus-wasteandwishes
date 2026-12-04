import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  getDaftarInstansi,
  getJadwalKunjungan,
} from "@/features/kunjungan/queries/jadwal-admin";
import { skemaFilterJadwal } from "@/features/kunjungan/validasi/jadwal-admin";
import { tanggalHariIniJakarta } from "@/lib/format-tanggal";
import { KerangkaJadwal } from "./_components/kerangka-jadwal";
import { PemilihFilter } from "./_components/pemilih-filter";
import { TabelJadwal } from "./_components/tabel-jadwal";

/**
 * Halaman admin jadwal kunjungan (perbaikan kode tugas 2.2): hanya menampilkan
 * kunjungan, difilter menurut tanggal atau nama instansi. Tidak ada aksi yang
 * mengubah data. Hanya admin; dicek middleware dan query.
 */
export default function HalamanJadwalKunjungan({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string | string[];
    tanggal?: string | string[];
    instansi?: string | string[];
  }>;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl font-(family-name:--font-plus-jakarta-sans)">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Jadwal Kunjungan</h1>
        <p className="mt-1 text-sm text-gray-500">
          Lihat kunjungan pengambilan berdasarkan tanggal, atau semua jadwal
          satu instansi. Halaman ini hanya menampilkan data.
        </p>
      </header>
      <Suspense fallback={<KerangkaJadwal />}>
        <IsiJadwalKunjungan searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** Isi halaman: validasi filter, ambil jadwal dan daftar instansi, susun tampilan. */
async function IsiJadwalKunjungan({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string | string[];
    tanggal?: string | string[];
    instansi?: string | string[];
  }>;
}) {
  // 1. Data runtime per permintaan (CONTRIBUTING 8 no. 2).
  await connection();

  // 2. Filter dari URL divalidasi dengan skema Zod (CONTRIBUTING 9.8). Filter
  //    yang tidak valid, termasuk mode instansi tanpa nama, menjadi 404 (9.3).
  const params = await searchParams;
  const hasil = skemaFilterJadwal.safeParse({
    mode: params.mode,
    tanggal: params.tanggal,
    instansi: params.instansi,
  });
  if (!hasil.success) notFound();
  const filter = hasil.data;

  // 3. Query admin memanggil requireAdmin() sendiri (CONTRIBUTING 7.2).
  const [jadwal, daftarInstansi] = await Promise.all([
    getJadwalKunjungan(filter),
    getDaftarInstansi(),
  ]);

  return (
    <div className="space-y-6">
      <PemilihFilter
        daftarInstansi={daftarInstansi}
        mode={jadwal.mode}
        tanggal={
          jadwal.mode === "tanggal" ? jadwal.label : tanggalHariIniJakarta()
        }
        instansi={jadwal.mode === "instansi" ? jadwal.label : ""}
      />
      <TabelJadwal
        daftar={jadwal.daftar}
        mode={jadwal.mode}
        label={jadwal.label}
      />
    </div>
  );
}
