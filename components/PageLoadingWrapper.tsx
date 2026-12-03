"use client";

import { useLoading } from "./LoadingContext";
import LoadingPage from "./LoadingPage";

export default function PageLoadingWrapper({ children }: { children: React.ReactNode }) {
  const { isLoading } = useLoading();

  if (isLoading) {
    return <LoadingPage />;
  }

  return <>{children}</>;
}