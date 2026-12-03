import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { eq } from "drizzle-orm";
import { users } from "@/lib/db/schema";
import { redirect } from "next/navigation";
import ProfilForm from "./profil-form";
import { isProfilLengkap } from "@/lib/validasi-profil";
import { jalurKembaliAman } from "@/lib/callback-url";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/**
 * Tujuan login Google. Profil belum lengkap menampilkan form; profil lengkap diteruskan ke
 * ?callbackUrl= jika aman (3.12), selain itu ke beranda. Admin selalu ke /admin.
 */
export default function LengkapiProfilPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense>
      <ProfileGate searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileGate({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth();
  const idUser = Number(session?.user?.idUser);

  if (!idUser) {
    redirect("/auth/login");
  }

  const [row] = await getDb()
    .select()
    .from(users)
    .where(eq(users.idUser, idUser))
    .limit(1);

  if (!row) {
    redirect("/auth/login");
  }

  if (row.peran === "admin") {
    redirect("/admin");
  }

  // Tujuan kembali dari tombol masuk, misalnya detail produk permintaan (3.12).
  const { callbackUrl } = await searchParams;
  const kembaliKe = jalurKembaliAman(callbackUrl);

  if (isProfilLengkap(row)) {
    redirect(kembaliKe ?? "/");
  }

  return <ProfilForm email={row.email} kembaliKe={kembaliKe} />;
}
