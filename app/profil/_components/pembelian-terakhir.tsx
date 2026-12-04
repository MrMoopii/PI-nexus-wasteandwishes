import Link from "next/link";
import { formatRupiah } from "@/lib/format-angka";
import { formatTanggal } from "@/lib/format-tanggal";

/** Satu item pembelian terakhir yang ditampilkan di riwayat profil. */
export type PembelianProfilTampilan = {
  idDetailTransaksi: number;
  namaProduk: string;
  jumlahProduk: number;
  hargaBeli: number;
  tanggalTransaksi: Date;
};

/** Props komponen PembelianTerakhir. */
export type PembelianTerakhirProps = {
  daftar: PembelianProfilTampilan[];
};

/** Jumlah item pembelian yang ditampilkan sebelum tombol "Lihat Selengkapnya". */
const BATAS_TAMPILAN = 3;

/**
 * Daftar pembelian terakhir di halaman /profil.
 * Tampilkan maksimal BATAS_TAMPILAN item; jika lebih, tampilkan tombol
 * "Lihat Selengkapnya" yang navigasi ke /toko/pesanan.
 * Hanya menerima props tanpa query database langsung.
 */
export default function PembelianTerakhir({
  daftar,
}: PembelianTerakhirProps) {
  const ditampilkan = daftar.slice(0, BATAS_TAMPILAN);
  const adaLebih = daftar.length > BATAS_TAMPILAN;

  return (
    <section className="rounded-sm border border-[rgba(150,177,208,0.35)] bg-white">
      <div className="border-b border-[rgba(150,177,208,0.35)] px-6 py-4">
        <h3 className="font-(family-name:--font-plus-jakarta-sans) text-lg font-medium text-[#1B2233]">
          Pembelian Terakhir
        </h3>
      </div>
      {daftar.length === 0 ? (
        <div className="px-6 py-12 text-center text-[#93A0B2]">
          Belum ada pembelian tercatat
        </div>
      ) : (
        <>
          <div className="divide-y divide-[rgba(150,177,208,0.35)]">
            {ditampilkan.map((purchase) => (
              <div
                key={purchase.idDetailTransaksi}
                className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1">
                  <p className="font-medium text-[#1B2233]">
                    {purchase.namaProduk}
                  </p>
                  <p className="text-sm text-[#5B6879]">
                    {purchase.jumlahProduk} item ·{" "}
                    {formatRupiah(purchase.hargaBeli)}
                  </p>
                </div>
                <span className="text-sm text-[#93A0B2]">
                  {purchase.tanggalTransaksi.toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "Asia/Jakarta",
                  })}
                </span>
              </div>
            ))}
          </div>
          {adaLebih && (
            <div className="px-6 py-4 text-center">
              <Link
                href="/toko/pesanan"
                className="inline-flex items-center justify-center rounded-sm border border-[#B9CDE5] bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.15em] text-[#4A6E96] transition-colors hover:border-[#4A6E96]"
              >
                Lihat Selengkapnya
              </Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}
