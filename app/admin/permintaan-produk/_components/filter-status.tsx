import Link from "next/link";
import {
  LABEL_STATUS_PERMINTAAN,
  STATUS_PERMINTAAN,
  type StatusPermintaan,
} from "@/features/toko/types";

type FilterStatusProps = {
  statusAktif?: StatusPermintaan;
};

/**
 * Tombol filter status halaman daftar permintaan (kode tugas 3.7).
 * Klik mengubah ?status= di URL; kosong berarti semua status.
 * Server Component: isinya hanya Link tanpa state atau event, dan status
 * aktif datang dari props (CONTRIBUTING 4.2 no. 4, 3.17).
 */
export function FilterStatus({ statusAktif }: FilterStatusProps) {
  const opsi: (StatusPermintaan | undefined)[] = [
    undefined,
    ...STATUS_PERMINTAAN,
  ];
  const kelasTombol = (aktif: boolean) =>
    `rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
      aktif
        ? "bg-action text-white"
        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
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
            aria-current={aktif ? "page" : undefined}
            className={kelasTombol(aktif)}
          >
            {status === undefined ? "Semua" : LABEL_STATUS_PERMINTAAN[status]}
          </Link>
        );
      })}
    </div>
  );
}
