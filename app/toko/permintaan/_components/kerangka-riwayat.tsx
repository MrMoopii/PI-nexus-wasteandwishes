/**
 * Kerangka fallback halaman riwayat permintaan pelanggan (kode tugas 3.7).
 * Tingginya dibuat mendekati isi asli supaya halaman tidak bergeser
 * saat data dimuat (CONTRIBUTING 8 no. 10).
 */
export function KerangkaRiwayat() {
  return (
    <div role="status" className="animate-pulse space-y-6">
      <span className="sr-only">Memuat riwayat permintaan…</span>
      {[1, 2, 3].map((baris) => (
        <div
          key={baris}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="h-4 w-48 rounded bg-slate-200" />
          <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
          <div className="mt-4 h-24 rounded-lg bg-slate-50" />
        </div>
      ))}
    </div>
  );
}
