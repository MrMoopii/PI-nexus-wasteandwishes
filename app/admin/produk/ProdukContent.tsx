"use client";

import { useState, useMemo } from "react";
import { ProdukForm } from "@/components/admin/ProdukForm";
import { DeleteProdukDialog } from "@/components/admin/DeleteProdukDialog";
import type { FotoItem } from "@/components/admin/ImageKitUpload";
import { konversiProduk, saringProduk } from "./_components/produk-bantuan";
import { KartuProduk } from "./_components/kartu-produk";

export type ProdukFromDB = {
  idProduk: number;
  namaProduk: string;
  jenisProduk: string;
  hargaProduk: string;
  jumlahStok: number;
  deskripsi: string | null;
  gambarUrl: string | null;
  gambarUtama?: string | null;
  fotoList?: FotoItem[];
  berat: string | null;
  statusProduk: string;
  caraBeli: string;
  createdAt: Date;
};

export type Produk = {
  id: number;
  nama: string;
  harga: number;
  jenis: string;
  waktuDitambahkan: string;
  img?: string;
  deskripsi: string;
  stok: number;
  berat: string;
  caraBeli: string;
  fotoList?: FotoItem[];
};

/** Halaman admin Kelola Produk: filter, etalase, tambah, ubah, dan hapus produk. */
export function ProdukContent({ produkList }: { produkList: ProdukFromDB[] }) {
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterWaktu, setFilterWaktu] = useState<string>("Semua");
  const [filterJenis, setFilterJenis] = useState<string>("Semua");
  const [filterKategoriStok, setFilterKategoriStok] = useState<string>("Semua");
  const [showEtalase, setShowEtalase] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduk, setEditingProduk] = useState<Produk | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingProduk, setDeletingProduk] = useState<Produk | null>(null);

  // Konversi data dari database ke format yang dipakai component
  const produkConverted = useMemo(
    () => konversiProduk(produkList),
    [produkList],
  );

  // Filter produk berdasarkan kriteria
  const filteredProduk = useMemo(
    () =>
      saringProduk(produkConverted, {
        searchKeyword,
        filterWaktu,
        filterJenis,
        filterKategoriStok,
      }),
    [
      produkConverted,
      searchKeyword,
      filterWaktu,
      filterJenis,
      filterKategoriStok,
    ],
  );

  // Produk yang ditampilkan (dengan toggle etalase)
  const displayedProduk = showEtalase ? filteredProduk : [];

  const handleAddProduk = () => {
    setEditingProduk(null);
    setIsFormOpen(true);
  };

  const handleEditProduk = (produk: Produk) => {
    setEditingProduk(produk);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (produk: Produk) => {
    setDeletingProduk(produk);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div>
      {/* Header & Actions */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Kelola Produk</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola produk yang ditampilkan di halaman toko
          </p>
        </div>
        <button
          onClick={handleAddProduk}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium cursor-pointer"
        >
          + Tambah Produk
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Cari Produk
            </label>
            <input
              type="text"
              placeholder="Nama produk..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filter Waktu */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Waktu
            </label>
            <select
              value={filterWaktu}
              onChange={(e) => setFilterWaktu(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Semua">Semua</option>
              <option value="Terbaru">Terbaru</option>
              <option value="Minggu ini">Minggu ini</option>
              <option value="Bulan ini">Bulan ini</option>
            </select>
          </div>

          {/* Filter Jenis */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Jenis
            </label>
            <select
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Semua">Semua</option>
              <option value="Pupuk">Pupuk</option>
              <option value="Olahan Maggot">Olahan Maggot</option>
              <option value="Pakan Ternak">Pakan Ternak</option>
            </select>
          </div>

          {/* Filter Kategori Stok */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Kategori Stok
            </label>
            <select
              value={filterKategoriStok}
              onChange={(e) => setFilterKategoriStok(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Semua">Semua</option>
              <option value="Satuan">Satuan (1-9)</option>
              <option value="Puluhan">Puluhan (10-99)</option>
              <option value="Ratusan">Ratusan (100+)</option>
            </select>
          </div>
        </div>

        {/* Toggle Etalase */}
        <div className="mt-4 flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showEtalase}
              onChange={(e) => setShowEtalase(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-slate-700">
              Tampilkan Etalase Toko
            </span>
          </label>
          <span className="text-sm text-slate-500">
            ({filteredProduk.length} produk)
          </span>
        </div>
      </div>

      {/* Product Grid */}
      {showEtalase ? (
        displayedProduk.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedProduk.map((produk) => (
              <KartuProduk
                key={produk.id}
                produk={produk}
                onEdit={handleEditProduk}
                onHapus={handleDeleteClick}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <p className="text-slate-500">
              Tidak ada produk yang sesuai dengan filter
            </p>
          </div>
        )
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <p className="text-slate-500">Etalase toko disembunyikan</p>
        </div>
      )}

      {/* Modals */}
      {isFormOpen && (
        <ProdukForm
          key={editingProduk ? `edit-${editingProduk.id}` : "new"}
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          produk={editingProduk}
        />
      )}

      <DeleteProdukDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        produkId={deletingProduk?.id || 0}
        produkNama={deletingProduk?.nama || ""}
      />
    </div>
  );
}
