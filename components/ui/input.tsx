import type { InputHTMLAttributes } from "react";

/**
 * Kelas isian tunggal yang dipakai Input, Select, dan Textarea.
 * Garis tepi border-gray-500 (4,8:1 di latar putih, >= 3:1 WCAG SC 1.4.11).
 * Fokus: garis berganti warna aksen dengan ring terlihat.
 * Isian salah: garis merah dari aria-invalid (dikaitkan pesan error di Field).
 * Disabled dan readOnly: latar abu-abu muda.
 */
export const KELAS_ISIAN =
  "w-full rounded-lg border border-gray-500 bg-white px-3 py-2 text-sm text-gray-900 focus:border-(--hx-accent) focus:outline-none focus:ring-2 focus:ring-(--hx-accent) aria-invalid:border-red-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-300 disabled:cursor-not-allowed disabled:opacity-100 read-only:bg-gray-50 read-only:text-gray-700";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  className?: string;
};

/**
 * Isian teks standar untuk form. Tanpa "use client" (React 19 meneruskan ref sebagai props).
 * Selalu dipasang ke komponen Field untuk label, error, dan accessibility.
 * Gagal render jika className salah menimpa KELAS_ISIAN dengan border gray-200/300 (kontras < 3:1).
 */
export function Input({ className = "", ...props }: InputProps) {
  return <input className={`${KELAS_ISIAN} ${className}`.trim()} {...props} />;
}
