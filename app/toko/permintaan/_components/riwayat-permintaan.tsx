import { BadgeStatusPermintaan } from "@/features/toko/components/badge-status-permintaan";
import type { BarisPermintaanPelanggan } from "@/features/toko/queries/permintaan";
import { KETERANGAN_STATUS_PERMINTAAN } from "@/features/toko/types";
import { formatWaktuJakarta } from "@/lib/format-tanggal";
import { TombolBatal } from "./tombol-batal";

type RiwayatPermintaanProps = {
  daftar: BarisPermintaanPelanggan[];
};

/**
 * Daftar riwayat permintaan produk pelanggan (kode tugas 3.7).
 * Menampilkan status beserta keterangannya dari KETERANGAN_STATUS_PERMINTAAN
 * (3.17), jumlah, tanggal, dan catatan admin. Tombol batalkan hanya untuk
 * status `baru` (TombolBatal, komponen klien).
 * Hanya menerima props; tidak memanggil database.
 */
export function RiwayatPermintaan({ daftar }: RiwayatPermintaanProps) {
  if (daftar.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
        Belum ada permintaan produk.
      </div>
    );
  }

  return (
    <ul className="space-y-5">
      {daftar.map((baris) => (
        <li
          key={baris.idPermintaan}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-semibold text-slate-900">
                {baris.namaProduk}
                <span className="ml-2 text-xs font-normal text-slate-400">
                  #{baris.idPermintaan}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {baris.jumlahKg} kg · dibuat{" "}
                {formatWaktuJakarta(baris.dibuatPada)}
              </p>
            </div>
            <BadgeStatusPermintaan status={baris.status} />
          </div>
          <p className="mt-2 text-sm text-slate-600">
            {KETERANGAN_STATUS_PERMINTAAN[baris.status]}
          </p>

          {baris.catatan !== null && (
            <p className="mt-3 whitespace-pre-line text-sm text-slate-700">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Catatan Anda ·
              </span>{" "}
              {baris.catatan}
            </p>
          )}
          {baris.catatanAdmin !== null && (
            <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Catatan tim ·
              </span>{" "}
              {baris.catatanAdmin}
            </p>
          )}

          {baris.status === "baru" && (
            <div className="mt-4">
              <TombolBatal baris={baris} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
