"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { IsianTeksToko } from "@/features/toko-mitra/validasi/admin";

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
 * Memakai Field dan Input dari components/ui untuk label, error, dan
 * atribut aksesibilitas.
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
        <Input
          type="text"
          name={nama}
          required={required}
          maxLength={maxLength}
          defaultValue={defaultValue}
          placeholder={placeholder}
        />
      </Field>
      {petunjuk && <p className="text-xs text-gray-500">{petunjuk}</p>}
    </div>
  );
}
