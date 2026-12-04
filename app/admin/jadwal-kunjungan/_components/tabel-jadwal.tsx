import { BadgeStatusKunjungan } from "@/features/kunjungan/components/badge-status-kunjungan";
import type { BarisJadwal } from "@/features/kunjungan/queries/jadwal-admin";
import { formatTanggal, formatWaktu } from "@/lib/format-tanggal";

// Hari ditampilkan bersama tanggal di filter instansi. Dihitung di UTC supaya
// hari tidak bergeser antara laptop (WIB) dan Vercel (CONTRIBUTING 9.2).
const FORMAT_HARI = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  timeZone: "UTC",
});

type TabelJadwalProps = {
  /** Baris jadwal yang sudah difilter. */
  daftar: BarisJadwal[];
  /** Mode filter menentukan kolom pertama dan pesan kosong. */
  mode: "tanggal" | "instansi";
  /** Tanggal (mode tanggal) atau nama instansi (mode instansi), untuk judul. */
  label: string;
};

/** Jam kunjungan, atau keterangan jujur jika belum ditentukan (CONTRIBUTING 9.2). */
function teksJam(jamMulai: string | null, jamSelesai: string | null): string {
  if (jamMulai === null && jamSelesai === null) {
    return "Menyesuaikan Waste and Wishes";
  }
  return formatWaktu(jamMulai, jamSelesai);
}

/**
 * Tabel jadwal kunjungan untuk halaman admin. Mode tanggal menampilkan nama
 * instansi dan jam; mode instansi menampilkan tanggal, hari, dan jam. Kolom status
 * selalu ada supaya admin tahu keadaan setiap kunjungan.
 */
export function TabelJadwal({ daftar, mode, label }: TabelJadwalProps) {
  if (daftar.length === 0) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50">
        <p className="text-center font-medium text-gray-500">
          {mode === "tanggal"
            ? `Tidak ada kunjungan pada ${formatTanggal(label)}.`
            : `Belum ada kunjungan untuk instansi ${label}.`}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-waste text-xs uppercase text-white">
          <tr>
            {mode === "tanggal" ? (
              <th className="p-3">Nama instansi</th>
            ) : (
              <>
                <th className="p-3">Tanggal</th>
                <th className="p-3">Hari</th>
              </>
            )}
            <th className="p-3">Jam</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {daftar.map((baris) => (
            <tr key={baris.idKunjungan}>
              {mode === "tanggal" ? (
                <td className="p-3 font-medium text-gray-900">
                  {baris.namaInstansi}
                </td>
              ) : (
                <>
                  <td className="p-3 text-gray-700">
                    {formatTanggal(baris.tanggal)}
                  </td>
                  <td className="p-3 text-gray-700">
                    {FORMAT_HARI.format(new Date(`${baris.tanggal}T00:00:00Z`))}
                  </td>
                </>
              )}
              <td className="p-3 text-gray-700">
                {teksJam(baris.jamMulai, baris.jamSelesai)}
              </td>
              <td className="p-3">
                <BadgeStatusKunjungan status={baris.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
