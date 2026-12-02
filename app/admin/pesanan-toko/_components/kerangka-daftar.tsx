/**
 * Kerangka fallback halaman daftar pesanan toko admin (kode tugas 3.9): baris filter dan
 * daftar, setinggi isi aslinya supaya halaman tidak bergeser (CONTRIBUTING 8 no. 10).
 */
export function KerangkaDaftar() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Memuat daftar pesanan…</span>
      <div className="h-8 animate-pulse rounded-lg bg-gray-100" />
      <div className="h-72 animate-pulse rounded-xl bg-gray-100" />
    </div>
  );
}
