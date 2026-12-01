"use client";

import { useActionState, type FormEvent } from "react";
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
 * saat status masih `baru`. Dipanggil via useActionState ke
 * batalkanPermintaan; hasilnya tampil di bawah tombol.
 */
export function TombolBatal({ baris }: TombolBatalProps) {
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilBatal | null,
    FormData
  >(batalkanPermintaan, null);

  const kirim = (e: FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const formData = new FormData();
    formData.set("idPermintaan", String(baris.idPermintaan));
    void aksi(formData);
  };

  return (
    <div className="space-y-3">
      <Button varian="garis" onClick={kirim} disabled={sedangMengirim}>
        {sedangMengirim ? "Membatalkan…" : "Batalkan permintaan"}
      </Button>
      {hasil?.ok === true && <Alert varian="sukses">{hasil.pesan}</Alert>}
      {hasil?.ok === false && <Alert varian="gagal">{hasil.pesan}</Alert>}
    </div>
  );
}
