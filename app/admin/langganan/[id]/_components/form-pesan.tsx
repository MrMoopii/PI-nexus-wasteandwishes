"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  kirimPesan,
  type HasilAksiAdmin,
} from "@/features/langganan/actions/admin";

/**
 * Form admin untuk mengirim pesan tanpa harga ke pelanggan.
 * Status pengajuan tidak berubah; teks yang diketik dikembalikan saat gagal.
 */
export function FormPesan({ idPengajuan }: { idPengajuan: number }) {
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilAksiAdmin | null,
    FormData
  >(kirimPesan, null);
  const gagal = hasil?.ok === false ? hasil : null;

  return (
    <form action={aksi} noValidate className="space-y-3">
      <input type="hidden" name="idPengajuan" value={idPengajuan} />
      <Field label="Kirim pesan ke pelanggan">
        <Textarea
          name="pesan"
          rows={3}
          maxLength={1000}
          required
          defaultValue={gagal?.teks}
        />
      </Field>
      {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}
      {hasil?.ok && <Alert varian="sukses">Pesan terkirim.</Alert>}
      <Button type="submit" varian="utama" disabled={sedangMengirim}>
        {sedangMengirim ? "Mengirim…" : "Kirim pesan"}
      </Button>
    </form>
  );
}
