"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * Tampilan jika halaman riwayat permintaan pelanggan gagal dimuat
 * (kode tugas 3.7, CONTRIBUTING 9.4). retry() memuat ulang data.
 */
export default function ErrorPermintaanSaya({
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
    <div className="mx-auto w-full max-w-6xl px-5 py-16 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">
        Riwayat permintaan gagal dimuat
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
