import { Suspense } from "react";
import { connection } from "next/server";
import { getProdukAktif } from "@/features/toko-mitra/queries/admin";
import { FormToko } from "../_components/form-toko";
import { KerangkaToko } from "../_components/kerangka-toko";

// Halaman tambah toko mitra admin /admin/toko-mitra/tambah (kode tugas 3.4).
// Server Action-nya ada di features/toko-mitra/actions/admin.ts.

/**
 * Halaman form tambah toko. Admin sudah dijaga middleware /admin, dan Server
 * Action tambahToko() memeriksa lagi sesi admin saat menyimpan.
 */
export default function TambahTokoPage() {
  return (
    <Suspense fallback={<KerangkaToko />}>
      <IsiFormTambah />
    </Suspense>
  );
}

/** Isi halaman: muat produk aktif untuk daftar centang, lalu susun form. */
async function IsiFormTambah() {
  // Data runtime per permintaan (CONTRIBUTING 8 no. 2).
  await connection();
  const produkAktif = await getProdukAktif();

  return (
    <div className="mx-auto max-w-4xl p-6 font-(family-name:--font-plus-jakarta-sans)">
      <FormToko produkAktif={produkAktif} produkTersimpan={[]} />
    </div>
  );
}
