"use client";

import type { FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Pengguna } from "./tipe-pengguna";

type DialogUbahPenggunaProps = {
  /** Data pengguna yang sedang diubah. */
  pengguna: Pengguna;
  /** Pesan gagal dari server, jika ada. */
  pesanGagal: string;
  /** Tombol simpan sedang mengirim data. */
  sedangMenyimpan: boolean;
  onUbah: (pengguna: Pengguna) => void;
  onSimpan: (event: FormEvent<HTMLFormElement>) => void;
  onBatal: () => void;
};

/**
 * Dialog ubah data pengguna: nama, username, email, dan peran.
 * Memakai Field, Input, dan Select dari components/ui; perubahan isian
 * diteruskan lewat onUbah supaya pemanggil tetap memegang state form.
 */
export function DialogUbahPengguna({
  pengguna,
  pesanGagal,
  sedangMenyimpan,
  onUbah,
  onSimpan,
  onBatal,
}: DialogUbahPenggunaProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onBatal();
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

        <Field label="Nama">
          <Input
            required
            type="text"
            value={pengguna.namaPelanggan ?? ""}
            onChange={(event) =>
              onUbah({ ...pengguna, namaPelanggan: event.target.value })
            }
          />
        </Field>
        <Field label="Username">
          <Input
            required
            type="text"
            value={pengguna.username ?? ""}
            onChange={(event) =>
              onUbah({ ...pengguna, username: event.target.value })
            }
          />
        </Field>
        <Field label="Email">
          <Input
            required
            type="email"
            value={pengguna.email}
            onChange={(event) =>
              onUbah({ ...pengguna, email: event.target.value })
            }
          />
        </Field>
        <Field label="Peran">
          <Select
            value={pengguna.peran}
            onChange={(event) =>
              onUbah({ ...pengguna, peran: event.target.value })
            }
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>

        {pesanGagal && <Alert varian="gagal">{pesanGagal}</Alert>}

        <div className="flex justify-end gap-3 pt-2">
          <Button varian="garis" onClick={onBatal}>
            Batal
          </Button>
          <Button type="submit" varian="edit" disabled={sedangMenyimpan}>
            {sedangMenyimpan ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
