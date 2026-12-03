import { GambarProduk } from "@/components/GambarProduk";
import type { Produk } from "../ProdukContent";
import { rupiah } from "./produk-bantuan";

type KartuProdukProps = {
  produk: Produk;
  onEdit: (produk: Produk) => void;
  onHapus: (produk: Produk) => void;
};

/** Satu kartu produk di etalase admin, dengan tombol Edit dan Hapus. */
export function KartuProduk({ produk, onEdit, onHapus }: KartuProdukProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Product Image Thumbnail */}
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        <GambarProduk
          src={produk.img}
          alt={produk.nama}
          fill
          className="h-full w-full object-cover"
        />
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="font-semibold text-slate-800 mb-1">{produk.nama}</h3>
        <p className="text-blue-600 font-bold mb-2">{rupiah(produk.harga)}</p>

        <div className="flex flex-wrap gap-2 mb-3">
          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
            {produk.jenis}
          </span>
          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
            Stok: {produk.stok}
          </span>
        </div>

        <div className="text-sm text-slate-600 mb-3">
          <p>Berat: {produk.berat || "-"}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(produk)}
            className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-colors text-sm font-medium cursor-pointer"
          >
            Edit
          </button>
          <button
            onClick={() => onHapus(produk)}
            className="flex-1 px-3 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors text-sm font-medium cursor-pointer"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
