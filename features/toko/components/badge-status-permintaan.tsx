import { Badge, type BadgeProps } from "@/components/ui/badge";
import { LABEL_STATUS_PERMINTAAN, type StatusPermintaan } from "../types";

// Satu-satunya pemetaan status permintaan ke varian badge (3.17). Pemetaan dilakukan
// pemanggil komponen umum, bukan di components/ui/ (components/ui/README.md).
const VARIAN_STATUS: Record<StatusPermintaan, BadgeProps["varian"]> = {
  baru: "peringatan",
  diproses: "netral",
  selesai: "sukses",
  dibatalkan: "bahaya",
};

/**
 * Badge status permintaan produk dengan label dari LABEL_STATUS_PERMINTAAN (kode tugas 3.17).
 * Dipakai riwayat pelanggan serta daftar dan detail permintaan admin. Hanya menerima props.
 */
export function BadgeStatusPermintaan({
  status,
}: {
  status: StatusPermintaan;
}) {
  return (
    <Badge varian={VARIAN_STATUS[status]}>
      {LABEL_STATUS_PERMINTAAN[status]}
    </Badge>
  );
}
