import Link from "next/link";
import { formatRupiah } from "@/lib/format-angka";
import { formatTanggal } from "@/lib/format-tanggal";
import type { KeadaanLangganan } from "@/lib/langganan";

/** Data akun pengguna yang ditampilkan di halaman /profil. */
export type ProfilPenggunaTampilan = {
  username: string | null;
  namaPelanggan: string | null;
  peran: string;
  email: string;
  nomorTelp: string | null;
  tanggalLahir: string | null;
  createdAt: Date;
  alamat: string | null;
};

/** Keadaan dan masa berlaku langganan untuk kartu Status Langganan. */
export type LanggananProfilTampilan = {
  keadaan: KeadaanLangganan;
  tanggalMulai: string | null;
  tanggalAkhir: string | null;
};

/** Satu item pembelian terakhir yang ditampilkan di riwayat profil. */
export type PembelianProfilTampilan = {
  idDetailTransaksi: number;
  namaProduk: string;
  jumlahProduk: number;
  hargaBeli: number;
  tanggalTransaksi: Date;
};

/** Props tampilan halaman /profil. Data diambil di Server Component route. */
export type ProfilContentProps = {
  user: ProfilPenggunaTampilan;
  langganan: LanggananProfilTampilan;
  totalProdukDibeli: number;
  totalSampahDiambil: number;
  pembelianTerakhir: PembelianProfilTampilan[];
};

const TAMPILAN_KEADAAN: Record<
  KeadaanLangganan,
  { label: string; textClass: string; bgClass: string }
> = {
  aktif: { label: "Aktif", textClass: "text-[#2D7D46]", bgClass: "bg-[#E8F5E9]" },
  berakhir: { label: "Berakhir", textClass: "text-[#B45309]", bgClass: "bg-[#FEF3C7]" },
  dihentikan: { label: "Dihentikan", textClass: "text-[#C62828]", bgClass: "bg-[#FDEAE8]" },
  belum_berlangganan: { label: "Belum Berlangganan", textClass: "text-[#93A0B2]", bgClass: "bg-[#E8EDF2]" },
};

/**
 * Tampilan halaman /profil: info akun, ringkasan produk dibeli dan sampah diambil,
 * status langganan dari keadaanLangganan(), serta 5 pembelian produk terakhir.
 * Hanya menerima props tanpa query database langsung.
 */
export default function ProfilContent({
  user,
  langganan,
  totalProdukDibeli,
  totalSampahDiambil,
  pembelianTerakhir,
}: ProfilContentProps) {
  const statusTampil = TAMPILAN_KEADAAN[langganan.keadaan];
  const daftarInfo = [
    { label: "Username", value: user.username || "-" },
    { label: "Nama Lengkap", value: user.namaPelanggan || "-" },
    { label: "Email", value: user.email },
    { label: "Nomor Telepon", value: user.nomorTelp || "-" },
    {
      label: "Tanggal Lahir",
      value: user.tanggalLahir ? formatTanggal(user.tanggalLahir) : "-",
    },
    {
      label: "Bergabung",
      value: user.createdAt.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }),
    },
  ];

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

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* Kolom kiri: avatar dan informasi profil */}
          <aside className="space-y-6">
            <section className="rounded-sm border border-[rgba(150,177,208,0.35)] bg-white p-6 text-center">
              <div className="mx-auto mb-5 flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#96B1D0]/40 bg-white text-5xl font-light text-[#4A6E96] shadow-[0_6px_18px_-6px_rgba(27,34,51,0.3)]">
                {user.username?.slice(0, 1).toUpperCase() || "P"}
              </div>
              <h1 className="font-(family-name:--font-plus-jakarta-sans) text-3xl font-light tracking-tight text-[#1B2233]">
                {user.namaPelanggan || user.username || "Pengguna"}
              </h1>
              <p className="mt-2 text-sm uppercase tracking-[0.16em] text-[#93A0B2]">
                {user.peran === "admin" ? "Administrator" : "Pengguna"}
              </p>
              <Link
                href="/profil/edit"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-sm border border-[#B9CDE5] bg-white px-6 text-[0.78rem] font-light uppercase tracking-[0.15em] text-[#4A6E96] shadow-[0_6px_18px_-6px_rgba(27,34,51,0.3)] backdrop-blur-[10px] transition-colors hover:border-[#4A6E96]"
              >
                Edit Profil
              </Link>
            </section>

            <section className="rounded-sm border border-[rgba(150,177,208,0.35)] bg-white p-6">
              <h3 className="mb-4 font-(family-name:--font-plus-jakarta-sans) text-lg font-medium text-[#1B2233]">
                Informasi Profil
              </h3>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {daftarInfo.map((info) => (
                  <div key={info.label}>
                    <dt className="mb-1 text-[0.66rem] uppercase tracking-[0.16em] text-[#93A0B2]">
                      {info.label}
                    </dt>
                    <dd className="font-(family-name:--font-plus-jakarta-sans) text-base font-light text-[#1B2233]">
                      {info.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 border-t border-[rgba(150,177,208,0.35)] pt-5">
                <h4 className="mb-2 text-[0.66rem] font-medium uppercase tracking-[0.16em] text-[#93A0B2]">
                  Alamat
                </h4>
                <p className="text-sm leading-relaxed text-[#5B6879]">
                  {user.alamat || "-"}
                </p>
              </div>
            </section>
          </aside>

          {/* Kolom kanan: ringkasan, status langganan, dan pembelian terakhir */}
          <div className="space-y-6">
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <StatCard
                label="Produk Dibeli"
                value={totalProdukDibeli.toLocaleString("id-ID")}
                icon="📦"
                iconBg="bg-[#E8F0F8]"
                iconColor="text-[#4A6E96]"
              />
              <StatCard
                label="Sampah Diambil"
                value={`${totalSampahDiambil.toLocaleString("id-ID", {
                  maximumFractionDigits: 2,
                })} kg`}
                icon="♻️"
                iconBg="bg-[#FFF3E0]"
                iconColor="text-[#E67E22]"
              />
            </section>

            <section className="rounded-sm border border-[rgba(150,177,208,0.35)] bg-white p-6">
              <h3 className="mb-4 font-(family-name:--font-plus-jakarta-sans) text-lg font-medium text-[#1B2233]">
                Status Langganan
              </h3>
              <div className="space-y-4">
                <div
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${statusTampil.bgClass} ${statusTampil.textClass}`}
                >
                  {statusTampil.label}
                </div>
                {langganan.keadaan !== "belum_berlangganan" && (
                  <div className="space-y-2 text-sm text-[#5B6879]">
                    {langganan.tanggalMulai && (
                      <div className="flex justify-between gap-4">
                        <span className="text-[#93A0B2]">Mulai</span>
                        <span>{formatTanggal(langganan.tanggalMulai)}</span>
                      </div>
                    )}
                    {langganan.tanggalAkhir && (
                      <div className="flex justify-between gap-4">
                        <span className="text-[#93A0B2]">Berakhir</span>
                        <span>{formatTanggal(langganan.tanggalAkhir)}</span>
                      </div>
                    )}
                  </div>
                )}
                <Link
                  href="/langganan"
                  className="block w-full text-center text-sm text-[#4A6E96] transition-colors hover:text-[#2D5A7A]"
                >
                  Kelola Langganan
                </Link>
              </div>
            </section>

            <section className="rounded-sm border border-[rgba(150,177,208,0.35)] bg-white">
              <div className="border-b border-[rgba(150,177,208,0.35)] px-6 py-4">
                <h3 className="font-(family-name:--font-plus-jakarta-sans) text-lg font-medium text-[#1B2233]">
                  Pembelian Terakhir
                </h3>
              </div>
              {pembelianTerakhir.length > 0 ? (
                <div className="divide-y divide-[rgba(150,177,208,0.35)]">
                  {pembelianTerakhir.map((purchase) => (
                    <div
                      key={purchase.idDetailTransaksi}
                      className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-[#1B2233]">
                          {purchase.namaProduk}
                        </p>
                        <p className="text-sm text-[#5B6879]">
                          {purchase.jumlahProduk} item ·{" "}
                          {formatRupiah(purchase.hargaBeli)}
                        </p>
                      </div>
                      <span className="text-sm text-[#93A0B2]">
                        {purchase.tanggalTransaksi.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          timeZone: "Asia/Jakarta",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-6 py-12 text-center text-[#93A0B2]">
                  Belum ada pembelian tercatat
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  iconBg,
  iconColor,
}: {
  label: string;
  value: string;
  icon: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="rounded-sm border border-[rgba(150,177,208,0.35)] bg-white p-5">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-lg ${iconBg} ${iconColor} text-xl`}
        >
          {icon}
        </div>
        <div>
          <p className="text-[0.66rem] uppercase tracking-[0.16em] text-[#93A0B2]">
            {label}
          </p>
          <p className="font-(family-name:--font-plus-jakarta-sans) text-2xl font-light text-[#1B2233]">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
