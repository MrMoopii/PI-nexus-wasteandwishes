"use client";

import { useEffect } from "react";
import { BingkaiCheckout } from "./_components/kerangka-checkout";

/**
 * Tampilan jika halaman checkout gagal dimuat atau Bayar gagal karena kesalahan server
 * (CONTRIBUTING 9.4). retry() memuat ulang halaman ini (Next.js 16.3+).
 */
export default function ErrorCheckout({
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
    <BingkaiCheckout>
      <div className="max-w-xl space-y-4">
        <p className="text-lg font-semibold">Checkout gagal dimuat</p>
        <p className="text-sm text-(--hx-ink-2)">
          Terjadi kesalahan. Silakan coba lagi.
        </p>
        <button
          type="button"
          className="hx-btn-primary"
          onClick={() => retry()}
        >
          Coba lagi
        </button>
      </div>
    </BingkaiCheckout>
  );
}
