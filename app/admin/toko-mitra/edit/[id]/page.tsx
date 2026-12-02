import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  getProdukAktif,
  getProdukToko,
  getTokoAdmin,
} from "@/features/toko-mitra/queries/admin";
import { skemaIdToko } from "@/features/toko-mitra/validasi/admin";
import { FormToko } from "../../_components/form-toko";
import { KerangkaToko } from "../../_components/kerangka-toko";

// Halaman ubah toko mitra admin /admin/toko-mitra/edit/[id] (kode tugas 3.4).
// Server Action-nya ada di features/toko-mitra/actions/admin.ts.

/**
 * Halaman form ubah toko. ID tidak valid atau toko tidak ada → notFound().
 * Admin sudah dijaga middleware /admin, dan Server Action ubahToko()
 * memeriksa lagi sesi admin saat menyimpan.
 */
export default function EditTokoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<KerangkaToko />}>
      <IsiFormUbah params={params} />
    </Suspense>
  );
}

/** Isi halaman: validasi ID, ambil toko dan produknya, lalu susun form. */
async function IsiFormUbah({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. Data runtime per permintaan (CONTRIBUTING 8 no. 2).
  await connection();

  // 2. ID dari URL divalidasi dengan skema Zod (CONTRIBUTING 9.8).
  const resolvedParams = await params;
  const hasilValidasi = skemaIdToko.safeParse({ idToko: resolvedParams.id });
  if (!hasilValidasi.success) notFound();
  const { idToko } = hasilValidasi.data;

  // 3. Ambil toko; toko yang tidak ada menghasilkan 404.
  const toko = await getTokoAdmin(idToko);
  if (!toko) notFound();

  // 4. Muat produk aktif dan produk yang sudah dijual untuk centang awal.
  const [produkAktif, produkTersimpan] = await Promise.all([
    getProdukAktif(),
    getProdukToko(idToko),
  ]);

  return (
    <div className="mx-auto max-w-4xl p-6 font-(family-name:--font-plus-jakarta-sans)">
      <FormToko
        toko={toko}
        produkAktif={produkAktif}
        produkTersimpan={produkTersimpan}
      />
    </div>
  );
}
