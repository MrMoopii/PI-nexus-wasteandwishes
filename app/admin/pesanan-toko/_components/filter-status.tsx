import Link from "next/link";
import {
  LABEL_STATUS_TRANSAKSI,
  STATUS_TRANSAKSI,
  type StatusTransaksi,
} from "@/features/toko/types";

const OPSI: (StatusTransaksi | undefined)[] = [undefined, ...STATUS_TRANSAKSI];

/** Alamat halaman untuk satu pilihan filter; tanpa status berarti semua. */
function hrefUntuk(status: StatusTransaksi | undefined): string {
  return status ? `/admin/pesanan-toko?status=${status}` : "/admin/pesanan-toko";
}

/**
 * Tombol filter status di daftar pesanan toko admin (kode tugas 3.9). Setiap tombol hanya
 * tautan yang mengubah ?status=, jadi tidak perlu "use client".
 */
export function FilterStatus({ statusAktif }: { statusAktif?: StatusTransaksi }) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPSI.map((status) => {
        const aktif = status === statusAktif;
        return (
          <Link
            key={status ?? "semua"}
            href={hrefUntuk(status)}
            aria-current={aktif ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              aktif
                ? "bg-(--hx-accent) text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {status === undefined ? "Semua" : LABEL_STATUS_TRANSAKSI[status]}
          </Link>
        );
      })}
    </div>
  );
}
