"use client";

import type { ProdukTokoTampilan } from "@/features/toko-mitra/types";

type DaftarCentangProdukProps = {
  /** Produk aktif yang bisa dicentang. */
  produkAktif: ProdukTokoTampilan[];
  /** ID produk yang dicentang awal (produk tersimpan atau isian terakhir). */
  terpilih: number[];
  /** Pesan error dari server, jika ada. */
  error?: string;
};

/**
 * Daftar centang produk aktif untuk form toko mitra. Tanpa stok per toko; centang
 * berarti produk itu dijual di toko ini. Menampilkan keadaan kosong jika belum ada
 * produk aktif yang bisa dipilih.
 */
export function DaftarCentangProduk({
  produkAktif,
  terpilih,
  error,
}: DaftarCentangProdukProps) {
  return (
    <fieldset className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <legend className="px-1 text-sm font-medium text-waste">
        Produk yang dijual
      </legend>
      <p className="mb-3 text-xs text-gray-500">
        Hanya produk aktif yang bisa dipilih. Toko tanpa produk tetap boleh
        disimpan.
      </p>

      {produkAktif.length === 0 ? (
        <p className="text-sm text-gray-500">
          Belum ada produk aktif. Tambahkan produk di menu Produk terlebih
          dahulu.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {produkAktif.map((produk) => (
            <li key={produk.idProduk}>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="produkIds"
                  value={produk.idProduk}
                  defaultChecked={terpilih.includes(produk.idProduk)}
                  className="h-4 w-4 rounded border-gray-300 text-(--hx-accent) focus:ring-(--hx-accent)"
                />
                {produk.namaProduk}
              </label>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600">{error}</p>
      )}
    </fieldset>
  );
}
