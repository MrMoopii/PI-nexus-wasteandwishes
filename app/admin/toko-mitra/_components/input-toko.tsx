"use client";

import { Field } from "@/components/ui/field";
import type { IsianTeksToko } from "@/features/toko-mitra/validasi/admin";

const KELAS_ISIAN =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-(--hx-accent) focus:outline-none focus:ring-1 focus:ring-(--hx-accent) aria-invalid:border-red-500";

type InputTokoProps = {
  /** Nama isian form (sama dengan atribut name di input). */
  nama: IsianTeksToko;
  /** Label isian yang ditampilkan kepada user. */
  label: string;
  /** Error message dari server, jika ada. */
  error?: string;
  /** Value default untuk edit, atau string kosong untuk tambah. */
  defaultValue?: string;
  /** Apakah field wajib diisi. */
  required?: boolean;
  /** Maksimal panjang karakter. */
  maxLength?: number;
  /** Placeholder contoh isian. */
  placeholder?: string;
  /** Petunjuk singkat di bawah isian. */
  petunjuk?: string;
  /** Kelas CSS tambahan untuk wrapper. */
  className?: string;
};

/**
 * Input teks standar untuk form toko mitra admin.
 * Memakai Field UI untuk label, error, dan atribut aksesibilitas.
 */
export function InputToko({
  nama,
  label,
  error,
  defaultValue = "",
  required = true,
  maxLength,
  placeholder,
  petunjuk,
  className,
}: InputTokoProps) {
  return (
    <div className={`flex flex-col gap-1 ${className ?? ""}`.trim()}>
      <Field label={label} error={error}>
        <input
          type="text"
          name={nama}
          required={required}
          maxLength={maxLength}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className={KELAS_ISIAN}
        />
      </Field>
      {petunjuk && <p className="text-xs text-gray-500">{petunjuk}</p>}
    </div>
  );
}
