/**
 * Kerangka fallback halaman nota (kode tugas 3.9): baris tombol dan kartu nota, setinggi
 * isi aslinya supaya halaman tidak bergeser saat data dimuat (CONTRIBUTING 8 no. 10).
 */
export function KerangkaNota() {
  return (
    <div role="status" className="animate-pulse space-y-4">
      <span className="sr-only">Memuat nota…</span>
      <div className="flex items-center justify-between">
        <div className="h-4 w-36 rounded bg-slate-200" />
        <div className="h-9 w-40 rounded-lg bg-slate-200" />
      </div>
      <div className="h-[36rem] rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}
