import { Suspense } from "react";
import { connection } from "next/server";
import { getDaftarTokoAdmin } from "@/features/toko-mitra/queries/admin";
import PageLoadingWrapper from "@/components/PageLoadingWrapper";
import { DaftarToko } from "./_components/daftar-toko";
import { KerangkaToko } from "./_components/kerangka-toko";

// Halaman daftar toko mitra admin /admin/toko-mitra (kode tugas 3.4).
// Data runtime ada di komponen anak di bawah <Suspense> (CONTRIBUTING 8 no. 1).

/**
 * Halaman daftar toko mitra. Admin sudah dijaga middleware /admin, dan query
 * memeriksa lagi sesi admin sebelum membaca data.
 */
export default function AdminTokoMitraPage() {
  return (
    <PageLoadingWrapper>
      <Suspense fallback={<KerangkaToko />}>
        <IsiDaftarToko />
      </Suspense>
    </PageLoadingWrapper>
  );
}

/** Isi halaman: ambil daftar toko lalu susun tabel. */
async function IsiDaftarToko() {
  // Data runtime per permintaan; tanpa ini query dijalankan saat build (CONTRIBUTING 8 no. 2).
  await connection();
  const tokoList = await getDaftarTokoAdmin();

  return (
    <div className="mx-auto max-w-7xl p-6 font-(family-name:--font-plus-jakarta-sans)">
      <DaftarToko tokoList={tokoList} />
    </div>
  );
}
