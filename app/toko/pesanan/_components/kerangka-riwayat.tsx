/**
 * Kerangka fallback halaman riwayat pesanan pelanggan (kode tugas 3.9). Setiap kartu
 * setinggi satu pesanan dengan dua produk, supaya halaman tidak bergeser saat data
 * dimuat (CONTRIBUTING 8 no. 10).
 */
export function KerangkaRiwayat() {
  return (
    <div role="status" className="animate-pulse space-y-5">
      <span className="sr-only">Memuat riwayat pesanan…</span>
      {[1, 2].map((kartu) => (
        <div
          key={kartu}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-44 rounded bg-slate-100" />
            </div>
            <div className="h-5 w-24 rounded-full bg-slate-100" />
          </div>
          <div className="mt-4 h-36 rounded-lg bg-slate-50" />
        </div>
      ))}
    </div>
  );
}
