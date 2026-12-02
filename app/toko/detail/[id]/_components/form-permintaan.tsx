"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
  ajukanPermintaan,
  type HasilPermintaan,
} from "@/features/toko/actions/permintaan";
import type { NilaiIsianPermintaan } from "@/features/toko/validasi/permintaan";
import { tambahCallbackUrl } from "@/lib/callback-url";

type FormPermintaanProps = {
  idProduk: number;
  isianAwal: NilaiIsianPermintaan;
  /** Dari sesi di page.tsx. Hanya mengatur tampilan; ajukanPermintaan() tetap mengecek sesi. */
  sudahLogin: boolean;
};

const KELAS_ISIAN =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-waste focus:outline-none focus:ring-1 focus:ring-waste aria-invalid:border-red-500";

/**
 * Panel permintaan untuk produk by request di detail produk (3.6, 3.12). Belum login atau
 * sesi idle: tombol masuk yang kembali ke produk ini. Sudah login: form yang terisi awal
 * dari profil, lalu diganti panel sukses setelah terkirim.
 */
export function FormPermintaan({
  idProduk,
  isianAwal,
  sudahLogin,
}: FormPermintaanProps) {
  // Dinaikkan "Ajukan permintaan lain". Form dipasang ulang lewat key, jadi hasil kirim
  // sebelumnya hilang dan isian kembali dari profil.
  const [putaran, setPutaran] = useState(0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-slate-900">
        Ajukan permintaan
      </h2>
      {sudahLogin ? (
        <IsiPermintaan
          key={putaran}
          idProduk={idProduk}
          isianAwal={isianAwal}
          onAjukanLagi={() => setPutaran((nilai) => nilai + 1)}
        />
      ) : (
        <AjakanMasuk idProduk={idProduk} />
      )}
    </div>
  );
}

/** Pengunjung belum login: tombol ke halaman login yang kembali ke produk ini. */
function AjakanMasuk({ idProduk }: { idProduk: number }) {
  return (
    <>
      <p className="mt-1 text-sm text-slate-600">
        Masuk dulu untuk mengajukan permintaan. Setelah masuk, Anda kembali ke
        halaman ini dengan nama, telepon, dan alamat terisi dari profil.
      </p>
      <Link
        href={tambahCallbackUrl("/auth/login", `/toko/detail/${idProduk}`)}
        className="mt-5 block w-full rounded-lg bg-waste px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-waste-dark"
      >
        Masuk untuk mengajukan permintaan
      </Link>
    </>
  );
}

/**
 * Form permintaan. Gagal: teks yang diketik kembali ke isian. Berhasil: form diganti
 * pesan sukses, sehingga tombol kirim tidak bisa ditekan lagi dengan isian yang sama.
 */
function IsiPermintaan({
  idProduk,
  isianAwal,
  onAjukanLagi,
}: {
  idProduk: number;
  isianAwal: NilaiIsianPermintaan;
  onAjukanLagi: () => void;
}) {
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilPermintaan | null,
    FormData
  >(ajukanPermintaan, null);

  if (hasil?.ok === true) {
    return (
      <div className="mt-5 space-y-4">
        <Alert varian="sukses">
          Permintaan terkirim. Tim kami akan menghubungi Anda untuk
          menindaklanjutinya.
        </Alert>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/toko/permintaan"
            className="rounded-lg bg-waste px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-waste-dark"
          >
            Lihat Permintaan Saya
          </Link>
          <Button varian="garis" onClick={onAjukanLagi}>
            Ajukan permintaan lain
          </Button>
        </div>
      </div>
    );
  }

  const gagal = hasil?.ok === false ? hasil : null;
  const nilai = gagal?.nilai ?? isianAwal;
  const galat = gagal?.galat ?? {};

  return (
    <>
      <p className="mt-1 text-sm text-slate-600">
        Produk ini tidak dibeli lewat keranjang. Isi detail permintaan di bawah.
        Harga, ongkos kirim, dan pembayaran diurus tim WW lewat telepon ke PIC.
      </p>

      <form action={aksi} noValidate className="mt-5 space-y-5">
        <input type="hidden" name="idProduk" value={idProduk} />

        {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}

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
    </>
  );
}
