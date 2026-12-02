/**
 * Kerangka halaman toko mitra dengan tinggi yang sama dengan isi aslinya,
 * supaya tidak ada konten yang bergeser saat data selesai dimuat
 * (CONTRIBUTING 8 no. 10).
 */
export function KerangkaToko() {
  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-6 h-8 w-48 animate-pulse rounded bg-gray-200" />
      <div className="mb-4 h-4 w-96 max-w-full animate-pulse rounded bg-gray-100" />
      <div className="h-64 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
    </div>
  );
}
