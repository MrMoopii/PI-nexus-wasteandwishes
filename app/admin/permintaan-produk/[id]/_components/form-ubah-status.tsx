"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
  ubahStatusPermintaan,
  type HasilUbahStatus,
} from "@/features/toko/actions/admin-permintaan";
import { statusTujuanDari } from "@/features/toko/aturan";
import { LABEL_PERMINTAAN } from "@/features/toko/aturan";
import type { BarisPermintaanAdmin } from "@/features/toko/queries/permintaan";

type FormUbahStatusProps = {
  baris: BarisPermintaanAdmin;
};

/**
 * Form admin untuk mengubah status permintaan (kode tugas 3.7).
 * Pilihan status hanya yang diizinkan dari status saat ini (aturan.ts).
 * Catatan admin opsional; berhasil = toast di form, gagal = pesan di form
 * dan teks yang sudah diketik tetap ada.
 */
export function FormUbahStatus({ baris }: FormUbahStatusProps) {
  const pilihan = statusTujuanDari(baris.status);
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilUbahStatus | null,
    FormData
  >(ubahStatusPermintaan, null);
  const gagal = hasil?.ok === false ? hasil : null;
  // Saat gagal, teks yang sudah diketik dikembalikan dari `gagal.nilai`;
  // kalau belum ada kegagalan, isian awal = catatan admin yang sekarang.
  const catatanAwal = gagal?.nilai?.catatanAdmin ?? baris.catatanAdmin ?? "";

  // Tidak ada transisi yang diizinkan dari status ini.
  if (pilihan.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-base font-semibold text-gray-900">Ubah status</h2>
        <p className="mt-1 text-sm text-gray-500">
          Permintaan berstatus {LABEL_PERMINTAAN[baris.status]} tidak bisa
          diubah lagi.
        </p>
      </div>
    );
  }

  const KELAS_ISIAN =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-(--hx-accent) focus:outline-none focus:ring-1 focus:ring-(--hx-accent) aria-invalid:border-red-500";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="text-base font-semibold text-gray-900">Ubah status</h2>
      <p className="mt-1 text-sm text-gray-500">
        Status saat ini: {LABEL_PERMINTAAN[baris.status]}
      </p>

      <form
        action={aksi}
        noValidate
        className="mt-4 space-y-4 rounded-lg border border-gray-100 bg-gray-50 p-4"
      >
        <input type="hidden" name="idPermintaan" value={baris.idPermintaan} />
        <input type="hidden" name="statusAsal" value={baris.status} />

        {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}

        <div className="flex items-center gap-4">
          <Field
            label="Status baru"
            error={gagal?.galat?.status?.[0]}
            className="w-48"
          >
            <select name="status" className={KELAS_ISIAN}>
              {pilihan.map((s) => (
                <option key={s} value={s}>
                  {LABEL_PERMINTAAN[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field
          label="Catatan admin (opsional)"
          error={gagal?.galat?.catatanAdmin?.[0]}
        >
          <textarea
            name="catatanAdmin"
            rows={3}
            maxLength={1000}
            defaultValue={catatanAwal}
            placeholder="Tulis catatan untuk pelanggan atau tim."
            className={KELAS_ISIAN}
          />
        </Field>

        <Button type="submit" disabled={sedangMengirim}>
          {sedangMengirim ? "Mengirim…" : "Simpan"}
        </Button>
      </form>
    </div>
  );
}
