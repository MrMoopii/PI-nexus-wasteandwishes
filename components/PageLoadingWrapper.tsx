"use client";

import { useEffect, useState } from "react";
import { useLoading } from "./LoadingContext";
import LoadingPage from "./LoadingPage";

export default function PageLoadingWrapper({ children }: { children: React.ReactNode }) {
  const { isLoading } = useLoading();
  // Local state default true → loading page muncul di HTML awal (SSR)
  const [showLoading, setShowLoading] = useState(true);

  // Sync dengan context setelah hydrate - wrap in setTimeout to avoid synchronous setState
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoading(isLoading);
    }, 0);
    return () => clearTimeout(timer);
  }, [isLoading]);

  if (showLoading) {
    return <LoadingPage />;
  }

  return <>{children}</>;
}