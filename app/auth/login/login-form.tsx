"use client";

import { signIn, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { jalurKembaliAman, tambahCallbackUrl } from "@/lib/callback-url";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

const LAST_ACTIVITY_KEY = "waste-wishes:last-activity";

const pesanError: Record<string, string> = {
  EmailSudahTerdaftar:
    "Email ini sudah terdaftar dengan password. Silakan masuk dengan email dan password.",
  AccessDenied:
    "Akses ditolak. Pastikan email Google Anda sudah terverifikasi.",
  CredentialsSignin:
    "Email atau password salah. Jika Anda mendaftar dengan Google, gunakan tombol Lanjutkan dengan Google. Belum punya akun? Daftar terlebih dahulu.",
};

/**
 * Form masuk dengan email dan password atau Google. Setelah masuk, pengguna dikembalikan ke
 * ?callbackUrl= jika berupa path di situs sendiri (3.12), selain itu ke /admin atau beranda.
 */
export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const idleExpired = searchParams.get("reason") === "idle";
  const kembaliKe = jalurKembaliAman(searchParams.get("callbackUrl"));

  useEffect(() => {
    if (!idleExpired) return;
    void signOut({ redirect: false }).then(() => {
      window.localStorage.removeItem(LAST_ACTIVITY_KEY);
      router.refresh();
    });
  }, [idleExpired, router]);

  const pesan =
    error ||
    (idleExpired
      ? "Sesi Anda berakhir setelah 30 menit tidak aktif. Silakan masuk kembali."
      : "") ||
    (urlError
      ? (pesanError[urlError] ?? "Terjadi kesalahan. Silakan coba lagi.")
      : "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(
          pesanError[result.error] ?? "Terjadi kesalahan. Silakan coba lagi.",
        );
      } else {
        window.localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const data = response.ok ? await response.json() : null;
        const target =
          kembaliKe ?? (data?.user?.peran === "admin" ? "/admin" : "/");
        router.push(target);
        router.refresh();
      }
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    window.localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    // Login Google selalu lewat /lengkapi-profil, yang meneruskan ke callbackUrl (3.12).
    await signIn("google", {
      redirectTo: tambahCallbackUrl("/lengkapi-profil", kembaliKe),
    });
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-(--hx-canvas) px-4"
      style={{
        backgroundImage:
          "radial-gradient(120vw 90vh at 8% -10%, rgba(185, 205, 229, 0.55), transparent 62%), radial-gradient(110vw 80vh at 98% 108%, rgba(221, 231, 242, 0.85), transparent 60%), linear-gradient(180deg, #f4f7fa 0%, #edf3f9 100%)",
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Masuk</h1>
          <p className="text-gray-600 mt-2">Selamat datang kembali</p>
        </div>

        {pesan && <Alert varian="gagal" className="mb-6">{pesan}</Alert>}

        <Button
          type="button"
          varian="garis"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="mb-6 w-full"
        >
          Lanjutkan dengan Google
        </Button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500">atau</span>
          </div>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Email">
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="nama@email.com"
            />
          </Field>

          <Field label="Password">
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </Field>

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? "Memuat..." : "Masuk"}
          </Button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Belum punya akun?{" "}
          <Link
            href={tambahCallbackUrl("/auth/register", kembaliKe)}
            className="text-teal-600 font-semibold hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
