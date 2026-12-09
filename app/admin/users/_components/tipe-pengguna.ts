/** Satu baris pengguna dari GET /api/admin/users. */
export interface User {
  id: number;
  namaPelanggan: string;
  username: string;
  email: string;
  peran: string;
  nomorTelp: string;
  alamat: string | null;
  tanggalLahir: string | null;
  statusLangganan: string;
  createdAt: string;
  updatedAt: string;
}

/** Angka ringkasan dari GET /api/admin/users/stats. */
export interface UserStats {
  total: number;
  adminCount: number;
  subscribedCount: number;
}
