"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  tambahToko,
  ubahToko,
  type HasilAksiToko,
} from "@/features/toko-mitra/actions/admin";
import type {
  ProdukTokoTampilan,
  TokoMitraTampilan,
} from "@/features/toko-mitra/types";
import type { IsianTeksToko } from "@/features/toko-mitra/validasi/admin";
import { DaftarCentangProduk } from "./daftar-centang-produk";
import { InputToko } from "./input-toko";

type FormTokoProps = {
  /** Toko yang diubah; kosong berarti form tambah. */
  toko?: TokoMitraTampilan;
  /** Produk aktif yang bisa dicentang. */
  produkAktif: ProdukTokoTampilan[];
  /** ID produk yang sudah dijual toko ini (kosong untuk tambah). */
  produkTersimpan: number[];
};

/**
 * Form admin untuk menambah toko, atau mengubah toko jika prop toko diisi.
 * Koordinat diketik sebagai satu isian hasil tempel Google Maps, lalu dipecah
 * server menjadi latitude dan longitude untuk menghitung jarak. Link Google
 * Maps dipakai tombol "Buka di Google Maps" di /toko-terdekat.
 */
export function FormToko({
  toko,
  produkAktif,
  produkTersimpan,
}: FormTokoProps) {
  const router = useRouter();
  const [hasil, aksi, sedangMenyimpan] = useActionState<
    HasilAksiToko | null,
    FormData
  >(toko ? ubahToko : tambahToko, null);
  const gagal = hasil?.ok === false ? hasil : null;

  // Saat gagal, tampilkan lagi yang diketik; selain itu nilai tersimpan (ubah)
  // atau kosong (tambah).
  const nilai = gagal?.nilai ?? {};
  const nilaiTeks = (nama: IsianTeksToko, bawaan: string) =>
    nilai[nama] ?? bawaan;

  // Isian terakhir dipakai lagi saat gagal; selain itu produk yang tersimpan.
  const terpilih = nilai.produkIds
    ? nilai.produkIds.map(Number)
    : produkTersimpan;
  const aktifBawaan = nilai.aktif ?? toko?.aktif ?? true;

  return (
    <form action={aksi} noValidate className="space-y-6">
      {toko && <input type="hidden" name="idToko" value={toko.idToko} />}

      <div className="flex items-center gap-4">
        <Button varian="garis" onClick={() => router.push("/admin/toko-mitra")}>
          ← Batal
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          {toko ? "Ubah Toko Mitra" : "Tambah Toko Mitra"}
        </h1>
      </div>

      {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}
      {hasil?.ok === true && <Alert varian="sukses">{hasil.pesan}</Alert>}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <InputToko
          nama="namaToko"
          label="Nama Toko"
          maxLength={200}
          error={gagal?.galat?.namaToko?.[0]}
          defaultValue={nilaiTeks("namaToko", toko?.namaToko ?? "")}
          placeholder="Contoh: Toko Tani Makmur"
        />

        <InputToko
          nama="kontak"
          label="Kontak (opsional)"
          required={false}
          maxLength={200}
          error={gagal?.galat?.kontak?.[0]}
          defaultValue={nilaiTeks("kontak", toko?.kontak ?? "")}
          placeholder="Contoh: 0812-3456-7890"
        />

        <InputToko
          nama="alamat"
          label="Alamat"
          maxLength={500}
          error={gagal?.galat?.alamat?.[0]}
          defaultValue={nilaiTeks("alamat", toko?.alamat ?? "")}
          placeholder="Contoh: Jl. Kaliurang Km 5, Sleman"
          className="md:col-span-2"
        />

        <InputToko
          nama="linkMaps"
          label="Link Google Maps"
          maxLength={2000}
          error={gagal?.galat?.linkMaps?.[0]}
          defaultValue={nilaiTeks("linkMaps", toko?.linkMaps ?? "")}
          placeholder="https://maps.app.goo.gl/…"
          petunjuk="Buka toko di Google Maps, tekan Bagikan, lalu Salin link. Dipakai tombol Buka di Google Maps di halaman publik."
          className="md:col-span-2"
        />

        <InputToko
          nama="koordinat"
          label="Koordinat (tempel dari Google Maps)"
          maxLength={40}
          error={gagal?.galat?.koordinat?.[0]}
          defaultValue={nilaiTeks(
            "koordinat",
            toko ? `${toko.latitude}, ${toko.longitude}` : "",
          )}
          placeholder="-7.7829, 110.3671"
          petunjuk="Klik kanan titik lokasi di Google Maps, lalu salin angka latitude, longitude."
        />

        <InputToko
          nama="jamBuka"
          label="Jam Buka (opsional)"
          required={false}
          maxLength={200}
          error={gagal?.galat?.jamBuka?.[0]}
          defaultValue={nilaiTeks("jamBuka", toko?.jamBuka ?? "")}
          placeholder="Contoh: Senin–Sabtu 08.00–17.00"
        />
      </div>

      <DaftarCentangProduk
        produkAktif={produkAktif}
        terpilih={terpilih}
        error={gagal?.galat?.produkIds?.[0]}
      />

      <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <input
          type="checkbox"
          name="aktif"
          defaultChecked={aktifBawaan}
          className="h-4 w-4 rounded border-gray-300 text-(--hx-accent) focus:ring-(--hx-accent)"
        />
        Toko aktif dan tampil di halaman publik
      </label>

      <div className="flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
        <Button type="submit" varian={toko ? "edit" : "utama"} disabled={sedangMenyimpan || hasil?.ok === true}>
          {sedangMenyimpan
            ? "Menyimpan…"
            : hasil?.ok === true
              ? "Tersimpan"
              : toko
                ? "Simpan Perubahan"
                : "Simpan Toko"}
        </Button>
      </div>
    </form>
  );
}
