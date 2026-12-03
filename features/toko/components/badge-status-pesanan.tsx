import { Badge, type BadgeProps } from "@/components/ui/badge";
import { LABEL_STATUS_TRANSAKSI, type StatusTransaksi } from "../types";

const VARIAN_STATUS: Record<StatusTransaksi, BadgeProps["varian"]> = {
  menunggu_bayar: "peringatan",
  dibayar: "sukses",
  selesai: "sukses",
  kedaluwarsa: "netral",
  dibatalkan: "bahaya",
};

/**
 * Badge status pesanan toko dengan label dari LABEL_STATUS_TRANSAKSI (kode tugas 3.9).
 * Dipakai riwayat pelanggan dan halaman admin. Status yang dikirim adalah status tampilan
 * dari queries/pesanan.ts, jadi pesanan yang lewat batas bayar sudah berupa kedaluwarsa.
 */
export function BadgeStatusPesanan({ status }: { status: StatusTransaksi }) {
  return (
    <Badge varian={VARIAN_STATUS[status]}>{LABEL_STATUS_TRANSAKSI[status]}</Badge>
  );
}
