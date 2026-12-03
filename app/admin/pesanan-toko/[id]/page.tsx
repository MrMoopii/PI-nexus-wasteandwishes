import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDetailPesananAdmin } from "@/features/toko/queries/pesanan";
import { skemaIdPesanan } from "@/features/toko/validasi/pesanan";
import { DetailPesanan } from "./_components/detail-pesanan";
import { KerangkaDetail } from "./_components/kerangka-detail";
import { TombolSelesai } from "./_components/tombol-selesai";

/**
 * Halaman detail pesanan toko untuk admin (kode tugas 3.9): penerima, alamat, pembayaran,
 * dan isi pesanan. Tombol "Tandai selesai" hanya untuk pesanan dibayar. ID yang tidak
 * valid atau tidak ditemukan berarti 404 (CONTRIBUTING 9.3).
 */
export default function HalamanDetailPesanan({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl font-(family-name:--font-plus-jakarta-sans)">
      <Suspense fallback={<KerangkaDetail />}>
        <IsiDetail params={params} />
      </Suspense>
    </div>
  );
}

// Bagian yang membaca URL dan database, dirender di dalam <Suspense> (CONTRIBUTING 8).
async function IsiDetail({ params }: { params: Promise<{ id: string }> }) {
  await connection();

  // 1. Validasi segmen [id] sebelum query.
  const { id } = await params;
  const hasil = skemaIdPesanan.safeParse({ id });
  if (!hasil.success) notFound();

  // 2. Query admin memanggil requireAdmin() sendiri (CONTRIBUTING 7.2).
  const pesanan = await getDetailPesananAdmin(hasil.data.id);
  if (!pesanan) notFound();

  return (
    <div className="space-y-6">
      <DetailPesanan pesanan={pesanan} />
      {pesanan.status === "dibayar" && (
        <TombolSelesai idTransaksi={pesanan.idTransaksi} />
      )}
      <Link
        href="/admin/pesanan-toko"
        className="inline-block text-sm text-(--hx-accent) hover:underline"
      >
        &larr; Kembali ke daftar
      </Link>
    </div>
  );
}
