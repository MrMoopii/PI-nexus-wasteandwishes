// Tiga kartu kerangka, kira-kira setinggi daftar toko yang pendek.
const KARTU_KERANGKA = [1, 2, 3];

/**
 * Fallback <Suspense> halaman /toko-terdekat: tombol lokasi dan tiga kartu
 * toko, supaya isi di bawahnya tidak terdorong saat daftar muncul
 * (CONTRIBUTING 8 no. 10).
 */
export function KerangkaTokoTerdekat() {
  return (
    <div role="status" className="animate-pulse space-y-4">
      <span className="sr-only">Memuat daftar toko mitra…</span>
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-9 w-44 rounded-lg bg-slate-200" />
        <div className="h-4 w-48 rounded bg-slate-100" />
      </div>
      {KARTU_KERANGKA.map((kartu) => (
        <div
          key={kartu}
          className="rounded-xl border border-waste/20 bg-white p-5 shadow-sm"
        >
          <div className="h-7 w-56 rounded bg-slate-200" />
          <div className="mt-3 space-y-2">
            <div className="h-5 w-3/4 rounded bg-slate-100" />
            <div className="h-5 w-1/2 rounded bg-slate-100" />
            <div className="h-5 w-1/3 rounded bg-slate-100" />
            <div className="h-6 w-2/3 rounded bg-slate-100" />
          </div>
          <div className="mt-4 h-9 w-44 rounded-lg bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
