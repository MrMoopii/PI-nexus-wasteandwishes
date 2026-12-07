import type { Produk, ProdukFromDB } from "../ProdukContent";

/** Ubah bentuk baris database menjadi bentuk yang dipakai komponen. */
export function konversiProduk(produkList: ProdukFromDB[]): Produk[] {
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

/** Isian filter di halaman admin produk. "Semua" berarti filter tidak dipakai. */
export type FilterProduk = {
  searchKeyword: string;
  filterWaktu: string;
  filterJenis: string;
  filterKategoriStok: string;
};

/** Saring produk menurut kata kunci, waktu ditambahkan, jenis, dan kategori stok. */
export function saringProduk(
  daftar: Produk[],
  { searchKeyword, filterWaktu, filterJenis, filterKategoriStok }: FilterProduk,
): Produk[] {
  return daftar.filter((produk) => {
    // Filter keyword
    if (
      searchKeyword &&
      !produk.nama.toLowerCase().includes(searchKeyword.toLowerCase())
    ) {
      return false;
    }

    // Filter waktu berdasarkan tanggal ditambahkan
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

    // Filter jenis
    if (filterJenis !== "Semua" && produk.jenis !== filterJenis) {
      return false;
    }

    // Filter kategori stok berdasarkan jumlah stok
    if (filterKategoriStok !== "Semua") {
      if (
        filterKategoriStok === "Satuan" &&
        (produk.stok < 1 || produk.stok > 9)
      ) {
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
    }

    return true;
  });
}
