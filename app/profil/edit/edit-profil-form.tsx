"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfil } from "./actions";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/** Form edit profil dengan isian tersimpan dan navigasi kembali ke halaman profil. */
export default function EditProfilForm({
  email,
  username: initialUsername,
  namaPelanggan: initialNamaPelanggan,
  nomorTelp: initialNomorTelp,
  alamat: initialAlamat,
  tanggalLahir: initialTanggalLahir,
}: {
  email: string;
  username: string;
  namaPelanggan: string;
  nomorTelp: string;
  alamat: string;
  tanggalLahir: string;
}) {
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [namaPelanggan, setNamaPelanggan] = useState(initialNamaPelanggan);
  const [nomorTelp, setNomorTelp] = useState(initialNomorTelp);
  const [alamat, setAlamat] = useState(initialAlamat);
  const [tanggalLahir, setTanggalLahir] = useState(initialTanggalLahir);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await updateProfil({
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
        router.push("/profil");
        router.refresh();
      }
    } catch {
      setError("Terjadi kesalahan, Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-(--hx-canvas)">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(120vw 90vh at 8% -10%, rgba(185, 205, 229, 0.55), transparent 62%), radial-gradient(110vw 80vh at 98% 108%, rgba(221, 231, 242, 0.85), transparent 60%)",
        }}
      />

      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-50 mix-blend-overlay"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(150, 177, 208, 0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(150, 177, 208, 0.3) 1px, transparent 1px)",
          backgroundSize: "72px 72px, 72px 72px",
          maskImage:
            "radial-gradient(80vw 80vh at 50% 42%, #000 20%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(80vw 80vh at 50% 42%, #000 20%, transparent 82%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-155 px-5 py-12 sm:py-20">
        <div className="mb-8 text-center">
          <h1 className="font-(family-name:--font-plus-jakarta-sans) text-4xl font-light tracking-tight text-[#1B2233]">
            Edit Profil
          </h1>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-[#5B6879]">
            Perbarui informasi profil Anda
          </p>
        </div>

        {error && (
          <Alert varian="gagal" className="mb-6">{error}</Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Field label="Email">
            <Input
              id="email"
              type="email"
              value={email}
              readOnly
            />
          </Field>

          <Field label="Username">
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
            <Textarea
              id="alamat"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              required
              rows={3}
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

          <div className="flex flex-wrap gap-4 pt-4">
            <Button
              type="submit"
              varian="utama"
              disabled={loading}
              className="flex-1"
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
            <Link
              href="/profil"
              className="flex h-11 items-center justify-center rounded-sm border border-[rgba(150,177,208,0.5)] bg-transparent px-6 text-[0.78rem] font-light uppercase tracking-[0.15em] text-[#5B6879] transition-colors hover:border-[#4A6E96] hover:text-[#4A6E96]"
            >
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
