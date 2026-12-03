import type { SelectHTMLAttributes } from "react";
import { KELAS_ISIAN } from "./input";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  className?: string;
};

/**
 * Isian pilihan standar untuk form. Memakai KELAS_ISIAN yang sama dengan Input dan Textarea.
 * Tanpa "use client" (React 19 meneruskan ref sebagai props).
 * Selalu dipasang ke komponen Field untuk label, error, dan accessibility.
 */
export function Select({ className = "", ...props }: SelectProps) {
  return <select className={`${KELAS_ISIAN} ${className}`.trim()} {...props} />;
}
