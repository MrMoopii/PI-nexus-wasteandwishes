/** Satu pengguna yang ditampilkan dan diubah di halaman Data Pengguna. */
export type Pengguna = {
  id: number;
  namaPelanggan: string | null;
  username: string | null;
  email: string;
  peran: string;
  nomorTelp: string | null;
  alamat: string | null;
  tanggalLahir: string | null;
  statusLangganan: string;
  createdAt: string;
  updatedAt: string;
};

/** Ringkasan jumlah pengguna untuk kartu statistik di bawah tabel. */
export type StatistikPengguna = {
  total: number;
  adminCount: number;
  subscribedCount: number;
};

/** Pemeriksa bentuk satu pengguna dari respons JSON route API admin. */
export function isPengguna(nilai: unknown): nilai is Pengguna {
  if (typeof nilai !== "object" || nilai === null) return false;
  return (
    "id" in nilai &&
    typeof nilai.id === "number" &&
    "namaPelanggan" in nilai &&
    (nilai.namaPelanggan === null || typeof nilai.namaPelanggan === "string") &&
    "username" in nilai &&
    (nilai.username === null || typeof nilai.username === "string") &&
    "email" in nilai &&
    typeof nilai.email === "string" &&
    "peran" in nilai &&
    typeof nilai.peran === "string" &&
    "nomorTelp" in nilai &&
    (nilai.nomorTelp === null || typeof nilai.nomorTelp === "string") &&
    "alamat" in nilai &&
    (nilai.alamat === null || typeof nilai.alamat === "string") &&
    "tanggalLahir" in nilai &&
    (nilai.tanggalLahir === null || typeof nilai.tanggalLahir === "string") &&
    "statusLangganan" in nilai &&
    typeof nilai.statusLangganan === "string" &&
    "createdAt" in nilai &&
    typeof nilai.createdAt === "string" &&
    "updatedAt" in nilai &&
    typeof nilai.updatedAt === "string"
  );
}

/** Pemeriksa daftar pengguna dari respons JSON route API admin. */
export function isDaftarPengguna(nilai: unknown): nilai is Pengguna[] {
  return Array.isArray(nilai) && nilai.every(isPengguna);
}

/** Pemeriksa ringkasan statistik pengguna dari respons JSON route API admin. */
export function isStatistikPengguna(
  nilai: unknown,
): nilai is StatistikPengguna {
  if (typeof nilai !== "object" || nilai === null) return false;
  return (
    "total" in nilai &&
    typeof nilai.total === "number" &&
    "adminCount" in nilai &&
    typeof nilai.adminCount === "number" &&
    "subscribedCount" in nilai &&
    typeof nilai.subscribedCount === "number"
  );
}
