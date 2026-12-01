import type { KendalaProduk } from "./types";

// Aturan toko: fungsi murni tanpa database dan tanpa sesi, jadi bisa dipakai di server
// maupun di komponen klien.

/**
 * Alasan produk tidak bisa dibeli lewat keranjang; null jika boleh.
 * Urutannya juga urutan pesan yang ditampilkan: nonaktif, permintaan, lalu stok kurang.
 * Syarat yang sama dicek ulang di SQL buatPesanan() (lib/pembayaran-toko/pesanan.ts).
 */
export function kendalaProdukKeranjang(p: {
  statusProduk: string;
  caraBeli: string;
  jumlah: number;
  stok: number;
}): KendalaProduk | null {
  if (p.statusProduk !== "aktif") return "nonaktif";
  if (p.caraBeli !== "keranjang") return "permintaan";
  if (p.jumlah > p.stok) return "stok_kurang";
  return null;
}
