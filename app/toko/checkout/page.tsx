import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Alert } from "@/components/ui/alert";
import { getDataCheckout } from "@/features/toko/queries/checkout";
import { FormCheckout } from "./_components/form-checkout";
import {
  BingkaiCheckout,
  KerangkaCheckout,
} from "./_components/kerangka-checkout";
import { RingkasanCheckout } from "./_components/ringkasan-checkout";

/** Halaman checkout toko untuk pelanggan: ringkasan keranjang, data penerima, dan Bayar. */
export default function HalamanCheckout() {
  return (
    <Suspense fallback={<KerangkaCheckout />}>
      <IsiCheckout />
    </Suspense>
  );
}

// Bagian yang membaca data per pengguna, dirender di dalam <Suspense> (CONTRIBUTING 8).
async function IsiCheckout() {
  await connection();
  const data = await getDataCheckout();

  if (data.keadaan === "bukan_pelanggan") {
    return (
      <PesanCheckout pesan="Hanya akun pelanggan yang dapat membeli produk." />
    );
  }
  if (data.items.length === 0) {
    return (
      <PesanCheckout pesan="Keranjang Anda kosong. Tambahkan produk dari toko terlebih dahulu." />
    );
  }

  // Tombol Bayar dimatikan jika ada produk yang ditandai. Server tetap memeriksa ulang.
  const bolehBayar = data.items.every((item) => item.kendala === null);

  return (
    <BingkaiCheckout>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px]">
        <RingkasanCheckout items={data.items} total={data.total} />
        <FormCheckout isianAwal={data.isianAwal} bolehBayar={bolehBayar} />
      </div>
    </BingkaiCheckout>
  );
}

// Keadaan tanpa form: keranjang kosong atau akun bukan pelanggan.
function PesanCheckout({ pesan }: { pesan: string }) {
  return (
    <BingkaiCheckout>
      <div className="max-w-xl space-y-4">
        <Alert varian="info">{pesan}</Alert>
        <Link href="/toko" className="hx-btn-primary">
          Kembali ke Toko
        </Link>
      </div>
    </BingkaiCheckout>
  );
}
