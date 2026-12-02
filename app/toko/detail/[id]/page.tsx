import DetailProdukClient from "@/app/toko/detail/[id]/detail-produk-client";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { produk, users } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import type { NilaiIsianPermintaan } from "@/features/toko/validasi/permintaan";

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
  const { id: idText } = await params;
  const id = Number(idText);

  if (!(Number.isInteger(id) && id > 0)) {
    notFound();
  }

  const [produkUtama] = await getDb()
    .select()
    .from(produk)
    .where(eq(produk.idProduk, id))
    .limit(1);

  if (!produkUtama || produkUtama.statusProduk !== "aktif") {
    notFound();
  }

  // Isian awal hanya jika sudah login. Pengunjung tetap melihat halaman. Status login hanya
  // mengatur tampilan (tombol masuk atau form, 3.12); ajukanPermintaan() tetap mengecek sesi.
  const session = await auth();
  const idUser = Number(session?.user?.idUser);
  const sudahLogin =
    Number.isInteger(idUser) && idUser > 0 && session?.user?.isIdle === false;
  let isianAwal: NilaiIsianPermintaan = {};
  if (sudahLogin) {
    const [akun] = await getDb()
      .select({
        namaPelanggan: users.namaPelanggan,
        nomorTelp: users.nomorTelp,
        alamat: users.alamat,
      })
      .from(users)
      .where(eq(users.idUser, idUser))
      .limit(1);
    if (akun) {
      isianAwal = {
        namaPic: akun.namaPelanggan ?? undefined,
        telpPic: akun.nomorTelp ?? undefined,
        alamatPengiriman: akun.alamat ?? undefined,
      };
    }
  }

  const produkLainnya = await getDb()
    .select()
    .from(produk)
    .where(eq(produk.statusProduk, "aktif"))
    .orderBy(produk.createdAt)
    .limit(3);

  return (
    <DetailProdukClient
      produkUtama={produkUtama}
      produkLainnya={produkLainnya.filter((item) => item.idProduk !== id)}
      isianAwal={isianAwal}
      sudahLogin={sudahLogin}
    />
  );
}
