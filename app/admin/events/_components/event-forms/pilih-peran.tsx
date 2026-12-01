"use client";

import { useId, useState } from "react";
import { PERAN_WW, LABEL_PERAN_WW } from "@/features/event/types";
import type { EventTampilan } from "@/features/event/types";
import type { IsianEvent } from "@/features/event/validasi/admin";

/**
 * Pilihan peran WW (dropdown: narasumber/peserta/mitra/lainnya) untuk form event admin.
 * Jika memilih "Lainnya", muncul input teks untuk peran custom.
 * TUGAS 3.3 (#191): tambah prop `required` agar dropdown wajib dipilih.
 */
type PilihPeranProps = {
  /** Error message dari server, jika ada. */
  error?: string;
  /** Value yang diketik oleh server saat validasi gagal. */
  nilaiPeran?: string;
  /** Event yang diubah (untuk default checked). */
  event?: EventTampilan;
  /** Apakah pilihan peran wajib diisi. */
  required?: boolean;
};

/**
 * Pilihan peran WW (dropdown: narasumber/peserta/mitra/lainnya) untuk form event admin.
 * Jika memilih "Lainnya", muncul input teks untuk peran custom.
 */
export function PilihPeran({ error, nilaiPeran, event, required = true }: PilihPeranProps) {
  const idGalat = useId();
  const nilaiBenar = nilaiPeran ?? event?.peranWw ?? "";
  const isCustom = nilaiBenar !== "" && !PERAN_WW.includes(nilaiBenar as (typeof PERAN_WW)[number]);
  const [showCustom, setShowCustom] = useState(isCustom);
  const [customValue, setCustomValue] = useState(isCustom ? nilaiBenar : "");

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value === "lainnya") {
      setShowCustom(true);
    } else {
      setShowCustom(false);
      setCustomValue("");
    }
  };

  return (
    <fieldset className="md:col-span-2" aria-describedby={error ? idGalat : undefined}>
      <legend className="text-sm font-medium text-waste">Peran WW</legend>
      <div className="mt-2 flex flex-col gap-2">
        <select
          name="peranWw"
          required={required}
          defaultValue={isCustom ? "lainnya" : nilaiBenar}
          onChange={handleChange}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Pilih peran...</option>
          {PERAN_WW.map((peran) => (
            <option key={peran} value={peran}>
              {LABEL_PERAN_WW[peran]}
            </option>
          ))}
          <option value="lainnya">Lainnya</option>
        </select>
        {showCustom && (
          <input
            type="text"
            name="peranWwCustom"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder="Tulis peran WW di sini..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            maxLength={100}
          />
        )}
      </div>
      {error && <p id={idGalat} className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </fieldset>
  );
}
