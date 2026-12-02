import { Badge } from "@/components/ui/badge";
import type { StatusPermintaan } from "@/features/toko/types";
import { LABEL_PERMINTAAN } from "@/features/toko/aturan";
import type { BarisPermintaanAdmin } from "@/features/toko/queries/permintaan";

type VarianBadge = Parameters<typeof Badge>[0]["varian"];
const VARIAN_STATUS: Record<StatusPermintaan, VarianBadge> = {
  baru: "peringatan",
  diproses: "netral",
  selesai: "sukses",
  dibatalkan: "bahaya",
};

/** Format timestamp kolom `created_at`/`dibuat_pada`, zona Jakarta (CONTRIBUTING 9.2). */
function waktuJakarta(waktu: Date): string {
  return (
    waktu.toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }) + " WIB"
  );
}

type DetailPermintaanProps = {
  baris: BarisPermintaanAdmin;
};

/**
 * Panel detail satu permintaan produk untuk admin (kode tugas 3.7):
 * produk, jumlah, kontak PIC, alamat, catatan pelanggan, dan catatan admin.
 * Hanya menerima props; data sudah dibaca halaman di Server Component.
 */
export function DetailPermintaan({ baris }: DetailPermintaanProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {baris.namaProduk}
            <span className="ml-2 text-sm font-normal text-gray-400">
              # {baris.idPermintaan}
            </span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {baris.namaPelanggan ?? baris.emailPelanggan} ({baris.emailPelanggan})
          </p>
        </div>
        <Badge varian={VARIAN_STATUS[baris.status]}>
          {LABEL_PERMINTAAN[baris.status]}
        </Badge>
      </div>

      <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-2">
        <Baris label="Jumlah" nilai={`${baris.jumlahKg} kg`} />
        <Baris label="Nama PIC" nilai={baris.namaPic} />
        <Baris label="Telepon PIC" nilai={baris.telpPic} />
        <Baris label="Alamat pengiriman" nilai={baris.alamatPengiriman} />
        <Baris label="Dibuat" nilai={waktuJakarta(baris.dibuatPada)} />
        <Baris label="Diperbarui" nilai={waktuJakarta(baris.diperbaruiPada)} />
      </div>

      <KotakCatatan label="Catatan pelanggan" teks={baris.catatan} />
      <KotakCatatan label="Catatan admin" teks={baris.catatanAdmin} />
    </div>
  );
}

function Baris({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-0.5 break-words text-sm text-gray-800">{nilai}</p>
    </div>
  );
}

function KotakCatatan({ label, teks }: { label: string; teks: string | null }) {
  return (
    <div className="rounded-lg bg-gray-50 p-4 text-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 whitespace-pre-line text-gray-700">
        {teks === null ? "Belum ada catatan." : teks}
      </p>
    </div>
  );
}
