import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDaftarPermintaanAdmin } from "@/features/toko/queries/permintaan";
import { skemaFilterStatus } from "@/features/toko/validasi/admin-permintaan";
import { DaftarPermintaan } from "./_components/daftar-permintaan";
import { FilterStatus } from "./_components/filter-status";
import { KerangkaDaftar } from "./_components/kerangka-daftar";

/**
 * Halaman daftar permintaan produk untuk admin (kode tugas 3.7).
 * Filter status dibaca dari ?status=; nilai yang diisi tetapi tidak
 * dikenal berarti 404 (CONTRIBUTING 9.3). Hanya admin; dicek middleware,
 * layout admin, query, dan setiap Server Action.
 */
export default function HalamanDaftarPermintaan({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl font-(family-name:--font-plus-jakarta-sans)">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Permintaan Produk
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Permintaan produk by request dari pelanggan. Buka detail untuk
          mengubah status dan menambah catatan.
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

  // 1. Validasi ?status= sebelum query; nilai yang diisi tetapi tidak
  //    dikenal = 404 (CONTRIBUTING 9.3).
  const params = await searchParams;
  const hasil = skemaFilterStatus.safeParse({ status: params.status });
  if (!hasil.success) notFound();

  // 2. Query admin memanggil requireAdmin() sendiri (CONTRIBUTING 7.2).
  const { daftar } = await getDaftarPermintaanAdmin(hasil.data.status);

  return (
    <div className="space-y-4">
      <FilterStatus statusAktif={hasil.data.status} />
      <DaftarPermintaan daftar={daftar} statusAktif={hasil.data.status} />
    </div>
  );
}
