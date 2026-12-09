"use client";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type FilterPenggunaProps = {
  /** Kata kunci pencarian nama atau email. */
  search: string;
  /** Peran yang dipilih; string kosong berarti semua peran. */
  role: string;
  /** Menampilkan penanda sedang memuat data. */
  memuat: boolean;
  onSearchChange: (nilai: string) => void;
  onRoleChange: (nilai: string) => void;
};

/**
 * Filter daftar pengguna: pencarian dan pilihan peran.
 * Isian memakai Input dan Select dari components/ui di dalam Field.
 */
export function FilterPengguna({
  search,
  role,
  memuat,
  onSearchChange,
  onRoleChange,
}: FilterPenggunaProps) {
  return (
    <div className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-1">
          <Field label="Cari pengguna">
            <Input
              type="search"
              placeholder="Cari berdasarkan nama atau email..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="pr-24"
            />
          </Field>
          {memuat && (
            <span
              aria-live="polite"
              className="pointer-events-none absolute right-3 top-9 text-xs text-gray-500"
            >
              Memuat...
            </span>
          )}
        </div>
        <Field label="Peran" className="w-full md:w-48">
          <Select
            value={role}
            onChange={(event) => onRoleChange(event.target.value)}
          >
            <option value="">Semua Peran</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>
      </div>
    </div>
  );
}
