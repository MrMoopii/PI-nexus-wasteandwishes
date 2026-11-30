import type { Produk, ProdukFromDB } from "../ProdukContent";

/** Ubah bentuk baris database menjadi bentuk yang dipakai komponen. */
export function konversiProduk(
  produkList: ProdukFromDB[],
): Produk[] {
  return produkList.map((p) => ({
    id: p.idProduk,
    nama: p.namaProduk,
    harga: Number(p.hargaProduk),
    jenis: p.jenisProduk,
    waktuDitambahkan: p.createdAt.toISOString(),
    img: p.gambarUtama || p.gambarUrl || undefined,
    deskripsi: p.deskripsi || "",
    stok: p.jumlahStok,
    berat: p.berat || "",
    caraBeli: p.caraBeli,
    fotoList: p.fotoList || [],
  }));
}

export const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
