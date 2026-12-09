"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { lengkapiProfil } from "./actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/**
 * Form melengkapi profil setelah login Google pertama. Setelah tersimpan, pengguna diarahkan
 * ke kembaliKe (callbackUrl yang sudah dicek halaman, 3.12), selain itu ke beranda.
 */
export default function ProfilForm({
  email,
  kembaliKe,
}: {
  email: string;
  kembaliKe: string | null;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [namaPelanggan, setNamaPelanggan] = useState("");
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
      const result = await lengkapiProfil({
        username,
        namaPelanggan,
        nomorTelp,
        alamat,
        tanggalLahir,
      });

      if (result?.error) {
        setError(result.error);
        return;
      } else {
        router.push(kembaliKe ?? "/");
        router.refresh();
      }
    } catch {
      setError("Terjadi kesalahan, Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-(--hx-canvas) px-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Profil Lengkap</h1>
            <p className="text-gray-600 mt-2">Lengkapi profil Anda</p>
          </div>

          {error && <Alert varian="gagal" className="mb-6">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Field label="Email">
              <Input
                id="email"
                type="email"
                value={email}
                readOnly
              />
            </Field>

            <Field label="Username Akun">
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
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
              {loading ? "Memuat..." : "Simpan Profil"}
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}
