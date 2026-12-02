"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * Tampilan jika halaman detail permintaan produk admin gagal dimuat
 * (kode tugas 3.7, CONTRIBUTING 9.4). retry() memuat ulang data.
 */
export default function ErrorDetailPermintaan({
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
    <div className="mx-auto w-full max-w-5xl py-16 text-center">
      <h1 className="text-2xl font-semibold text-gray-900">
        Detail permintaan gagal dimuat
      </h1>
      <p className="mt-3 text-sm text-gray-600">
        Terjadi kesalahan. Silakan coba lagi.
      </p>
      <Button className="mt-6" onClick={() => retry()}>
        Coba lagi
      </Button>
    </div>
  );
}
