"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
  ajukanPermintaan,
  type HasilPermintaan,
} from "@/features/toko/actions/permintaan";
import type { NilaiIsianPermintaan } from "@/features/toko/validasi/permintaan";

type FormPermintaanProps = {
  idProduk: number;
  isianAwal: NilaiIsianPermintaan;
};

/**
 * Form permintaan untuk produk by request di detail produk.
 * Nama, telepon, dan alamat terisi awal dari profil jika ada.
 */
export function FormPermintaan({ idProduk, isianAwal }: FormPermintaanProps) {
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilPermintaan | null,
    FormData
  >(ajukanPermintaan, null);

  const gagal = hasil?.ok === false ? hasil : null;
  const nilai = gagal?.nilai ?? isianAwal;
  const galat = gagal?.galat ?? {};

  const KELAS_ISIAN =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-waste focus:outline-none focus:ring-1 focus:ring-waste aria-invalid:border-red-500";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-slate-900">
        Ajukan permintaan
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Isi detail permintaan. Tim kami akan menghubungi Anda untuk
        menindaklanjutinya.
      </p>

      <form action={aksi} noValidate className="mt-5 space-y-5">
        <input type="hidden" name="idProduk" value={idProduk} />

        {hasil?.ok === true && (
          <Alert varian="sukses">Permintaan terkirim dengan berhasil.</Alert>
        )}
        {gagal && (
          <Alert varian="gagal">{gagal.pesan}</Alert>
        )}

        <Field label="Jumlah (kg)" error={galat.jumlahKg?.[0]}>
          <input
            name="jumlahKg"
            type="number"
            inputMode="decimal"
            min={0.01}
            step={0.01}
            defaultValue={nilai.jumlahKg}
            required
            className={KELAS_ISIAN}
          />
        </Field>

        <Field label="Nama PIC" error={galat.namaPic?.[0]}>
          <input
            name="namaPic"
            defaultValue={nilai.namaPic}
            maxLength={100}
            required
            className={KELAS_ISIAN}
          />
        </Field>

        <Field label="Telepon PIC" error={galat.telpPic?.[0]}>
          <input
            name="telpPic"
            type="tel"
            inputMode="tel"
            defaultValue={nilai.telpPic}
            required
            className={KELAS_ISIAN}
          />
        </Field>

        <Field label="Alamat pengiriman" error={galat.alamatPengiriman?.[0]}>
          <textarea
            name="alamatPengiriman"
            defaultValue={nilai.alamatPengiriman}
            rows={3}
            maxLength={200}
            required
            className={KELAS_ISIAN}
          />
        </Field>

        <Field label="Catatan (opsional)" error={galat.catatan?.[0]}>
          <textarea
            name="catatan"
            defaultValue={nilai.catatan}
            rows={3}
            maxLength={500}
            placeholder="Contoh: datang setelah jam 2 siang"
            className={KELAS_ISIAN}
          />
        </Field>

        <Button type="submit" disabled={sedangMengirim} className="w-full">
          {sedangMengirim ? "Mengirim..." : "Ajukan permintaan"}
        </Button>
      </form>
    </div>
  );
}
