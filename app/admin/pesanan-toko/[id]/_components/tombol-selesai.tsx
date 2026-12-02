"use client";

import { useActionState, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import {
  tandaiPesananSelesai,
  type HasilTandaiSelesai,
} from "@/features/toko/actions/admin-pesanan";

/**
 * Tombol "Tandai selesai" untuk pesanan toko berstatus dibayar (kode tugas 3.9).
 * Admin mengonfirmasi lewat DialogKonfirmasi karena status selesai tidak bisa dikembalikan.
 * Setelah dikonfirmasi, form dikirim dengan requestSubmit() supaya aksi tetap berjalan
 * lewat <form action> (CONTRIBUTING 9.4). Pesan gagal dari server tampil di atas tombol.
 */
export function TombolSelesai({ idTransaksi }: { idTransaksi: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [tanyaKonfirmasi, setTanyaKonfirmasi] = useState(false);
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilTandaiSelesai | null,
    FormData
  >(tandaiPesananSelesai, null);

  // Admin menekan "Ya" di dialog: tutup dialog, lalu kirim form.
  function konfirmasi() {
    setTanyaKonfirmasi(false);
    formRef.current?.requestSubmit();
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="text-base font-semibold text-gray-900">Proses pesanan</h2>
      <p className="mt-1 text-sm text-gray-500">
        Tandai selesai setelah pesanan dikirim atau diserahkan ke pelanggan.
      </p>

      <form ref={formRef} action={aksi} className="mt-4 space-y-3">
        <input type="hidden" name="idTransaksi" value={idTransaksi} />
        {hasil?.ok === true && <Alert varian="sukses">{hasil.pesan}</Alert>}
        {hasil?.ok === false && <Alert varian="gagal">{hasil.pesan}</Alert>}
        <Button
          disabled={sedangMengirim}
          onClick={() => setTanyaKonfirmasi(true)}
        >
          {sedangMengirim ? "Menyimpan…" : "Tandai selesai"}
        </Button>
      </form>

      {tanyaKonfirmasi && (
        <DialogKonfirmasi
          judul="Tandai Pesanan Selesai"
          peringatan="Status tidak bisa dikembalikan ke Dibayar."
          labelKonfirmasi="Ya, tandai selesai"
          varian="utama"
          onKonfirmasi={konfirmasi}
          onBatal={() => setTanyaKonfirmasi(false)}
        >
          Tandai pesanan{" "}
          <span className="font-semibold text-slate-800">#{idTransaksi}</span>{" "}
          sebagai selesai?
        </DialogKonfirmasi>
      )}
    </div>
  );
}
