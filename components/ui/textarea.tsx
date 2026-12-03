import type { TextareaHTMLAttributes } from "react";
import { KELAS_ISIAN } from "./input";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  className?: string;
};

/**
 * Isian teks panjang standar untuk form. Memakai KELAS_ISIAN yang sama dengan
 * Input dan Select. Tanpa "use client" dan forwardRef (React 19 meneruskan ref
 * sebagai props). Selalu dipasang ke komponen Field untuk label, error, dan accessibility.
 */
export function Textarea({ className = "", ...props }: TextareaProps) {
  return <textarea className={`${KELAS_ISIAN} ${className}`.trim()} {...props} />;
}
