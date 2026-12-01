"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import { nonaktifkanToko } from "@/features/toko-mitra/actions/admin";
import type { TokoAdminTampilan } from "@/features/toko-mitra/queries/admin";

type DaftarTokoProps = {
  /** Semua toko mitra, aktif lebih dulu. */
  tokoList: TokoAdminTampilan[];
};

/**
 * Daftar toko mitra di halaman admin. Menyediakan tautan ubah dan tombol
 * nonaktifkan (bukan hapus) dengan dialog konfirmasi. Data masuk lewat props;
 * perubahan lewat Server Action nonaktifkanToko().
 */
export function DaftarToko({ tokoList }: DaftarTokoProps) {
  const router = useRouter();
  const [sedangMemproses, startTransition] = useTransition();
  const [pesanGagal, setPesanGagal] = useState<string | null>(null);
  const [dipilih, setDipilih] = useState<TokoAdminTampilan | null>(null);

  /** Menonaktifkan toko terpilih; dialog ditutup apa pun hasilnya. */
  function konfirmasiNonaktif() {
    if (!dipilih) return;
    const formData = new FormData();
    formData.set("idToko", String(dipilih.idToko));

    startTransition(async () => {
      const hasil = await nonaktifkanToko(null, formData);
      setDipilih(null);
      if (hasil.ok) {
        setPesanGagal(null);
        router.refresh();
      } else {
        setPesanGagal(hasil.pesan);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Toko Mitra</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola toko yang menjual produk WW. Toko yang tidak dipakai
            dinonaktifkan, tidak dihapus.
          </p>
        </div>
        <Link
          href="/admin/toko-mitra/tambah"
          className="rounded-lg bg-waste px-4 py-2 text-sm font-semibold text-white transition hover:bg-waste-dark"
        >
          Tambah Toko
        </Link>
      </div>

      {pesanGagal && <Alert varian="gagal">{pesanGagal}</Alert>}

      {tokoList.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-gray-500">
            Belum ada toko mitra. Tambahkan toko pertama lewat tombol Tambah
            Toko.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Toko</th>
                <th className="px-4 py-3">Alamat</th>
                <th className="px-4 py-3">Jam Buka</th>
                <th className="px-4 py-3">Kontak</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tokoList.map((toko) => (
                <tr key={toko.idToko}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">
                      {toko.namaToko}
                    </p>
                    <p className="text-xs text-gray-500">
                      {toko.latitude}, {toko.longitude}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{toko.alamat}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {toko.jamBuka || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {toko.kontak || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {toko.jumlahProduk} produk
                  </td>
                  <td className="px-4 py-3">
                    <Badge varian={toko.aktif ? "sukses" : "netral"}>
                      {toko.aktif ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/toko-mitra/edit/${toko.idToko}`}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                      >
                        Ubah
                      </Link>
                      {toko.aktif && (
                        <button
                          type="button"
                          onClick={() => setDipilih(toko)}
                          disabled={sedangMemproses}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                        >
                          Nonaktifkan
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dipilih && (
        <DialogKonfirmasi
          judul="Nonaktifkan toko"
          peringatan="Toko tidak dihapus, jadi riwayat dan daftar produknya tetap tersimpan."
          labelKonfirmasi="Nonaktifkan"
          onKonfirmasi={konfirmasiNonaktif}
          onBatal={() => setDipilih(null)}
        >
          <p>
            Nonaktifkan <strong>{dipilih.namaToko}</strong>? Toko tidak akan
            tampil di halaman publik. Aktifkan lagi lewat tombol Ubah.
          </p>
        </DialogKonfirmasi>
      )}
    </div>
  );
}
