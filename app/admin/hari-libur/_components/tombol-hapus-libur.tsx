"use client";

import { useActionState, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import {
  hapusHariLibur,
  type HasilAksiHariLibur,
} from "@/features/kunjungan/actions/hari-libur";

type TombolHapusLiburProps = {
  idHariLibur: number;
  /** Tanggal yang sudah diformat, untuk pertanyaan konfirmasi. */
  tanggal: string;
};

/**
 * Tombol admin untuk menghapus satu hari libur, dengan konfirmasi dulu.
 * Konfirmasi memakai DialogKonfirmasi karena penghapusan tidak bisa dibatalkan.
 * Pesan gagal (misalnya sudah dihapus di tab lain) tampil di bawah tombol.
 */
export function TombolHapusLibur({ idHariLibur, tanggal }: TombolHapusLiburProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [tanyaKonfirmasi, setTanyaKonfirmasi] = useState(false);
  const [hasil, aksi, sedangMenghapus] = useActionState<
    HasilAksiHariLibur | null,
    FormData
  >(hapusHariLibur, null);

  // Admin menekan "Ya" di dialog: tutup dialog, lalu kirim form.
  function konfirmasi() {
    setTanyaKonfirmasi(false);
    formRef.current?.requestSubmit();
  }

  return (
    <>
      <form ref={formRef} action={aksi} className="space-y-2">
        <input type="hidden" name="idHariLibur" value={idHariLibur} />
        <Button
          type="button"
          varian="bahaya"
          disabled={sedangMenghapus}
          onClick={() => setTanyaKonfirmasi(true)}
        >
          {sedangMenghapus ? "Menghapus…" : "Hapus"}
        </Button>
        {hasil?.ok === false && <Alert varian="gagal">{hasil.pesan}</Alert>}
      </form>

      {tanyaKonfirmasi && (
        <DialogKonfirmasi
          judul="Hapus hari libur"
          peringatan="Kunjungan yang sudah dibuat tidak ikut berubah."
          labelKonfirmasi="Hapus"
          onKonfirmasi={konfirmasi}
          onBatal={() => setTanyaKonfirmasi(false)}
        >
          <p>
            Hapus hari libur <strong>{tanggal}</strong>?
          </p>
        </DialogKonfirmasi>
      )}
    </>
  );
}
