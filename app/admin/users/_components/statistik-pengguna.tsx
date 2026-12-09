import { Badge } from "@/components/ui/badge";
import type { StatistikPengguna } from "./tipe-pengguna";

/** Tiga kartu ringkasan jumlah pengguna, admin, dan pelanggan berlangganan. */
export function StatistikPengguna({ statistik }: { statistik: StatistikPengguna }) {
  const kartu = [
    {
      label: "Total Pengguna",
      nilai: statistik.total,
      keterangan: "Seluruh akun yang terdaftar",
      badge: "Akun",
      varian: "netral" as const,
    },
    {
      label: "Admin",
      nilai: statistik.adminCount,
      keterangan: "Akun dengan akses administrator",
      badge: "Peran",
      varian: "peringatan" as const,
    },
    {
      label: "Berlangganan",
      nilai: statistik.subscribedCount,
      keterangan: "Pengguna dengan layanan aktif",
      badge: "Aktif",
      varian: "sukses" as const,
    },
  ];

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
      {kartu.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-1 text-xl font-bold text-gray-900">{item.nilai}</p>
              <p className="mt-1 text-xs text-gray-500">{item.keterangan}</p>
            </div>
            <Badge varian={item.varian}>{item.badge}</Badge>
          </div>
        </div>
      ))}
    </div>
  );
}
