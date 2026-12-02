import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDaftarPesananAdmin } from "@/features/toko/queries/pesanan";
import { skemaFilterStatusPesanan } from "@/features/toko/validasi/pesanan";
import { DaftarPesanan } from "./_components/daftar-pesanan";
import { FilterStatus } from "./_components/filter-status";
import { KerangkaDaftar } from "./_components/kerangka-daftar";

/**
 * Halaman daftar pesanan toko untuk admin (kode tugas 3.9). Filter status dibaca dari
 * ?status=; nilai yang diisi tetapi tidak dikenal berarti 404 (CONTRIBUTING 9.3).
 * Hanya admin: dicek middleware, query, dan Server Action.
 */
export default function HalamanDaftarPesanan({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl font-(family-name:--font-plus-jakarta-sans)">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pesanan Toko</h1>
        <p className="mt-1 text-sm text-gray-500">
          Pesanan toko online dari pelanggan. Buka detail untuk melihat penerima
          dan alamat, lalu tandai selesai setelah pesanan yang dibayar dikirim.
        </p>
      </header>
      <Suspense fallback={<KerangkaDaftar />}>
        <IsiDaftar searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// Bagian yang membaca URL dan database, dirender di dalam <Suspense> (CONTRIBUTING 8).
async function IsiDaftar({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await connection();

  // 1. Validasi ?status= sebelum query; diisi tetapi tidak dikenal = 404.
  const params = await searchParams;
  const hasil = skemaFilterStatusPesanan.safeParse({ status: params.status });
  if (!hasil.success) notFound();

  // 2. Query admin memanggil requireAdmin() sendiri (CONTRIBUTING 7.2).
  const daftar = await getDaftarPesananAdmin(hasil.data.status);

  return (
    <div className="space-y-4">
      <FilterStatus statusAktif={hasil.data.status} />
      <DaftarPesanan daftar={daftar} statusAktif={hasil.data.status} />
    </div>
  );
}
