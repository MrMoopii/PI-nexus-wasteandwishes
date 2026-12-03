import { formatRupiah } from "@/lib/format-angka";
import type { ItemPesanan } from "../queries/pesanan";

type TabelItemPesananProps = {
  item: ItemPesanan[];
  /** transaksi.total_harga dari database, bukan dijumlahkan ulang di tampilan. */
  total: number;
};

/**
 * Tabel isi satu pesanan toko: produk, jumlah, harga satuan saat checkout (harga_beli),
 * subtotal, dan total pesanan (kode tugas 3.9). Dipakai riwayat pelanggan dan detail
 * admin. Harga tidak dibaca dari produk sekarang, jadi tetap walaupun harga diubah admin.
 */
export function TabelItemPesanan({ item, total }: TabelItemPesananProps) {
  return (
    <div className="overflow-x-auto">
      {/* Lebar kolom tetap supaya kolom sejajar antar-kartu pesanan. */}
      <table className="w-full min-w-md table-fixed text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="py-2 pr-3 font-semibold">Produk</th>
            <th className="w-20 px-3 py-2 text-right font-semibold">Jumlah</th>
            <th className="w-36 px-3 py-2 text-right font-semibold">
              Harga satuan
            </th>
            <th className="w-36 py-2 pl-3 text-right font-semibold">Subtotal</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {item.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-3 text-slate-500">
                Isi pesanan tidak ditemukan.
              </td>
            </tr>
          ) : (
            item.map((baris) => (
              <tr key={baris.idDetailTransaksi} className="text-slate-700">
                <td className="break-words py-2 pr-3">{baris.namaProduk}</td>
                <td className="px-3 py-2 text-right">{baris.jumlahProduk}</td>
                <td className="px-3 py-2 text-right">
                  {formatRupiah(baris.hargaBeli)}
                </td>
                <td className="py-2 pl-3 text-right">
                  {formatRupiah(baris.hargaBeli * baris.jumlahProduk)}
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 font-semibold text-slate-900">
            <td colSpan={3} className="pt-3 text-right">
              Total
            </td>
            <td className="pt-3 pl-3 text-right">{formatRupiah(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
