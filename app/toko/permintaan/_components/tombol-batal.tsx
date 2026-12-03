"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  batalkanPermintaan,
  type HasilBatal,
} from "@/features/toko/actions/permintaan";
import type { BarisPermintaanPelanggan } from "@/features/toko/queries/permintaan";

type TombolBatalProps = {
  baris: BarisPermintaanPelanggan;
};

/**
 * Tombol batalkan permintaan pelanggan (kode tugas 3.7), hanya dipasang
 * saat status masih `baru`. Action dipasang langsung di `<form action>`,
 * hasil tampil di bawah tombol.
 */
export function TombolBatal({ baris }: TombolBatalProps) {
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilBatal | null,
    FormData
  >(batalkanPermintaan, null);

  return (
    <form action={aksi} className="space-y-3">
      <input type="hidden" name="idPermintaan" value={baris.idPermintaan} />
      <Button type="submit" varian="garis" disabled={sedangMengirim}>
        {sedangMengirim ? "Membatalkan…" : "Batalkan permintaan"}
      </Button>
      {hasil?.ok === true && <Alert varian="sukses">{hasil.pesan}</Alert>}
      {hasil?.ok === false && <Alert varian="gagal">{hasil.pesan}</Alert>}
    </form>
  );
}
