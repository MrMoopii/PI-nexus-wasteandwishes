"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

interface LoadingContextType {
  isLoading: boolean;
}

const LoadingContext = createContext<LoadingContextType>({ isLoading: false });

// Minimal tampil agar tidak kedip saat load cepat
const MIN_DISPLAY_MS = 300;
// Fallback maksimal jika loading terlalu lama
const MAX_WAIT_MS = 800;

/**
 * Membaca pathname di komponen terpisah yang dibungkus <Suspense> oleh
 * LoadingProvider, supaya route dinamis seperti /admin/events/edit/[id]
 * tetap bisa di-prerender saat `pnpm build` (CONTRIBUTING bagian 8 no. 1).
 * Setiap kali halaman berganti, onPindah dipanggil dan hasilnya dipakai
 * sebagai cleanup effect.
 */
function PantauPindahHalaman({ onPindah }: { onPindah: () => () => void }) {
  const pathname = usePathname();

  useEffect(() => onPindah(), [pathname, onPindah]);

  return null;
}

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);

  // Tampilkan loading segera, lalu sembunyikan setelah waktu minimal.
  // setState dijalankan lewat setTimeout, tidak langsung di dalam effect.
  const mulaiLoading = useCallback(() => {
    const tampil = setTimeout(() => setIsLoading(true), 0);
    const minimal = setTimeout(() => setIsLoading(false), MIN_DISPLAY_MS);
    const maksimal = setTimeout(() => setIsLoading(false), MAX_WAIT_MS);

    return () => {
      clearTimeout(tampil);
      clearTimeout(minimal);
      clearTimeout(maksimal);
    };
  }, []);

  return (
    <LoadingContext.Provider value={{ isLoading }}>
      <Suspense fallback={null}>
        <PantauPindahHalaman onPindah={mulaiLoading} />
      </Suspense>
      {children}
    </LoadingContext.Provider>
  );
}

/** Mengambil status indikator loading dari provider root. */
export function useLoading() {
  return useContext(LoadingContext);
}
