import { formatTanggal } from "@/lib/format-tanggal";
import type { User } from "./tipe-pengguna";

type TabelPenggunaProps = {
  userList: User[];
  memuat: boolean;
  gagalMuat: boolean;
  /** ID pengguna yang menu aksinya terbuka; null berarti semua tertutup. */
  menuUserId: number | null;
  onUbahMenu: (id: number | null) => void;
  onEdit: (user: User) => void;
  onHapus: (user: User) => void;
};

/** Tabel pengguna admin beserta menu Edit/Hapus, keadaan gagal, dan keadaan kosong. */
export function TabelPengguna({
  userList,
  memuat,
  gagalMuat,
  menuUserId,
  onUbahMenu,
  onEdit,
  onHapus,
}: TabelPenggunaProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              ID
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Nama
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Email
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Telepon
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Alamat
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Tanggal Lahir
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Peran
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Langganan
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Bergabung
            </th>
            <th className="px-5 py-4 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Diperbarui
            </th>
            <th className="px-5 py-4 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-[0.12em]">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody
          className={`bg-white divide-y divide-gray-100 ${memuat ? "opacity-50" : ""}`}
        >
          {!gagalMuat &&
            userList.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                  #{user.id}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <p className="text-sm font-semibold text-gray-900">
                    {user.namaPelanggan}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    @{user.username}
                  </p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">
                  {user.email}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">
                  {user.nomorTelp || "-"}
                </td>
                <td className="px-5 py-4 min-w-52 max-w-72 text-sm text-gray-600">
                  {user.alamat || "-"}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.tanggalLahir ? formatTanggal(user.tanggalLahir) : "-"}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      user.peran === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {user.peran}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      user.statusLangganan === "aktif"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {user.statusLangganan === "aktif" ? "Aktif" : "Tidak"}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        timeZone: "Asia/Jakarta",
                      })
                    : "-"}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.updatedAt
                    ? new Date(user.updatedAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        timeZone: "Asia/Jakarta",
                      })
                    : "-"}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <div className="relative inline-block text-left">
                    <button
                      type="button"
                      aria-label={`Aksi untuk ${user.namaPelanggan}`}
                      aria-expanded={menuUserId === user.id}
                      onClick={() =>
                        onUbahMenu(menuUserId === user.id ? null : user.id)
                      }
                      className="user-action-trigger cursor-pointer rounded px-2 py-1 text-gray-600 hover:bg-gray-100 hover:text-gray-900 font-semibold tracking-widest"
                    >
                      •••
                    </button>
                    {menuUserId === user.id && (
                      <div className="user-action-menu absolute right-0 z-20 mt-2 w-32 rounded-lg border border-gray-200 bg-white py-1 text-left shadow-lg">
                        <button
                          type="button"
                          onClick={() => {
                            onEdit(user);
                          }}
                          className="user-action-edit block w-full cursor-pointer px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onHapus(user)}
                          className="user-action-delete block w-full cursor-pointer px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          {gagalMuat && (
            <tr>
              <td colSpan={11} className="px-6 py-12 text-center text-gray-500">
                <div className="flex flex-col items-center">
                  <p className="font-medium text-gray-700">
                    Gagal memuat data pengguna
                  </p>
                  <p className="mt-1 text-sm">Coba muat ulang halaman.</p>
                </div>
              </td>
            </tr>
          )}
          {userList.length === 0 && !gagalMuat && !memuat && (
            <tr>
              <td colSpan={11} className="px-6 py-12 text-center text-gray-500">
                <div className="flex flex-col items-center">
                  <p className="font-medium text-gray-700">
                    Pengguna tidak ditemukan.
                  </p>
                  <p className="mt-1 text-sm">
                    Ubah kata kunci atau filter untuk melihat hasil lain.
                  </p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
