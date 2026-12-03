import { Suspense } from "react";
import ProfilKerangka from "@/components/profile/ProfilKerangka";
import { ProfilServer } from "./_components/profil-server";

/** Halaman profil pengguna: merender kerangka saat data profil dan ringkasan dimuat. */
export default function ProfilPage() {
  return (
    <Suspense fallback={<ProfilKerangka />}>
      <ProfilServer />
    </Suspense>
  );
}
