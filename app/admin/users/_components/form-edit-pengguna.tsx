import type { User } from "./tipe-pengguna";

type FormEditPenggunaProps = {
  editingUser: User;
  actionError: string;
  saving: boolean;
  onUbah: (user: User) => void;
  onSimpan: (event: React.FormEvent<HTMLFormElement>) => void;
  /** Klik di luar modal. Pesan error tidak ikut dihapus. */
  onTutup: () => void;
  /** Tombol Batal: tutup modal dan hapus pesan error. */
  onBatal: () => void;
};

/** Modal ubah nama, username, email, dan peran satu pengguna. */
export function FormEditPengguna({
  editingUser,
  actionError,
  saving,
  onUbah,
  onSimpan,
  onTutup,
  onBatal,
}: FormEditPenggunaProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onTutup();
      }}
    >
      <form
        onSubmit={onSimpan}
        className="w-full max-w-lg space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-2xl"
      >
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Edit Pengguna</h2>
          <p className="mt-1 text-sm text-gray-500">
            Perbarui informasi akun pengguna.
          </p>
        </div>
        {(
          [
            ["namaPelanggan", "Nama"],
            ["username", "Username"],
            ["email", "Email"],
          ] as const
        ).map(([field, label]) => (
          <label
            key={field}
            className="block text-sm font-medium text-gray-700"
          >
            {label}
            <input
              required
              type={field === "email" ? "email" : "text"}
              value={editingUser[field] || ""}
              onChange={(event) =>
                onUbah({
                  ...editingUser,
                  [field]: event.target.value,
                })
              }
            className="mt-1 w-full cursor-pointer rounded-lg border border-gray-300 px-3 py-2 font-normal"
            />
          </label>
        ))}
        <label className="block text-sm font-medium text-gray-700">
          Peran
          <select
            value={editingUser.peran}
            onChange={(event) =>
              onUbah({ ...editingUser, peran: event.target.value })
            }
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        {actionError && (
          <p role="alert" className="text-sm text-red-600">
            {actionError}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              onBatal();
            }}
            className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
