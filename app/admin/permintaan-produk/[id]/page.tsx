import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDetailPermintaanAdmin } from "@/features/toko/queries/permintaan";
import { skemaIdPermintaan } from "@/features/toko/validasi/admin-permintaan";
import { DetailPermintaan } from "./_components/detail-permintaan";
import { FormUbahStatus } from "./_components/form-ubah-status";
import { KerangkaDetail } from "./_components/kerangka-detail";

/**
 * Halaman detail permintaan produk untuk admin (kode tugas 3.7).
 * Menampilkan produk, jumlah, kontak, alamat, catatan pelanggan, dan
 * catatan admin; form ubah status di bawah. ID divalidasi Zod; nilai
 * yang tidak valid atau tidak ditemukan = 404 (CONTRIBUTING 9.3).
 */
export default async function HalamanDetailPermintaan({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: teks } = await params;
  const hasil = skemaIdPermintaan.safeParse({ id: teks });
  if (!hasil.success) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl font-(family-name:--font-plus-jakarta-sans)">
      <Suspense fallback={<KerangkaDetail />}>
        <IsiDetail idPermintaan={hasil.data.id} />
      </Suspense>
    </div>
  );
}

async function IsiDetail({ idPermintaan }: { idPermintaan: number }) {
  await connection();

  // 1. Query admin memanggil requireAdmin() sendiri (CONTRIBUTING 7.2).
  const baris = await getDetailPermintaanAdmin(idPermintaan);
  if (!baris) notFound();

  return (
    <div className="space-y-6">
      <DetailPermintaan baris={baris} />
      <FormUbahStatus baris={baris} />
      <Link
        href="/admin/permintaan-produk"
        className="inline-block text-sm text-(--hx-accent) hover:underline"
      >
        &larr; Kembali ke daftar
      </Link>
    </div>
  );
}
