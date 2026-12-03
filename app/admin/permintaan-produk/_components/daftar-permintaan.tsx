import Link from "next/link";
import { BadgeStatusPermintaan } from "@/features/toko/components/badge-status-permintaan";
import type { StatusPermintaan } from "@/features/toko/types";
import { LABEL_STATUS_PERMINTAAN } from "@/features/toko/types";
import type { BarisPermintaanAdmin } from "@/features/toko/queries/permintaan";
import { formatWaktuJakarta } from "@/lib/format-tanggal";

type DaftarPermintaanProps = {
  daftar: BarisPermintaanAdmin[];
  statusAktif?: StatusPermintaan;
};

/**
 * Tabel daftar permintaan produk untuk admin (kode tugas 3.7).
 * Kolom: produk, pelanggan, jumlah, status, terakhir diperbarui.
 * Baris diklik ke halaman detail. Data dari props; tidak memanggil database.
 */
export function DaftarPermintaan({ daftar, statusAktif }: DaftarPermintaanProps) {
  if (daftar.length === 0) {
    const kosong =
      statusAktif === undefined
        ? "Belum ada permintaan produk."
        : `Belum ada permintaan berstatus ${LABEL_STATUS_PERMINTAAN[statusAktif]}.`;
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        {kosong}
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
      {daftar.map((baris) => (
        <li key={baris.idPermintaan}>
          <Link
            href={`/admin/permintaan-produk/${baris.idPermintaan}`}
            className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-gray-50"
          >
            <div className="min-w-0">
              <p className="font-medium text-gray-900">
                {baris.namaProduk}
                <span className="ml-2 text-xs text-gray-400">
                  # {baris.idPermintaan}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {baris.namaPelanggan ?? baris.emailPelanggan} · {baris.jumlahKg}{" "}
                kg
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span>{formatWaktuJakarta(baris.diperbaruiPada)}</span>
              <BadgeStatusPermintaan status={baris.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
