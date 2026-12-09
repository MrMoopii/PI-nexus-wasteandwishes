"use client";

import { useActionState, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import type { HasilAksiAdmin } from "@/features/langganan/actions/admin";

type TombolStatusProps = {
  /** Server Action perubahan status dari actions/admin-status.ts. */
  aksi: (
    sebelumnya: HasilAksiAdmin | null,
    formData: FormData,
  ) => Promise<HasilAksiAdmin>;
  idPengajuan: number;
  /** ID tawaran yang tampil di layar, khusus untuk terimaTawaran(). */
  idPesan?: number;
  label: string;
  /** Pertanyaan konfirmasi sebelum aksi dijalankan. */
  konfirmasi: string;
};

/**
 * Tombol satu aksi perubahan status oleh admin, dengan konfirmasi lewat
 * DialogKonfirmasi. Boleh tidaknya aksi tetap dicek ulang di Server Action;
 * pesan gagal tampil di bawah tombol.
 */
export function TombolStatus({
  aksi,
  idPengajuan,
  idPesan,
  label,
  konfirmasi,
}: TombolStatusProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [tanyaKonfirmasi, setTanyaKonfirmasi] = useState(false);
  const [hasil, jalankan, sedangMemproses] = useActionState<
    HasilAksiAdmin | null,
    FormData
  >(aksi, null);

  // Admin menekan "Ya" di dialog: tutup dialog, lalu kirim form lewat requestSubmit
  // supaya aksi tetap dijalankan oleh <form action> (CONTRIBUTING 9.4).
  function jalankanKonfirmasi() {
    setTanyaKonfirmasi(false);
    formRef.current?.requestSubmit();
  }

  return (
    <>
      <form ref={formRef} action={jalankan} className="space-y-2">
        <input type="hidden" name="idPengajuan" value={idPengajuan} />
        {idPesan !== undefined && (
          <input type="hidden" name="idPesan" value={idPesan} />
        )}
        <Button
          type="button"
          disabled={sedangMemproses}
          onClick={() => setTanyaKonfirmasi(true)}
        >
          {sedangMemproses ? "Memproses…" : label}
        </Button>
        {hasil?.ok === false && <Alert varian="gagal">{hasil.pesan}</Alert>}
      </form>

      {tanyaKonfirmasi && (
        <DialogKonfirmasi
          judul={label}
          labelKonfirmasi="Ya, lanjutkan"
          onKonfirmasi={jalankanKonfirmasi}
          onBatal={() => setTanyaKonfirmasi(false)}
        >
          <p>{konfirmasi}</p>
        </DialogKonfirmasi>
      )}
    </>
  );
}
