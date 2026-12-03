"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * Tampilan jika daftar toko mitra gagal dimuat, misalnya query gagal
 * (CONTRIBUTING 9.4). retry() memuat ulang data halaman ini.
 */
export default function ErrorTokoTerdekat({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-16 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">
        Daftar toko mitra gagal dimuat
      </h1>
      <p className="mt-3 text-sm text-slate-600">
        Terjadi kesalahan. Silakan coba lagi.
      </p>
      <Button className="mt-6" onClick={() => retry()}>
        Coba lagi
      </Button>
    </div>
  );
}
