import Link from "next/link";
import { BadgeStatusPesanan } from "@/features/toko/components/badge-status-pesanan";
import type { BarisPesananAdmin } from "@/features/toko/queries/pesanan";
import {
  LABEL_STATUS_TRANSAKSI,
  type StatusTransaksi,
} from "@/features/toko/types";
import { formatRupiah } from "@/lib/format-angka";

/** Waktu pesanan dibuat, zona Jakarta (CONTRIBUTING 9.2). */
function waktuPesanan(waktu: Date): string {
  const teks = waktu.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
  return `${teks} WIB`;
}

type DaftarPesananProps = {
  daftar: BarisPesananAdmin[];
  statusAktif?: StatusTransaksi;
};

/**
 * Daftar pesanan toko untuk admin (kode tugas 3.9): nomor, pemesan, penerima, total,
 * waktu, dan status. Setiap baris menuju halaman detail. Hanya menerima props.
 */
export function DaftarPesanan({ daftar, statusAktif }: DaftarPesananProps) {
  if (daftar.length === 0) {
    const kosong =
      statusAktif === undefined
        ? "Belum ada pesanan toko."
        : `Belum ada pesanan berstatus ${LABEL_STATUS_TRANSAKSI[statusAktif]}.`;
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        {kosong}
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
      {daftar.map((pesanan) => (
        <li key={pesanan.idTransaksi}>
          <Link
            href={`/admin/pesanan-toko/${pesanan.idTransaksi}`}
            className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-gray-50"
          >
            <div className="min-w-0">
              <p className="font-medium text-gray-900">
                Pesanan #{pesanan.idTransaksi}
                <span className="ml-2 text-sm font-normal text-gray-600">
                  {formatRupiah(pesanan.totalHarga)}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {pesanan.namaPelanggan ?? pesanan.emailPelanggan} · penerima{" "}
                {pesanan.namaPenerima}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span>{waktuPesanan(pesanan.tanggalTransaksi)}</span>
              <BadgeStatusPesanan status={pesanan.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
