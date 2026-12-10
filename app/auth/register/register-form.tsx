"use client";

import { register } from "./actions";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { jalurKembaliAman, tambahCallbackUrl } from "@/lib/callback-url";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/**
 * Form daftar akun dengan email dan password. Setelah berhasil, pengguna diarahkan ke halaman
 * login dengan ?callbackUrl= yang sama jika ada dan aman (3.12).
 */
export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const kembaliKe = jalurKembaliAman(searchParams.get("callbackUrl"));
  const [username, setName] = useState("");
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nomorTelp, setNomorTelp] = useState("");
  const [alamat, setAlamat] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    setLoading(true);

    try {
      const result = await register({
        username,
        namaPelanggan,
        email,
        password,
        confirmPassword,
        nomorTelp,
        alamat,
        tanggalLahir,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        if (kembaliKe !== null) {
          router.push(tambahCallbackUrl("/auth/login", kembaliKe));
        } else {
          router.push("/auth/login?registered=true");
        }
      }
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-(--hx-canvas) px-4 py-8"
      style={{
        backgroundImage:
          "radial-gradient(120vw 90vh at 8% -10%, rgba(185, 205, 229, 0.55), transparent 62%), radial-gradient(110vw 80vh at 98% 108%, rgba(221, 231, 242, 0.85), transparent 60%), linear-gradient(180deg, #f4f7fa 0%, #edf3f9 100%)",
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Daftar Akun</h1>
          <p className="text-gray-600 mt-2">Buat akun baru</p>
        </div>

        {error && (
          <Alert varian="gagal" className="mb-6">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Username Akun">
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Field>

          <Field label="Email">
            <Input
              id="rawEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>

          <Field label="Password">
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Minimal 8 karakter"
            />
          </Field>

          <Field label="Konfirmasi Password">
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </Field>

          <Field label="Nama Lengkap">
            <Input
              id="namaPelanggan"
              type="text"
              value={namaPelanggan}
              onChange={(e) => setNamaPelanggan(e.target.value)}
              required
            />
          </Field>

          <Field label="Nomor Telepon">
            <Input
              id="nomorTelp"
              type="text"
              value={nomorTelp}
              onChange={(e) => setNomorTelp(e.target.value)}
              required
            />
          </Field>

          <Field label="Alamat">
            <Input
              id="alamat"
              type="text"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              required
            />
          </Field>

          <Field label="Tanggal Lahir">
            <Input
              id="tanggalLahir"
              type="date"
              value={tanggalLahir}
              onChange={(e) => setTanggalLahir(e.target.value)}
              required
            />
          </Field>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Memuat..." : "Daftar"}
          </Button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Sudah punya akun?{" "}
          <Link
            href={tambahCallbackUrl("/auth/login", kembaliKe)}
            className="text-teal-600 font-semibold hover:underline"
          >
            Masuk sini
          </Link>
        </p>
      </div>
    </div>
  );
}
