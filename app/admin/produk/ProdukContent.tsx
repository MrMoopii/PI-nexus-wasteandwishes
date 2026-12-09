"use client";

import { useState, useMemo } from "react";
import { ProdukForm } from "@/components/admin/ProdukForm";
import { DeleteProdukDialog } from "@/components/admin/DeleteProdukDialog";
import { Button } from "@/components/ui/button";
import type { FotoItem } from "@/components/admin/ImageKitUpload";
import { FilterProduk } from "./_components/filter-produk";
import { KartuProduk } from "./_components/kartu-produk";
import { konversiProduk } from "./_components/produk-bantuan";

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

/** Menyaring produk sesuai kata kunci, waktu, jenis, dan kategori stok. */
function saringProduk(
  daftar: Produk[],
  searchKeyword: string,
  filterWaktu: string,
  filterJenis: string,
  filterKategoriStok: string,
): Produk[] {
  return daftar.filter((produk) => {
    if (
      searchKeyword &&
      !produk.nama.toLowerCase().includes(searchKeyword.toLowerCase())
    ) {
      return false;
    }

    if (filterWaktu !== "Semua") {
      const tanggalDitambahkan = new Date(produk.waktuDitambahkan);
      const sekarang = new Date();

      if (filterWaktu === "Terbaru") {
        const hariIni = new Date(
          sekarang.getFullYear(),
          sekarang.getMonth(),
          sekarang.getDate(),
        );
        if (tanggalDitambahkan < hariIni) return false;
      } else if (filterWaktu === "Minggu ini") {
        const tujuhHariLalu = new Date(sekarang);
        tujuhHariLalu.setDate(sekarang.getDate() - 7);
        if (tanggalDitambahkan < tujuhHariLalu) return false;
      } else if (filterWaktu === "Bulan ini") {
        const tigapuluhHariLalu = new Date(sekarang);
        tigapuluhHariLalu.setDate(sekarang.getDate() - 30);
        if (tanggalDitambahkan < tigapuluhHariLalu) return false;
      }
    }

    if (filterJenis !== "Semua" && produk.jenis !== filterJenis) {
      return false;
    }

    if (filterKategoriStok === "Satuan" && (produk.stok < 1 || produk.stok > 9)) {
      return false;
    }
    if (
      filterKategoriStok === "Puluhan" &&
      (produk.stok < 10 || produk.stok > 99)
    ) {
      return false;
    }
    if (filterKategoriStok === "Ratusan" && produk.stok < 100) {
      return false;
    }

    return true;
  });
}

/**
 * Isi halaman Kelola Produk: filter, etalase kartu produk, form tambah/ubah,
 * dan konfirmasi hapus. Data produk masuk lewat props dari Server Component.
 */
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

  // Konversi data dari database ke format yang dipakai komponen.
  const produkConverted = useMemo(
    () => konversiProduk(produkList),
    [produkList],
  );

  const filteredProduk = useMemo(
    () =>
      saringProduk(
        produkConverted,
        searchKeyword,
        filterWaktu,
        filterJenis,
        filterKategoriStok,
      ),
    [
      produkConverted,
      searchKeyword,
      filterWaktu,
      filterJenis,
      filterKategoriStok,
    ],
  );

  const displayedProduk = showEtalase ? filteredProduk : [];

  function handleAddProduk() {
    setEditingProduk(null);
    setIsFormOpen(true);
  }

  function handleEditProduk(produk: Produk) {
    setEditingProduk(produk);
    setIsFormOpen(true);
  }

  function handleDeleteClick(produk: Produk) {
    setDeletingProduk(produk);
    setIsDeleteDialogOpen(true);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Kelola Produk</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola produk yang ditampilkan di halaman toko
          </p>
        </div>
        <Button onClick={handleAddProduk}>+ Tambah Produk</Button>
      </div>

      <FilterProduk
        searchKeyword={searchKeyword}
        filterWaktu={filterWaktu}
        filterJenis={filterJenis}
        filterKategoriStok={filterKategoriStok}
        jumlahTampil={filteredProduk.length}
        showEtalase={showEtalase}
        onSearchChange={setSearchKeyword}
        onWaktuChange={setFilterWaktu}
        onJenisChange={setFilterJenis}
        onKategoriStokChange={setFilterKategoriStok}
        onEtalaseChange={setShowEtalase}
      />

      {showEtalase ? (
        displayedProduk.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <p className="text-slate-500">
              Tidak ada produk yang sesuai dengan filter
            </p>
          </div>
        )
      ) : (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <p className="text-slate-500">Etalase toko disembunyikan</p>
        </div>
      )}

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
