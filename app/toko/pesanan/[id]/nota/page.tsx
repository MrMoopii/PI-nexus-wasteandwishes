import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getNotaPesananSaya } from "@/features/toko/queries/nota";
import { skemaIdPesanan } from "@/features/toko/validasi/pesanan";
import { KerangkaNota } from "./_components/kerangka-nota";
import { NotaPesanan } from "./_components/nota-pesanan";

/**
 * Halaman nota pembelian toko untuk pelanggan (kode tugas 3.9), bisa dicetak atau disimpan
 * sebagai PDF lewat dialog cetak browser. Hanya pesanan milik akun yang login dan sudah
 * lunas; ID tidak valid, pesanan akun lain, atau belum dibayar berarti 404.
 */
export default function HalamanNota({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-14 print:max-w-none print:p-0">
      <Suspense fallback={<KerangkaNota />}>
        <IsiNota params={params} />
      </Suspense>
    </div>
  );
}

// Bagian yang membaca URL, sesi, dan database, dirender di dalam <Suspense> (CONTRIBUTING 8).
async function IsiNota({ params }: { params: Promise<{ id: string }> }) {
  await connection();

  // 1. Validasi segmen [id] sebelum query (CONTRIBUTING 9.3).
  const { id } = await params;
  const hasil = skemaIdPesanan.safeParse({ id });
  if (!hasil.success) notFound();

  // 2. Query memeriksa login, pemilik, dan status lunas sendiri.
  const nota = await getNotaPesananSaya(hasil.data.id);
  if (!nota) notFound();

  return <NotaPesanan nota={nota} />;
}
