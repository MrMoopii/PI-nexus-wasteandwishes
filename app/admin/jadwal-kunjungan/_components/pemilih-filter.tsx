"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ModeFilterJadwal } from "@/features/kunjungan/validasi/jadwal-admin";

type PemilihFilterProps = {
  /** Nama instansi yang punya kunjungan, untuk dropdown. */
  daftarInstansi: string[];
  /** Mode filter yang sedang dipakai. */
  mode: ModeFilterJadwal;
  /** Tanggal yang sedang ditampilkan (mode tanggal). */
  tanggal: string;
  /** Instansi yang sedang ditampilkan (mode instansi). */
  instansi: string;
  /** Pesan error filter, jika ada. */
  error?: string;
};

/**
 * Filter halaman jadwal kunjungan. Hanya satu filter yang bisa dipakai: memilih
 * "Tanggal" menonaktifkan pilihan instansi, dan sebaliknya, sehingga isian yang
 * tidak dipakai tidak ikut terkirim. Form GET biasa tanpa JavaScript tambahan,
 * jadi hasilnya menjadi parameter URL yang bisa dibagikan.
 */
export function PemilihFilter({
  daftarInstansi,
  mode,
  tanggal,
  instansi,
  error,
}: PemilihFilterProps) {
  const [pilihan, setPilihan] = useState<ModeFilterJadwal>(mode);
  const [instansiTerpilih, setInstansiTerpilih] = useState(instansi);

  // Tombol ditahan selama mode instansi belum memilih nama, supaya form tidak
  // mengirim filter yang tidak lengkap (server tetap menolak URL yang dipalsukan).
  const belumLengkap = pilihan === "instansi" && instansiTerpilih === "";

  return (
    <form
      method="get"
      action="/admin/jadwal-kunjungan"
      className="space-y-4 rounded-xl border border-gray-200 bg-white p-4"
    >
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-waste">
          Tampilkan berdasarkan
        </legend>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="radio"
              name="mode"
              value="tanggal"
              checked={pilihan === "tanggal"}
              onChange={() => setPilihan("tanggal")}
              className="h-4 w-4 text-(--hx-accent) focus:ring-(--hx-accent)"
            />
            Tanggal
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="radio"
              name="mode"
              value="instansi"
              checked={pilihan === "instansi"}
              onChange={() => setPilihan("instansi")}
              className="h-4 w-4 text-(--hx-accent) focus:ring-(--hx-accent)"
            />
            Nama instansi
          </label>
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tanggal">
          <Input
            type="date"
            name="tanggal"
            defaultValue={tanggal}
            disabled={pilihan !== "tanggal"}
          />
        </Field>
        <Field label="Nama instansi">
          <Select
            name="instansi"
            value={instansiTerpilih}
            onChange={(event) => setInstansiTerpilih(event.target.value)}
            disabled={pilihan !== "instansi"}
          >
            <option value="">Pilih instansi</option>
            {daftarInstansi.map((nama) => (
              <option key={nama} value={nama}>
                {nama}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <Button type="submit" disabled={belumLengkap}>
        Tampilkan
      </Button>
    </form>
  );
}
