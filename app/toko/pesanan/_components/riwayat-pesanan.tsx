import Link from "next/link";
import { BadgeStatusPesanan } from "@/features/toko/components/badge-status-pesanan";
import { TabelItemPesanan } from "@/features/toko/components/item-pesanan";
import { adaNota } from "@/features/toko/queries/nota";
import type { PesananPelanggan } from "@/features/toko/queries/pesanan";

/** Kolom timestamp ditampilkan dalam zona Jakarta (CONTRIBUTING 9.2). */
function waktuJakarta(waktu: Date): string {
  const teks = waktu.toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
  return `${teks} WIB`;
}

/**
 * Daftar pesanan toko milik pelanggan (kode tugas 3.9): tanggal, status, isi dengan harga
 * saat dibeli, dan total. "Lanjutkan pembayaran" membuka Snap lagi, hanya jika query
 * mengirim urlBayar (menunggu bayar dan batasnya belum lewat). "Lihat nota" hanya untuk
 * pesanan yang sudah lunas. Hanya menerima props.
 */
export function RiwayatPesanan({ daftar }: { daftar: PesananPelanggan[] }) {
  if (daftar.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
        <p>Belum ada pesanan.</p>
        <Link href="/toko" className="mt-3 inline-block font-medium text-waste hover:underline">
          Lihat produk di toko
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-5">
      {daftar.map((pesanan) => (
        <li
          key={pesanan.idTransaksi}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-semibold text-slate-900">
                Pesanan #{pesanan.idTransaksi}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {waktuJakarta(pesanan.tanggalTransaksi)}
              </p>
            </div>
            <BadgeStatusPesanan status={pesanan.status} />
          </div>

          <div className="mt-4">
            <TabelItemPesanan item={pesanan.item} total={pesanan.totalHarga} />
          </div>

          {pesanan.urlBayar !== null && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a href={pesanan.urlBayar} className="hx-btn-primary">
                Lanjutkan pembayaran
              </a>
              {pesanan.batasBayar !== null && (
                <p className="text-xs text-slate-500">
                  Bayar sebelum {waktuJakarta(pesanan.batasBayar)}
                </p>
              )}
            </div>
          )}

          {adaNota(pesanan.status) && (
            <div className="mt-4">
              <Link
                href={`/toko/pesanan/${pesanan.idTransaksi}/nota`}
                className="hx-btn-outline"
              >
                Lihat nota
              </Link>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
