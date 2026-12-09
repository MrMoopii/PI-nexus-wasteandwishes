"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatTanggal } from "@/lib/format-tanggal";
import type { Pengguna } from "./tipe-pengguna";

type TabelPenggunaProps = {
  daftar: Pengguna[];
  /** Menandai tabel sedang memuat ulang data. */
  memuat: boolean;
  /** Data gagal dimuat; tabel menampilkan pesan gagal. */
  gagalMuat: boolean;
  /** Membuka dialog ubah untuk satu pengguna. */
  onUbah: (pengguna: Pengguna) => void;
  /** Meminta konfirmasi hapus untuk satu pengguna. */
  onMintaHapus: (pengguna: Pengguna) => void;
};

const KELAS_HEADER =
  "px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500";

/** Tanggal timestamp ditampilkan di zona Jakarta (CONTRIBUTING 9.2). */
function tanggalJakarta(nilai: string): string {
  if (!nilai) return "-";
  return new Date(nilai).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

/**
 * Tabel daftar pengguna beserta menu aksi per baris. Menu dibuka lewat tombol
 * ikon yang punya aria-label dan title. Data masuk lewat props; ubah dan hapus
 * diteruskan ke pemanggil.
 */
export function TabelPengguna({
  daftar,
  memuat,
  gagalMuat,
  onUbah,
  onMintaHapus,
}: TabelPenggunaProps) {
  // ID pengguna yang menunya sedang terbuka; null berarti semua menu tertutup.
  const [menuTerbuka, setMenuTerbuka] = useState<number | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-100 bg-gray-50">
            <tr>
              <th className={KELAS_HEADER}>ID</th>
              <th className={KELAS_HEADER}>Nama</th>
              <th className={KELAS_HEADER}>Email</th>
              <th className={KELAS_HEADER}>Telepon</th>
              <th className={KELAS_HEADER}>Alamat</th>
              <th className={KELAS_HEADER}>Tanggal Lahir</th>
              <th className={KELAS_HEADER}>Peran</th>
              <th className={KELAS_HEADER}>Langganan</th>
              <th className={KELAS_HEADER}>Bergabung</th>
              <th className={KELAS_HEADER}>Diperbarui</th>
              <th className={`${KELAS_HEADER} text-right`}>Aksi</th>
            </tr>
          </thead>
          <tbody
            className={`divide-y divide-gray-100 bg-white ${memuat ? "opacity-50" : ""}`}
          >
            {!gagalMuat &&
              daftar.map((pengguna) => (
                <tr
                  key={pengguna.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                    #{pengguna.id}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {pengguna.namaPelanggan || "Nama belum diisi"}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {pengguna.username
                        ? `@${pengguna.username}`
                        : "Username belum diisi"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {pengguna.email}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {pengguna.nomorTelp || "-"}
                  </td>
                  <td className="min-w-52 max-w-72 px-5 py-4 text-sm text-gray-600">
                    {pengguna.alamat || "-"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                    {pengguna.tanggalLahir
                      ? formatTanggal(pengguna.tanggalLahir)
                      : "-"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <Badge varian="netral">{pengguna.peran}</Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <Badge
                      varian={
                        pengguna.statusLangganan === "aktif" ? "sukses" : "netral"
                      }
                    >
                      {pengguna.statusLangganan === "aktif" ? "Aktif" : "Tidak"}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                    {tanggalJakarta(pengguna.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                    {tanggalJakarta(pengguna.updatedAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="relative inline-block text-left">
                      <Button
                        varian="garis"
                        aria-label={`Aksi untuk ${pengguna.namaPelanggan}`}
                        title="Buka menu aksi"
                        aria-expanded={menuTerbuka === pengguna.id}
                        onClick={() =>
                          setMenuTerbuka(
                            menuTerbuka === pengguna.id ? null : pengguna.id,
                          )
                        }
                        className="px-2! py-1! tracking-widest"
                      >
                        •••
                      </Button>
                      {menuTerbuka === pengguna.id && (
                        <div className="absolute right-0 z-20 mt-2 flex w-32 flex-col gap-1 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                          <Button
                            varian="edit"
                            onClick={() => {
                              onUbah(pengguna);
                              setMenuTerbuka(null);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            varian="bahaya"
                            onClick={() => {
                              onMintaHapus(pengguna);
                              setMenuTerbuka(null);
                            }}
                          >
                            Hapus
                          </Button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            {gagalMuat && (
              <tr>
                <td colSpan={11} className="px-6 py-12 text-center text-gray-500">
                  <p className="font-medium text-gray-700">
                    Gagal memuat data pengguna
                  </p>
                  <p className="mt-1 text-sm">Coba muat ulang halaman.</p>
                </td>
              </tr>
            )}
            {daftar.length === 0 && !gagalMuat && !memuat && (
              <tr>
                <td colSpan={11} className="px-6 py-12 text-center text-gray-500">
                  <p className="font-medium text-gray-700">
                    Pengguna tidak ditemukan.
                  </p>
                  <p className="mt-1 text-sm">
                    Ubah kata kunci atau filter untuk melihat hasil lain.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
