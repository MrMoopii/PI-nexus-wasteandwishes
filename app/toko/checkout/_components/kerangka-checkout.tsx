import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Bingkai halaman checkout: latar, breadcrumb, dan judul. Dipakai isi asli dan
 * kerangkanya, supaya judul tidak bergeser saat data selesai dimuat (CONTRIBUTING 8 no. 10).
 */
export function BingkaiCheckout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-(--hx-canvas) font-(family-name:--font-plus-jakarta-sans) text-(--hx-ink)">
      <main className="container mx-auto max-w-7xl px-4 py-10 md:py-14">
        <div className="mb-8">
          <nav className="mb-4 flex items-center gap-2 text-sm text-(--hx-ink-2)">
            <Link href="/toko" className="hover:text-(--hx-accent)">
              Toko
            </Link>
            <span>/</span>
            <Link href="/toko/keranjang" className="hover:text-(--hx-accent)">
              Keranjang
            </Link>
            <span>/</span>
            <span>Checkout</span>
          </nav>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Checkout <span className="text-(--hx-accent)">Pesanan</span>
          </h1>
          <div className="mt-4 h-0.5 w-16 rounded-full bg-(--hx-accent)" />
        </div>
        {children}
      </main>
    </div>
  );
}

/** Fallback <Suspense> halaman checkout, setinggi ringkasan dan form aslinya. */
export function KerangkaCheckout() {
  return (
    <BingkaiCheckout>
      <div
        className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px]"
        aria-label="Memuat checkout"
      >
        <div className="h-96 animate-pulse rounded-2xl border border-(--hx-pastel)/60 bg-white/60" />
        <div className="h-[36rem] animate-pulse rounded-2xl border border-(--hx-pastel)/60 bg-white/60" />
      </div>
    </BingkaiCheckout>
  );
}
