"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import { DialogUbahPengguna } from "./_components/dialog-ubah-pengguna";
import { FilterPengguna } from "./_components/filter-pengguna";
import { StatistikPengguna } from "./_components/statistik-pengguna";
import { TabelPengguna } from "./_components/tabel-pengguna";
import {
  isDaftarPengguna,
  isStatistikPengguna,
  type Pengguna,
  type StatistikPengguna as Statistik,
} from "./_components/tipe-pengguna";

const STATISTIK_AWAL: Statistik = {
  total: 0,
  adminCount: 0,
  subscribedCount: 0,
};

/** Pesan `error` dari respons JSON route API, atau pesan cadangan yang diberikan. */
function pesanError(data: unknown, cadangan: string): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }
  return cadangan;
}

/**
 * Isi halaman Data Pengguna: memuat daftar pengguna, filter, tabel, dialog ubah,
 * dan konfirmasi hapus. Data diambil lewat route API admin yang sudah memanggil
 * requireAdmin(); halaman ini hanya mengatur tampilan.
 */
export default function UsersManagementContent() {
  const [daftarPengguna, setDaftarPengguna] = useState<Pengguna[]>([]);
  const [statistik, setStatistik] = useState<Statistik>(STATISTIK_AWAL);
  const [memuatAwal, setMemuatAwal] = useState(true);
  const [memuat, setMemuat] = useState(false);
  const [gagalMuat, setGagalMuat] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [penggunaDiubah, setPenggunaDiubah] = useState<Pengguna | null>(null);
  const [pesanAksi, setPesanAksi] = useState("");
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [sedangMenghapus, setSedangMenghapus] = useState(false);
  const [penggunaDihapus, setPenggunaDihapus] = useState<Pengguna | null>(null);

  // Muat ulang daftar setiap kata kunci atau peran berubah. Request yang
  // dibatalkan bukan kegagalan (CONTRIBUTING 9.6).
  useEffect(() => {
    const controller = new AbortController();

    async function muatData() {
      try {
        setMemuat(true);
        setGagalMuat(false);
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (role) params.set("role", role);

        const [responsPengguna, responsStatistik] = await Promise.all([
          fetch(`/api/admin/users?${params}`, { signal: controller.signal }),
          fetch("/api/admin/users/stats", { signal: controller.signal }),
        ]);

        if (!responsPengguna.ok || !responsStatistik.ok) {
          throw new Error("Data pengguna gagal dimuat");
        }
        const dataPengguna: unknown = await responsPengguna.json();
        const dataStatistik: unknown = await responsStatistik.json();
        // 1. Bentuk respons yang tidak sesuai dianggap gagal memuat, supaya
        //    data lama tidak tampil seolah-olah masih terbaru.
        if (
          typeof dataPengguna !== "object" ||
          dataPengguna === null ||
          !("users" in dataPengguna) ||
          !isDaftarPengguna(dataPengguna.users)
        ) {
          throw new Error("Bentuk data pengguna tidak dikenali");
        }
        if (!isStatistikPengguna(dataStatistik)) {
          throw new Error("Bentuk statistik pengguna tidak dikenali");
        }
        // 2. Simpan hasil yang sudah lolos pemeriksaan tipe.
        setDaftarPengguna(dataPengguna.users);
        setStatistik(dataStatistik);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching data:", error);
          setGagalMuat(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setMemuatAwal(false);
          setMemuat(false);
        }
      }
    }

    void muatData();
    return () => controller.abort();
  }, [search, role]);

  /** Menyimpan perubahan data pengguna lewat route API admin. */
  async function simpanPengguna(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!penggunaDiubah) return;
    setSedangMenyimpan(true);
    setPesanAksi("");
    try {
      const respons = await fetch(`/api/admin/users/${penggunaDiubah.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaPelanggan: penggunaDiubah.namaPelanggan,
          username: penggunaDiubah.username,
          email: penggunaDiubah.email,
          peran: penggunaDiubah.peran,
        }),
      });
      if (!respons.ok) {
        const data: unknown = await respons.json();
        throw new Error(pesanError(data, "Gagal menyimpan perubahan."));
      }
      setDaftarPengguna((sebelumnya) =>
        sebelumnya.map((pengguna) =>
          pengguna.id === penggunaDiubah.id ? penggunaDiubah : pengguna,
        ),
      );
      setPenggunaDiubah(null);
    } catch (error) {
      setPesanAksi(
        error instanceof Error ? error.message : "Gagal menyimpan perubahan.",
      );
    } finally {
      setSedangMenyimpan(false);
    }
  }

  /** Menghapus pengguna setelah admin mengonfirmasi lewat DialogKonfirmasi. */
  async function hapusPengguna() {
    // Tolak klik ganda selagi permintaan hapus pertama masih berjalan.
    if (!penggunaDihapus || sedangMenghapus) return;
    setPesanAksi("");
    setSedangMenghapus(true);
    try {
      const respons = await fetch(`/api/admin/users/${penggunaDihapus.id}`, {
        method: "DELETE",
      });
      if (!respons.ok) {
        const data: unknown = await respons.json();
        throw new Error(pesanError(data, "Gagal menghapus pengguna."));
      }
      setDaftarPengguna((sebelumnya) =>
        sebelumnya.filter((pengguna) => pengguna.id !== penggunaDihapus.id),
      );
      const responsStatistik = await fetch("/api/admin/users/stats");
      if (responsStatistik.ok) {
        const dataStatistik: unknown = await responsStatistik.json();
        if (isStatistikPengguna(dataStatistik)) {
          setStatistik(dataStatistik);
        }
      }
      setPenggunaDihapus(null);
    } catch (error) {
      setPesanAksi(
        error instanceof Error ? error.message : "Gagal menghapus pengguna.",
      );
    } finally {
      setSedangMenghapus(false);
    }
  }

  if (memuatAwal) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-teal-600" />
      </div>
    );
  }

  return (
    <div className="font-(family-name:--font-plus-jakarta-sans)">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Data Pengguna</h1>
        <p className="mt-1 text-gray-600">Kelola semua pengguna aplikasi</p>
      </div>

      <FilterPengguna
        search={search}
        role={role}
        memuat={memuat}
        onSearchChange={setSearch}
        onRoleChange={setRole}
      />

      {pesanAksi && !penggunaDiubah && !penggunaDihapus && (
        <Alert varian="gagal" className="mb-4">
          {pesanAksi}
        </Alert>
      )}

      <TabelPengguna
        daftar={daftarPengguna}
        memuat={memuat}
        gagalMuat={gagalMuat}
        onUbah={setPenggunaDiubah}
        onMintaHapus={(pengguna) => {
          setPesanAksi("");
          setPenggunaDihapus(pengguna);
        }}
      />

      <StatistikPengguna statistik={statistik} />

      {penggunaDiubah && (
        <DialogUbahPengguna
          pengguna={penggunaDiubah}
          pesanGagal={pesanAksi}
          sedangMenyimpan={sedangMenyimpan}
          onUbah={setPenggunaDiubah}
          onSimpan={simpanPengguna}
          onBatal={() => {
            setPenggunaDiubah(null);
            setPesanAksi("");
          }}
        />
      )}

      {penggunaDihapus && (
        <DialogKonfirmasi
          judul="Hapus pengguna"
          peringatan="Tindakan ini tidak dapat dibatalkan."
          labelKonfirmasi="Hapus"
          onKonfirmasi={hapusPengguna}
          onBatal={() => {
            setPenggunaDihapus(null);
            setPesanAksi("");
          }}
        >
          <p>
            Yakin ingin menghapus pengguna{" "}
            <strong>{penggunaDihapus.namaPelanggan || "tanpa nama"}</strong>?
          </p>
          {pesanAksi && (
            <p role="alert" className="mt-3 font-medium text-red-700">
              {pesanAksi}
            </p>
          )}
          {sedangMenghapus && (
            <p className="mt-2 text-sm text-gray-600">Menghapus…</p>
          )}
        </DialogKonfirmasi>
      )}
    </div>
  );
}
