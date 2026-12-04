"use client";

import { useActionState, useId } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  tambahHariLibur,
  ubahHariLibur,
  type HasilAksiHariLibur,
} from "@/features/kunjungan/actions/hari-libur";
import {
  ATURAN_HARI_LIBUR,
  LABEL_ATURAN_HARI_LIBUR,
  type AturanHariLibur,
  type HariLiburTampilan,
} from "@/features/kunjungan/types";

// Pilihan awal form tambah; sama dengan default kolom hari_libur.aturan.
const ATURAN_BAWAAN: AturanHariLibur = "geser";

type FormHariLiburProps = {
  /** Batas bawah pilihan tanggal ("YYYY-MM-DD", WIB). Server tetap mengecek ulang. */
  hariIni: string;
  /** Hari libur yang diubah; kosong berarti form tambah. */
  hariLibur?: HariLiburTampilan;
};

/**
 * Form admin untuk menambah hari libur, atau mengubah `hariLibur` jika diisi.
 * Pesan per isian dari server tampil di bawah isiannya; teks yang diketik
 * dikembalikan saat gagal. Isian pakai Input dan Select dari components/ui
 * dengan KELAS_ISIAN bersama (border >= 3:1, fokus terlihat, state salah
 * dan disabled berbeda).
 */
export function FormHariLibur({ hariIni, hariLibur }: FormHariLiburProps) {
  const [hasil, aksi, sedangMenyimpan] = useActionState<
    HasilAksiHariLibur | null,
    FormData
  >(hariLibur ? ubahHariLibur : tambahHariLibur, null);
  const idGalatAturan = useId();
  const gagal = hasil?.ok === false ? hasil : null;

  // Saat gagal, tampilkan lagi yang diketik; selain itu nilai tersimpan (ubah) atau kosong (tambah).
  const nilai = gagal?.nilai ?? {
    tanggal: hariLibur?.tanggal,
    keterangan: hariLibur?.keterangan,
    aturan: hariLibur?.aturan,
  };
  const aturanTerpilih = nilai.aturan ?? ATURAN_BAWAAN;
  const galatAturan = gagal?.galat?.aturan?.[0];

  return (
    <form action={aksi} noValidate className="space-y-4">
      {hariLibur && (
        <input type="hidden" name="idHariLibur" value={hariLibur.idHariLibur} />
      )}
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <Field label="Tanggal" error={gagal?.galat?.tanggal?.[0]}>
          <Input
            type="date"
            name="tanggal"
            min={hariIni}
            required
            defaultValue={nilai.tanggal}
          />
        </Field>
        <Field label="Keterangan" error={gagal?.galat?.keterangan?.[0]}>
          <Input
            type="text"
            name="keterangan"
            maxLength={200}
            required
            placeholder="Contoh: Hari Raya Natal"
            defaultValue={nilai.keterangan}
          />
        </Field>
      </div>

      <Field label="Aturan" error={galatAturan}>
        <Select name="aturan" required defaultValue={aturanTerpilih}>
          {ATURAN_HARI_LIBUR.map((aturan) => (
            <option key={aturan} value={aturan}>
              {LABEL_ATURAN_HARI_LIBUR[aturan]}
            </option>
          ))}
        </Select>
      </Field>

      {hasil?.ok === true && <Alert varian="sukses">{hasil.pesan}</Alert>}
      {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}
      <Button
        type="submit"
        disabled={sedangMenyimpan}
        varian={hariLibur ? "edit" : "utama"}
      >
        {sedangMenyimpan
          ? "Menyimpan…"
          : hariLibur
            ? "Simpan perubahan"
            : "Tambah hari libur"}
      </Button>
    </form>
  );
}
