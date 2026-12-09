"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ubahStatusPermintaan,
  type HasilUbahStatus,
} from "@/features/toko/actions/admin-permintaan";
import { statusTujuanDari } from "@/features/toko/aturan";
import { LABEL_STATUS_PERMINTAAN } from "@/features/toko/types";
import type { BarisPermintaanAdmin } from "@/features/toko/queries/permintaan";

type FormUbahStatusProps = {
  baris: BarisPermintaanAdmin;
};

/**
 * Form admin untuk mengubah status permintaan (kode tugas 3.7).
 * Pilihan status hanya yang diizinkan dari status saat ini (aturan.ts).
 * Catatan admin opsional. Berhasil: pesan sukses di panel, juga setelah status
 * menjadi selesai atau dibatalkan dan form diganti teks (3.17). Gagal: pesan
 * di form dan teks yang sudah diketik tetap ada.
 */
export function FormUbahStatus({ baris }: FormUbahStatusProps) {
  const pilihan = statusTujuanDari(baris.status);
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilUbahStatus | null,
    FormData
  >(ubahStatusPermintaan, null);
  const sukses = hasil?.ok === true ? hasil : null;
  const gagal = hasil?.ok === false ? hasil : null;
  // Saat gagal, teks yang sudah diketik dikembalikan dari `gagal.nilai`;
  // kalau belum ada kegagalan, isian awal = catatan admin yang sekarang.
  const catatanAwal = gagal?.nilai?.catatanAdmin ?? baris.catatanAdmin ?? "";
  // Tidak ada transisi yang diizinkan dari status ini (selesai, dibatalkan).
  const terkunci = pilihan.length === 0;
  const labelStatus = LABEL_STATUS_PERMINTAAN[baris.status];

  return (
    <div
      className={`rounded-xl border border-gray-200 p-5 ${terkunci ? "bg-gray-50" : "bg-white"}`}
    >
      <h2 className="text-base font-semibold text-gray-900">Ubah status</h2>
      <p className="mt-1 text-sm text-gray-500">
        {terkunci
          ? `Permintaan berstatus ${labelStatus} tidak bisa diubah lagi.`
          : `Status saat ini: ${labelStatus}`}
      </p>

      {/* Di luar cabang `terkunci`: setelah status menjadi selesai atau
          dibatalkan, form hilang tetapi pesan suksesnya tetap tampil (3.17). */}
      {sukses && (
        <Alert varian="sukses" className="mt-4">
          {sukses.pesan}
        </Alert>
      )}

      {!terkunci && (
        <form
          action={aksi}
          noValidate
          className="mt-4 space-y-4 rounded-lg border border-gray-100 bg-gray-50 p-4"
        >
          <input type="hidden" name="idPermintaan" value={baris.idPermintaan} />
          <input type="hidden" name="statusAsal" value={baris.status} />

          {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}

          <Field
            label="Status baru"
            error={gagal?.galat?.status?.[0]}
            className="w-48"
          >
            <Select name="status">
              {pilihan.map((s) => (
                <option key={s} value={s}>
                  {LABEL_STATUS_PERMINTAAN[s]}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Catatan admin (opsional)"
            error={gagal?.galat?.catatanAdmin?.[0]}
          >
            <Textarea
              name="catatanAdmin"
              rows={3}
              maxLength={1000}
              defaultValue={catatanAwal}
              placeholder="Tulis catatan untuk pelanggan atau tim."
            />
          </Field>

          <Button type="submit" varian="edit" disabled={sedangMengirim}>
            {sedangMengirim ? "Mengirim…" : "Simpan"}
          </Button>
        </form>
      )}
    </div>
  );
}
