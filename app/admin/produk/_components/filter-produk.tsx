"use client";

import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type FilterProdukProps = {
  searchKeyword: string;
  filterWaktu: string;
  filterJenis: string;
  filterKategoriStok: string;
  jumlahTampil: number;
  showEtalase: boolean;
  onSearchChange: (nilai: string) => void;
  onWaktuChange: (nilai: string) => void;
  onJenisChange: (nilai: string) => void;
  onKategoriStokChange: (nilai: string) => void;
  onEtalaseChange: (nilai: boolean) => void;
};

/**
 * Panel filter produk admin: pencarian, waktu, jenis, kategori stok, dan
 * sakelar etalase. Isian memakai Field, Input, dan Select dari components/ui;
 * checkbox sakelar tetap native sesuai keputusan issue (bukan isian teks).
 */
export function FilterProduk({
  searchKeyword,
  filterWaktu,
  filterJenis,
  filterKategoriStok,
  jumlahTampil,
  showEtalase,
  onSearchChange,
  onWaktuChange,
  onJenisChange,
  onKategoriStokChange,
  onEtalaseChange,
}: FilterProdukProps) {
  return (
    <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Field label="Cari Produk" className="lg:col-span-2">
          <Input
            type="search"
            placeholder="Nama produk..."
            value={searchKeyword}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </Field>

        <Field label="Waktu">
          <Select
            value={filterWaktu}
            onChange={(event) => onWaktuChange(event.target.value)}
          >
            <option value="Semua">Semua</option>
            <option value="Terbaru">Terbaru</option>
            <option value="Minggu ini">Minggu ini</option>
            <option value="Bulan ini">Bulan ini</option>
          </Select>
        </Field>

        <Field label="Jenis">
          <Select
            value={filterJenis}
            onChange={(event) => onJenisChange(event.target.value)}
          >
            <option value="Semua">Semua</option>
            <option value="Pupuk">Pupuk</option>
            <option value="Olahan Maggot">Olahan Maggot</option>
            <option value="Pakan Ternak">Pakan Ternak</option>
          </Select>
        </Field>

        <Field label="Kategori Stok">
          <Select
            value={filterKategoriStok}
            onChange={(event) => onKategoriStokChange(event.target.value)}
          >
            <option value="Semua">Semua</option>
            <option value="Satuan">Satuan (1-9)</option>
            <option value="Puluhan">Puluhan (10-99)</option>
            <option value="Ratusan">Ratusan (100+)</option>
          </Select>
        </Field>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={showEtalase}
            onChange={(event) => onEtalaseChange(event.target.checked)}
            className="h-4 w-4 rounded text-(--hx-accent) focus:ring-2 focus:ring-(--hx-accent)"
          />
          <span className="text-sm font-medium text-slate-700">
            Tampilkan Etalase Toko
          </span>
        </label>
        <Badge varian="netral">{jumlahTampil} produk</Badge>
      </div>
    </div>
  );
}
