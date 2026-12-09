/** Aturan format isian akun yang dipakai bersama oleh skema validasi akun. */
export const POLA_AKUN = {
  username: /^[a-zA-Z0-9_]{3,30}$/,
  namaPelanggan: /^[\p{L}\s.'-]{2,100}$/u,
  nomorTelp: /^\+?\d{9,15}$/,
  tanggalLahir: /^\d{4}-\d{2}-\d{2}$/,
};

/** Memastikan tanggal lahir berupa tanggal kalender yang benar dan bukan masa depan. */
export function tanggalLahirValid(tanggal: string): boolean {
  if (!POLA_AKUN.tanggalLahir.test(tanggal)) return false;
  const tanggalParsed = new Date(tanggal);
  return (
    !Number.isNaN(tanggalParsed.getTime()) &&
    tanggalParsed.toISOString().slice(0, 10) === tanggal &&
    tanggal <= new Date().toISOString().slice(0, 10)
  );
}
