"use client";

import Link from "next/link";
import type { StatusPermintaan } from "@/features/toko/types";
import {
  DAFTAR_STATUS_PERMINTAAN,
  LABEL_PERMINTAAN,
} from "@/features/toko/aturan";

type FilterStatusProps = {
  statusAktif?: StatusPermintaan;
};

/**
 * Tombol filter status halaman daftar permintaan (kode tugas 3.7).
 * Klik mengubah ?status= di URL; kosong berarti semua status.
 * Komponen klien kecil karena hanya membaca status aktif dari props.
 */
export function FilterStatus({ statusAktif }: FilterStatusProps) {
  const opsi: (StatusPermintaan | undefined)[] = [
    undefined,
    ...DAFTAR_STATUS_PERMINTAAN,
  ];
  const kelasTombol = (aktif: boolean) =>
    `rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
      aktif
        ? "bg-(--hx-accent) text-white"
        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
    }`;

  const hrefUntuk = (status: StatusPermintaan | undefined) =>
    status ? `?status=${status}` : "/admin/permintaan-produk";

  return (
    <div className="flex flex-wrap gap-2">
      {opsi.map((status) => {
        const aktif = status === statusAktif;
        return (
          <Link
            key={status ?? "semua"}
            href={hrefUntuk(status)}
            className={kelasTombol(aktif)}
          >
            {status === undefined
              ? "Semua"
              : LABEL_PERMINTAAN[status]}
          </Link>
        );
      })}
    </div>
  );
}
