"use client";

import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";

type StatusSelectProps = {
  /** Error message dari server, jika ada. */
  error?: string;
  /** Default value untuk select. */
  defaultValue: string;
  /** Kelas CSS tambahan untuk pembungkus isian (misalnya membatasi lebar). */
  className?: string;
};

/**
 * Select status event untuk form admin. Status di database hanya diubah admin
 * lewat form (draft, aktif, atau arsip). Memakai Field dan Select dari
 * components/ui supaya label, error, dan atribut aksesibilitas terpasang.
 */
export function StatusSelect({ error, defaultValue, className }: StatusSelectProps) {
  return (
    <Field label="Status Event" error={error} className={className}>
      <Select name="statusEvent" defaultValue={defaultValue}>
        <option value="draft">Simpan sebagai Draft</option>
        <option value="aktif">Langsung Tayangkan (Aktif)</option>
        <option value="lalu">Arsip / Berakhir</option>
      </Select>
    </Field>
  );
}
