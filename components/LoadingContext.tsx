"use client";

import { createContext, Suspense, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { usePathname } from "next/navigation";

interface LoadingContextType {
  isLoading: boolean;
}

const LoadingContext = createContext<LoadingContextType>({ isLoading: false });

// Minimal tampil agar tidak kedip saat load cepat
const MIN_DISPLAY_MS = 300;
// Fallback maksimal jika loading terlalu lama
const MAX_WAIT_MS = 800;

/** Menyediakan status transisi navigasi; pathname dibaca di bawah Suspense. */
export function LoadingProvider({ children }: { children: ReactNode }) {
  return (
    <LoadingContext.Provider value={{ isLoading: false }}>
      <Suspense fallback={children}>
        <LoadingState>{children}</LoadingState>
      </Suspense>
    </LoadingContext.Provider>
  );
}

/** Mengelola indikator navigasi setelah pathname tersedia saat runtime. */
function LoadingState({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();
  const minTimerRef = useRef<NodeJS.Timeout | null>(null);
  const maxTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let mounted = true;

    // Tampilkan loading segera
    const showTimer = setTimeout(() => {
      if (mounted) setIsLoading(true);
      // Minimal display time
      const minTimer2 = setTimeout(() => {
        if (mounted) setIsLoading(false);
      }, MIN_DISPLAY_MS);
      // Simpan referensi agar bisa di-clear di cleanup
      minTimerRef.current = minTimer2;
    }, 0);

    // Fallback maksimal
    const maxTimer2 = setTimeout(() => {
      if (mounted) setIsLoading(false);
    }, MAX_WAIT_MS);
    // Simpan referensi agar bisa di-clear di cleanup
    maxTimerRef.current = maxTimer2;

    return () => {
      mounted = false;
      clearTimeout(showTimer);
      if (minTimerRef.current) clearTimeout(minTimerRef.current);
      if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    };
  }, [pathname]);

  return (
    <LoadingContext.Provider value={{ isLoading }}>
      {children}
    </LoadingContext.Provider>
  );
}

/** Mengambil status indikator loading dari provider root. */
export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
}
