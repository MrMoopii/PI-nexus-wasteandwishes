"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { isPeranWw, LABEL_PERAN_WW, PERAN_WW } from "@/features/event/types";
import type { EventTampilan } from "@/features/event/types";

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
 * Jika memilih "Lainnya", muncul isian teks untuk peran kustom.
 * Isian memakai Field, Select, dan Input dari components/ui.
 */
export function PilihPeran({
  error,
  nilaiPeran,
  event,
  required = true,
}: PilihPeranProps) {
  const nilaiBenar = nilaiPeran ?? event?.peranWw ?? "";
  const isCustom = nilaiBenar !== "" && !isPeranWw(nilaiBenar);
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
    <div className="md:col-span-2 flex flex-col gap-2">
      <Field label="Peran WW" error={error}>
        <Select
          name="peranWw"
          required={required}
          defaultValue={isCustom ? "lainnya" : nilaiBenar}
          onChange={handleChange}
        >
          <option value="">Pilih peran...</option>
          {PERAN_WW.map((peran) => (
            <option key={peran} value={peran}>
              {LABEL_PERAN_WW[peran]}
            </option>
          ))}
          <option value="lainnya">Lainnya</option>
        </Select>
      </Field>
      {showCustom && (
        <Field label="Peran WW lainnya">
          <Input
            type="text"
            name="peranWwCustom"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder="Tulis peran WW di sini..."
            maxLength={100}
          />
        </Field>
      )}
    </div>
  );
}
