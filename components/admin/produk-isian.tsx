"use client";

import { CARA_BELI, LABEL_CARA_BELI } from "@/features/toko/types";

export type IsianProduk = {
  nama: string;
  harga: string;
  jenis: string;
  deskripsi: string;
  stok: string;
  berat: string;
  caraBeli: string;
};

export type GalatIsianProduk = {
  nama?: string;
  harga?: string;
  stok?: string;
};

type ProdukIsianProps = {
  formData: IsianProduk;
  onChange: (data: IsianProduk) => void;
  galat: GalatIsianProduk;
  onClearGalat: (field: keyof GalatIsianProduk) => void;
  disabled: boolean;
};

const KELAS_INPUT =
  "w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50";

/**
 * Isian teks form admin produk, termasuk cara beli.
 * Dipakai ProdukForm supaya file induk tidak bertambah panjang.
 */
export function ProdukIsian({
  formData,
  onChange,
  galat,
  onClearGalat,
  disabled,
}: ProdukIsianProps) {
  function ubah(sebagian: Partial<IsianProduk>, field?: keyof GalatIsianProduk) {
    onChange({ ...formData, ...sebagian });
    if (field) onClearGalat(field);
  }

  return (
    <>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Nama Produk *
        </label>
        {galat.nama && (
          <p className="text-xs text-red-600 mb-1">{galat.nama}</p>
        )}
        <input
          type="text"
          value={formData.nama}
          onChange={(e) => ubah({ nama: e.target.value }, "nama")}
          placeholder="Contoh: Maggot Segar"
          disabled={disabled}
          className={`${KELAS_INPUT} ${galat.nama ? "border-red-400 ring-1 ring-red-200" : "border-slate-300"}`}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Harga (Rp) *
        </label>
        {galat.harga && (
          <p className="text-xs text-red-600 mb-1">{galat.harga}</p>
        )}
        <input
          type="number"
          value={formData.harga}
          onChange={(e) => ubah({ harga: e.target.value }, "harga")}
          placeholder="20000"
          min="0"
          step="1"
          disabled={disabled}
          className={`${KELAS_INPUT} ${galat.harga ? "border-red-400 ring-1 ring-red-200" : "border-slate-300"}`}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Jenis *
        </label>
        <select
          value={formData.jenis}
          onChange={(e) => ubah({ jenis: e.target.value })}
          disabled={disabled}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value="Pupuk">Pupuk</option>
          <option value="Olahan Maggot">Olahan Maggot</option>
          <option value="Pakan Ternak">Pakan Ternak</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Cara beli *
        </label>
        <select
          value={formData.caraBeli}
          onChange={(e) => ubah({ caraBeli: e.target.value })}
          disabled={disabled}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {CARA_BELI.map((cara) => (
            <option key={cara} value={cara}>
              {LABEL_CARA_BELI[cara]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Stok *
          </label>
          {galat.stok && (
            <p className="text-xs text-red-600 mb-1">{galat.stok}</p>
          )}
          <input
            type="number"
            value={formData.stok}
            onChange={(e) => ubah({ stok: e.target.value }, "stok")}
            placeholder="50"
            min="0"
            step="1"
            disabled={disabled}
            className={`${KELAS_INPUT} ${galat.stok ? "border-red-400 ring-1 ring-red-200" : "border-slate-300"}`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Berat
          </label>
          <input
            type="text"
            value={formData.berat}
            onChange={(e) => ubah({ berat: e.target.value })}
            placeholder="1 Kg"
            disabled={disabled}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Deskripsi
        </label>
        <textarea
          value={formData.deskripsi}
          onChange={(e) => ubah({ deskripsi: e.target.value })}
          placeholder="Deskripsi produk..."
          rows={4}
          disabled={disabled}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:opacity-50"
        />
      </div>
    </>
  );
}
