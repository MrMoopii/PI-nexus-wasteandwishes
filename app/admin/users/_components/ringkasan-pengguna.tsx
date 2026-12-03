import type { UserStats } from "./tipe-pengguna";

/** Tiga kartu angka: total pengguna, admin, dan pelanggan aktif. */
export function RingkasanPengguna({ stats }: { stats: UserStats }) {
  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">Total Pengguna</p>
            <p className="mt-1 text-xl font-bold text-gray-900">
              {stats.total}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Seluruh akun yang terdaftar
            </p>
          </div>
          <span className="rounded-md bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
            Akun
          </span>
        </div>
      </div>
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">Admin</p>
            <p className="mt-1 text-xl font-bold text-gray-900">
              {stats.adminCount}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Akun dengan akses administrator
            </p>
          </div>
          <span className="rounded-md bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
            Peran
          </span>
        </div>
      </div>
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">Berlangganan</p>
            <p className="mt-1 text-xl font-bold text-gray-900">
              {stats.subscribedCount}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Pengguna dengan layanan aktif
            </p>
          </div>
          <span className="rounded-md bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            Aktif
          </span>
        </div>
      </div>
    </div>
  );
}
