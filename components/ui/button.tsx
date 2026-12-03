import type { ButtonHTMLAttributes } from "react";

type VarianButton = "utama" | "garis" | "edit" | "bahaya";

const KELAS_VARIAN: Record<VarianButton, string> = {
  utama: "bg-action text-white hover:bg-action-dark",
  garis: "border border-waste text-waste hover:bg-waste/10",
  edit: "bg-yellow-400 text-gray-900 hover:bg-yellow-300",
  bahaya: "bg-red-600 text-white hover:bg-red-700",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Gaya visual tombol. Bawaan "utama". */
  varian?: VarianButton;
};

/**
 * Tombol umum bergaya tema waste. Bawaan type="button" supaya tidak mengirim form
 * tanpa sengaja. Varian "edit" (ubah) dan "bahaya" (hapus, tolak, batalkan, nonaktifkan)
 * dengan kontras teks >= 4,5:1 (CONTRIBUTING 9).
 */
export function Button({
  varian = "utama",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${KELAS_VARIAN[varian]} ${className}`.trim()}
      {...props}
    />
  );
}
