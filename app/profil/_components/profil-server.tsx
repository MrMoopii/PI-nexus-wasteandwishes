import { redirect } from "next/navigation";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import ProfilContent from "@/components/profile/ProfilContent";
import FadeInOnMount from "@/components/FadeInOnMount";
import { getTotalSampahSaya } from "@/features/kunjungan/queries/pelanggan";
import { getRingkasanPembelianSaya } from "@/features/toko/queries/pesanan";
import { getDb } from "@/lib/db";
import { dataLangganan, users } from "@/lib/db/schema";
import { keadaanLangganan } from "@/lib/langganan";
import { requireLogin } from "@/lib/require-login";

/**
 * Mengambil data profil, keadaan langganan, total sampah, dan ringkasan pembelian
 * untuk halaman /profil di dalam <Suspense>. Belum login atau sesi idle dialihkan ke login.
 * Juga memasang animasi fade-in.
 */
export async function ProfilServer() {
  // 1. Tandai render dinamis per permintaan lalu cek sesi (CONTRIBUTING 7.2 & 8).
  await connection();
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");

  // 2. Ambil profil + langganan, total sampah (kg), dan ringkasan pembelian secara paralel.
  const [akunRows, totalSampah, ringkasanPembelian] = await Promise.all([
    getDb()
      .select({
        username: users.username,
        namaPelanggan: users.namaPelanggan,
        peran: users.peran,
        email: users.email,
        nomorTelp: users.nomorTelp,
        tanggalLahir: users.tanggalLahir,
        createdAt: users.createdAt,
        alamat: users.alamat,
        statusLangganan: dataLangganan.statusLangganan,
        tanggalMulaiLangganan: dataLangganan.tanggalMulaiLangganan,
        tanggalAkhirLangganan: dataLangganan.tanggalAkhirLangganan,
      })
      .from(users)
      .leftJoin(dataLangganan, eq(dataLangganan.userId, users.idUser))
      .where(eq(users.idUser, cek.idUser))
      .limit(1),
    getTotalSampahSaya(),
    getRingkasanPembelianSaya(),
  ]);

  const akun = akunRows[0];
  if (!akun) redirect("/auth/login");

  // 3. Hitung keadaan langganan lewat lib/langganan.ts, tanpa hitung tanggal sendiri (CONTRIBUTING 9.7).
  const keadaan = keadaanLangganan({
    status: akun.statusLangganan,
    tanggalAkhir: akun.tanggalAkhirLangganan,
  });

  return (
    <FadeInOnMount delay={100}>
      <ProfilContent
        user={{
          username: akun.username,
          namaPelanggan: akun.namaPelanggan,
          peran: akun.peran,
          email: akun.email,
          nomorTelp: akun.nomorTelp,
          tanggalLahir: akun.tanggalLahir,
          createdAt: akun.createdAt,
          alamat: akun.alamat,
        }}
        langganan={{
          keadaan,
          tanggalMulai: akun.tanggalMulaiLangganan,
          tanggalAkhir: akun.tanggalAkhirLangganan,
        }}
        totalProdukDibeli={ringkasanPembelian.totalProdukDibeli}
        totalSampahDiambil={totalSampah.kg}
        pembelianTerakhir={ringkasanPembelian.pembelianTerakhir}
      />
    </FadeInOnMount>
  );
}
