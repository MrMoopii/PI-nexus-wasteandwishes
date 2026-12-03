import DetailProdukClient from "@/app/toko/detail/[id]/detail-produk-client";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDetailProduk } from "@/features/toko/queries/produk";
import { skemaIdProduk } from "@/features/toko/validasi/produk";

/** Halaman detail produk toko, terbuka untuk publik. Produk tidak aktif atau ID salah → 404. */
export default function DetailProdukPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen bg-(--hx-canvas)"
          aria-label="Memuat produk"
        />
      }
    >
      <ProdukDetail params={params} />
    </Suspense>
  );
}

async function ProdukDetail({ params }: { params: Promise<{ id: string }> }) {
  await connection();

  // 1. Validasi ID dari URL dengan skema (CONTRIBUTING 9.8). ID salah → 404.
  const isian = skemaIdProduk.safeParse(await params);
  if (!isian.success) notFound();

  // 2. Data halaman dari queries/produk.ts. Produk tidak ada atau tidak aktif → 404.
  const data = await getDetailProduk(isian.data.id);
  if (!data) notFound();

  return (
    <DetailProdukClient
      produkUtama={data.produkUtama}
      stokTersedia={data.stokTersedia}
      produkLainnya={data.produkLainnya}
      isianAwal={data.isianAwal}
      sudahLogin={data.sudahLogin}
    />
  );
}
