import { BadgeStatusPesanan } from "@/features/toko/components/badge-status-pesanan";
import { TabelItemPesanan } from "@/features/toko/components/item-pesanan";
import type { DetailPesananAdmin } from "@/features/toko/queries/pesanan";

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
 * Panel detail satu pesanan toko untuk admin (kode tugas 3.9): pemesan, penerima, telepon,
 * alamat pengiriman, pembayaran, catatan, dan isi pesanan dengan harga saat checkout.
 * Hanya menerima props.
 */
export function DetailPesanan({ pesanan }: { pesanan: DetailPesananAdmin }) {
  // Batas bayar hanya bermakna selama pesanan belum dibayar.
  const batasBayar =
    pesanan.status === "menunggu_bayar" || pesanan.status === "kedaluwarsa"
      ? pesanan.batasBayar
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Pesanan #{pesanan.idTransaksi}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {pesanan.namaPelanggan ?? pesanan.emailPelanggan} (
            {pesanan.emailPelanggan})
          </p>
        </div>
        <BadgeStatusPesanan status={pesanan.status} />
      </div>

      <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-2">
        <Baris label="Nama penerima" nilai={pesanan.namaPenerima} />
        <Baris label="Telepon penerima" nilai={pesanan.telpPenerima} />
        <Baris label="Alamat pengiriman" nilai={pesanan.alamatPengiriman} />
        <Baris label="Dipesan" nilai={waktuJakarta(pesanan.tanggalTransaksi)} />
        {pesanan.tanggalDibayar !== null && (
          <Baris label="Dibayar" nilai={waktuJakarta(pesanan.tanggalDibayar)} />
        )}
        {batasBayar !== null && (
          <Baris label="Batas bayar" nilai={waktuJakarta(batasBayar)} />
        )}
        {pesanan.orderId !== null && (
          <Baris label="Order ID Midtrans" nilai={pesanan.orderId} />
        )}
      </div>

      <div className="rounded-lg bg-gray-50 p-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
          Catatan pelanggan
        </p>
        <p className="mt-1 whitespace-pre-line text-gray-700">
          {pesanan.catatan ?? "Tidak ada catatan."}
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-2 text-base font-semibold text-gray-900">
          Isi pesanan
        </h2>
        <TabelItemPesanan item={pesanan.item} total={pesanan.totalHarga} />
      </div>
    </div>
  );
}

function Baris({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-0.5 whitespace-pre-line break-words text-sm text-gray-800">
        {nilai}
      </p>
    </div>
  );
}
