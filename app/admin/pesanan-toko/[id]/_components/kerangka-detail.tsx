/**
 * Kerangka fallback halaman detail pesanan toko admin (kode tugas 3.9): judul, data
 * penerima, catatan, dan isi pesanan, setinggi isi aslinya (CONTRIBUTING 8 no. 10).
 */
export function KerangkaDetail() {
  return (
    <div role="status" className="space-y-5">
      <span className="sr-only">Memuat detail pesanan…</span>
      <div className="h-12 w-64 animate-pulse rounded-lg bg-gray-200" />
      <div className="h-48 animate-pulse rounded-xl bg-gray-100" />
      <div className="h-16 animate-pulse rounded-lg bg-gray-100" />
      <div className="h-48 animate-pulse rounded-xl bg-gray-100" />
    </div>
  );
}
