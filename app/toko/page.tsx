import EtalaseProduk from "@/app/toko/etalase-produk";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "@/lib/db";
import PageLoadingWrapper from "@/components/PageLoadingWrapper";
import FadeInOnMount from "@/components/FadeInOnMount";
import { produk } from "@/lib/db/schema";

export default function TokoPage() {
  return (
    <PageLoadingWrapper>
      <Suspense
        fallback={
          <div
            className="min-h-screen bg-(--hx-canvas)"
            aria-label="Memuat toko"
          />
        }
      >
        <FadeInOnMount delay={100}>
          <DaftarProduk />
        </FadeInOnMount>
      </Suspense>
    </PageLoadingWrapper>
  );
}

async function DaftarProduk() {
  await connection();
  const produkAktif = await getDb()
    .select()
    .from(produk)
    .where(eq(produk.statusProduk, "aktif"))
    .orderBy(desc(produk.createdAt));

  return <EtalaseProduk produkList={produkAktif} />;
}
