import { GambarProduk } from "@/components/GambarProduk";
import type { ItemCheckout } from "@/features/toko/queries/checkout";
import type { KendalaProduk } from "@/features/toko/types";
import { formatRupiah } from "@/lib/format-angka";

type RingkasanCheckoutProps = {
  items: ItemCheckout[];
  /** Total dari harga di database saat halaman dibuka. Hanya untuk tampilan. */
  total: number;
};

/** Pesan untuk produk yang belum bisa dibayar, diselesaikan pelanggan di keranjang. */
function pesanKendala(kendala: KendalaProduk, stok: number): string {
  if (kendala === "nonaktif") {
    return "Produk ini sudah tidak dijual. Hapus dari keranjang.";
  }
  if (kendala === "permintaan") {
    return "Produk ini hanya bisa dibeli lewat form permintaan. Hapus dari keranjang.";
  }
  return `Stok tersisa ${stok}. Kurangi jumlahnya di keranjang.`;
}

/**
 * Ringkasan isi keranjang di halaman checkout, dengan harga terkini dari database.
 * Total yang ditagih dihitung ulang di server saat Bayar ditekan, bukan dari angka ini.
 */
export function RingkasanCheckout({ items, total }: RingkasanCheckoutProps) {
  return (
    <section className="h-fit rounded-2xl border border-(--hx-pastel)/60 bg-white/80 p-6">
      <h2 className="mb-4 text-lg font-semibold">Ringkasan Pesanan</h2>

      <ul className="divide-y divide-(--hx-pastel)/40">
        {items.map((item) => (
          <li key={item.idProduk} className="flex gap-4 py-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-(--hx-sunk)">
              <GambarProduk
                src={item.gambarUrl}
                alt={item.namaProduk}
                width={128}
                height={128}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:justify-between">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-(--hx-accent)">
                  {item.jenisProduk}
                </span>
                <p className="font-medium">{item.namaProduk}</p>
                <p className="text-sm text-(--hx-ink-2)">
                  {item.jumlah} × {formatRupiah(item.hargaProduk)}
                </p>
                {item.kendala && (
                  <p className="mt-1 text-sm font-medium text-red-600">
                    {pesanKendala(item.kendala, item.stok)}
                  </p>
                )}
              </div>
              <p className="font-semibold sm:text-right">
                {formatRupiah(item.hargaProduk * item.jumlah)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex justify-between border-t border-(--hx-pastel)/40 pt-4 font-semibold">
        <span>Total ({items.length} produk)</span>
        <span className="text-xl text-(--hx-accent)">
          {formatRupiah(total)}
        </span>
      </div>

      <div className="mt-4 space-y-2 rounded-xl bg-(--hx-sunk)/60 p-4 text-sm text-(--hx-ink-2)">
        <p>
          Ongkos kirim dan pengiriman diatur langsung oleh Waste and Wishes di
          luar sistem, dan tidak termasuk dalam total ini.
        </p>
        <p>
          Total dihitung ulang dari harga terbaru saat Anda menekan Bayar.
          Nominal yang ditagih tampil di halaman pembayaran Midtrans.
        </p>
      </div>
    </section>
  );
}
