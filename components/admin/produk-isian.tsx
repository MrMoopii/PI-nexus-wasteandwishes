"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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

/**
 * Isian teks form admin produk, termasuk cara beli.
 * Memakai Field, Input, Select, dan Textarea dari components/ui.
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
      <Field label="Nama Produk *" error={galat.nama}>
        <Input
          type="text"
          value={formData.nama}
          onChange={(e) => ubah({ nama: e.target.value }, "nama")}
          placeholder="Contoh: Maggot Segar"
          disabled={disabled}
          aria-invalid={!!galat.nama}
        />
      </Field>

      <Field label="Harga (Rp) *" error={galat.harga}>
        <Input
          type="number"
          value={formData.harga}
          onChange={(e) => ubah({ harga: e.target.value }, "harga")}
          placeholder="20000"
          min="0"
          step="1"
          disabled={disabled}
          aria-invalid={!!galat.harga}
        />
      </Field>

      <Field label="Jenis *">
        <Select
          value={formData.jenis}
          onChange={(e) => ubah({ jenis: e.target.value })}
          disabled={disabled}
        >
          <option value="Pupuk">Pupuk</option>
          <option value="Olahan Maggot">Olahan Maggot</option>
          <option value="Pakan Ternak">Pakan Ternak</option>
        </Select>
      </Field>

      <Field label="Cara beli *">
        <Select
          value={formData.caraBeli}
          onChange={(e) => ubah({ caraBeli: e.target.value })}
          disabled={disabled}
        >
          {CARA_BELI.map((cara) => (
            <option key={cara} value={cara}>
              {LABEL_CARA_BELI[cara]}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Stok *" error={galat.stok}>
          <Input
            type="number"
            value={formData.stok}
            onChange={(e) => ubah({ stok: e.target.value }, "stok")}
            placeholder="50"
            min="0"
            step="1"
            disabled={disabled}
            aria-invalid={!!galat.stok}
          />
        </Field>
        <Field label="Berat">
          <Input
            type="text"
            value={formData.berat}
            onChange={(e) => ubah({ berat: e.target.value })}
            placeholder="1 Kg"
            disabled={disabled}
          />
        </Field>
      </div>

      <Field label="Deskripsi">
        <Textarea
          value={formData.deskripsi}
          onChange={(e) => ubah({ deskripsi: e.target.value })}
          placeholder="Deskripsi produk..."
          rows={4}
          disabled={disabled}
          className="resize-none"
        />
      </Field>
    </>
  );
}
