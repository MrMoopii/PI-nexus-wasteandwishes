"use client";

import { useActionState, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { HasilAksiAdmin } from "@/features/langganan/actions/admin";
import { tolakPengajuan } from "@/features/langganan/actions/admin-status";

/**
 * Form admin untuk menolak pengajuan sebelum siap_bayar, dengan konfirmasi.
 * Alasan wajib dan tampil ke pelanggan; teks yang diketik dikembalikan saat gagal.
 * Konfirmasi memakai DialogKonfirmasi karena penolakan tidak bisa dibatalkan.
 */
export function FormTolak({ idPengajuan }: { idPengajuan: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [tanyaKonfirmasi, setTanyaKonfirmasi] = useState(false);
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilAksiAdmin | null,
    FormData
  >(tolakPengajuan, null);
  const gagal = hasil?.ok === false ? hasil : null;

  // Admin menekan tombol Tolak: buka dialog dulu, bukan langsung mengirim form.
  function mintaKonfirmasi() {
    setTanyaKonfirmasi(true);
  }

  // Admin menekan "Ya" di dialog: tutup dialog, lalu kirim form.
  function konfirmasi() {
    setTanyaKonfirmasi(false);
    formRef.current?.requestSubmit();
  }

  return (
    <>
      <form
        ref={formRef}
        action={aksi}
        noValidate
        className="space-y-3 border-t border-gray-100 pt-6"
      >
        <input type="hidden" name="idPengajuan" value={idPengajuan} />
        <Field label="Alasan penolakan (tampil ke pelanggan)">
          <Textarea
            name="alasan"
            rows={3}
            maxLength={1000}
            required
            defaultValue={gagal?.teks}
          />
        </Field>
        {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}
        <Button
          type="button"
          varian="bahaya"
          disabled={sedangMengirim}
          onClick={mintaKonfirmasi}
        >
          {sedangMengirim ? "Menolak…" : "Tolak pengajuan"}
        </Button>
      </form>

      {tanyaKonfirmasi && (
        <DialogKonfirmasi
          judul="Tolak pengajuan"
          peringatan="Pelanggan akan melihat alasan penolakan dan bisa mengajukan ulang."
          labelKonfirmasi="Tolak pengajuan"
          onKonfirmasi={konfirmasi}
          onBatal={() => setTanyaKonfirmasi(false)}
        >
          <p>Yakin ingin menolak pengajuan ini?</p>
        </DialogKonfirmasi>
      )}
    </>
  );
}
