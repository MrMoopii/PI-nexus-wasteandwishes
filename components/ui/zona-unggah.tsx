"use client";

import { useRef, useState } from "react";

type ZonaUnggahProps = {
  /** Teks utama sebelum tautan "pilih file", misalnya "Seret dan lepaskan foto ke sini, atau". */
  teksUtama: string;
  /** Keterangan format dan ukuran di bawah teks utama. */
  teksKeterangan: string;
  onFiles: (files: FileList | null) => void;
  /** Boleh memilih beberapa file sekaligus. */
  multiple?: boolean;
  disabled?: boolean;
  /** Pesan error validasi klien; null berarti tidak ada. */
  pesanError: string | null;
  onTutupError: () => void;
};

/**
 * Kotak seret-lepas dan pemilih file gambar, beserta pesan error validasinya.
 * Hanya menyerahkan FileList ke `onFiles`; validasi dan upload dilakukan pemanggil.
 */
export function ZonaUnggah({
  teksUtama,
  teksKeterangan,
  onFiles,
  multiple = false,
  disabled = false,
  pesanError,
  onTutupError,
}: ZonaUnggahProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (disabled) return;
          onFiles(e.dataTransfer.files);
        }}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50/50"
            : "border-slate-300 hover:border-slate-400 bg-slate-50/60"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
          multiple={multiple}
          accept=".jpg,.jpeg,.png,.webp"
          disabled={disabled}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-2">
          <svg
            className="w-9 h-9 text-blue-500"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 7.5 4.5 6h3.75L10.5 8h4.5A1.5 1.5 0 0 1 16.5 9.5V17a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 17V7.5Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 13.25h4m-4 2.5h2.5"
            />
          </svg>
          <div>
            <p className="text-sm font-semibold text-slate-700">
              {teksUtama}{" "}
              <span className="text-blue-600 hover:underline">pilih file</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">{teksKeterangan}</p>
          </div>
        </div>
      </div>

      {pesanError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center justify-between">
          <span>{pesanError}</span>
          <button
            type="button"
            onClick={onTutupError}
            className="text-red-500 hover:text-red-700 font-bold ml-2"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
