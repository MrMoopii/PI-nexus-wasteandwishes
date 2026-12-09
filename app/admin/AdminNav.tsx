"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const adminNavigation = [
  { name: "Dashboard", href: "/admin", category: "Ringkasan" },
  { name: "Data Pengguna", href: "/admin/users", category: "Pelanggan" },
  { name: "Langganan", href: "/admin/langganan", category: "Pelanggan" },
  {
    name: "Jadwal Kunjungan",
    href: "/admin/jadwal-kunjungan",
    category: "Operasional",
  },
  {
    name: "Pencatatan Kunjungan",
    href: "/admin/kunjungan",
    category: "Operasional",
  },
  {
    name: "Jadwal Pelanggan",
    href: "/admin/jadwal-pelanggan",
    category: "Operasional",
  },
  { name: "Hari Libur", href: "/admin/hari-libur", category: "Operasional" },
  { name: "Laporan Kendala", href: "/admin/kendala", category: "Operasional" },
  {
    name: "Laporan Bulanan",
    href: "/admin/laporan-bulanan",
    category: "Laporan",
  },
  { name: "Produk", href: "/admin/produk", category: "Toko" },
  {
    name: "Permintaan Produk",
    href: "/admin/permintaan-produk",
    category: "Toko",
  },
  { name: "Mitra Toko", href: "/admin/toko-mitra", category: "Toko" },
  { name: "Kelola Event", href: "/admin/events", category: "Event" },
];

const kategoriNavigasi = [
  "Pelanggan",
  "Operasional",
  "Laporan",
  "Toko",
  "Event",
];

type JenisIkon = "dashboard" | "pelanggan" | "laporan" | "toko" | "event" | "operasional";

const ikonKategori: Record<string, JenisIkon> = {
  Pelanggan: "pelanggan",
  Operasional: "operasional",
  Laporan: "laporan",
  Toko: "toko",
  Event: "event",
};

/** Ikon navigasi admin dengan bentuk garis konsisten pada latar gelap. */
function IkonNavigasi({ jenis }: { jenis: JenisIkon }) {
  const dasar = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" {...dasar}>
      {jenis === "dashboard" && <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>}
      {jenis === "pelanggan" && <>
        <circle cx="9" cy="7" r="3.5" />
        <path d="M2.8 20v-1.5a6.2 6.2 0 0 1 10.7-4.2" />
        <path d="m17.5 12.4.8 1.1 1.4.2-.1 1.4.8 1.1-1 1-.1 1.4-1.4.2-.8 1.1-1.2-.6-1.3.6-.8-1.1-1.4-.2.1-1.4-.8-1.1 1-1 .1-1.4 1.4-.2.8-1.1 1.2.6z" />
        <circle cx="16.9" cy="16.9" r="1.5" />
      </>}
      {jenis === "laporan" && <>
        <path d="M6 2.8h8l4.5 4.5v13.9H6z" />
        <path d="M14 3v5h5M9 12h6M9 15.5h6M9 19h4" />
      </>}
      {jenis === "toko" && <>
        <path d="M3 4h2l2.1 11.2a2 2 0 0 0 2 1.6h8.3a2 2 0 0 0 1.9-1.4L21 9H6" />
        <circle cx="10" cy="20" r="1.2" />
        <circle cx="18" cy="20" r="1.2" />
      </>}
      {jenis === "event" && <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18M7 14h3M14 14h3M7 17.5h3" />
      </>}
      {jenis === "operasional" && <>
        <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
        <path d="m19.4 13.5 1.2 1-.9 2.1-1.5-.2-1.1 1 .1 1.6-2.2.8-.9-1.2h-1.5l-.9 1.2-2.2-.8.1-1.6-1.1-1-1.5.2-.9-2.1 1.2-1v-1.5l-1.2-1 .9-2.1 1.5.2 1.1-1-.1-1.6 2.2-.8.9 1.2h1.5l.9-1.2 2.2.8-.1 1.6 1.1 1 1.5-.2.9 2.1-1.2 1z" />
      </>}
    </svg>
  );
}

/**
 * Daftar menu sidebar admin dengan penanda menu aktif. activeHref null (dipakai
 * sebagai fallback Suspense) berarti belum ada menu yang ditandai aktif.
 */
export function NavLinks({
  activeHref,
  collapsed = false,
}: {
  activeHref: string | null;
  collapsed?: boolean;
}) {
  /** Keadaan buka/tutup pilihan pengguna; hanya berlaku untuk halaman saat ini. */
  const [kategoriManual, setKategoriManual] = useState<
    Record<string, { path: string; terbuka: boolean }>
  >({});
  const [flyoutKategori, setFlyoutKategori] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  /** Menutup flyout rail saat pengguna menekan area di luar sidebar. */
  useEffect(() => {
    if (flyoutKategori === null) return;

    function tutupFlyoutDiLuar(event: Event) {
      const target = event.target;
      if (
        navRef.current &&
        target instanceof Node &&
        !navRef.current.contains(target)
      ) {
        setFlyoutKategori(null);
      }
    }

    document.addEventListener("pointerdown", tutupFlyoutDiLuar);
    return () => document.removeEventListener("pointerdown", tutupFlyoutDiLuar);
  }, [flyoutKategori]);

  const isLinkActive = (href: string) => {
    if (!activeHref) return false;
    if (href === "/admin") {
      return activeHref === "/admin";
    }
    return activeHref === href || activeHref.startsWith(`${href}/`);
  };

  /** Membalik keadaan buka satu kelompok; override manual hanya berlaku di halaman ini. */
  function toggleKategori(kategori: string, sedangTerbuka: boolean) {
    setKategoriManual((sebelumnya) => ({
      ...sebelumnya,
      [kategori]: { path: activeHref ?? "", terbuka: !sedangTerbuka },
    }));
  }

  return (
    <nav ref={navRef} className={`flex-1 py-4 scrollbar-hide ${collapsed ? "overflow-visible px-2" : "overflow-y-auto px-4"}`}>
      <ul className="mb-4 space-y-1">
        <li>
          <Link
            href="/admin"
            aria-current={isLinkActive("/admin") ? "page" : undefined}
            title={collapsed ? "Dashboard" : undefined}
            onClick={() => setFlyoutKategori(null)}
            className={`flex min-h-11 items-center rounded-lg py-2.5 text-sm font-medium transition-colors ${collapsed ? "justify-center px-2" : "px-3"} ${
              isLinkActive("/admin")
                ? "bg-white/10 text-white border-l-2 border-(--hx-accent) rounded-l-none"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <IkonNavigasi jenis="dashboard" />
            {!collapsed && <span className="ml-3">Dashboard</span>}
          </Link>
        </li>
      </ul>
      {kategoriNavigasi.map((kategori) => {
        const itemKategori = adminNavigation.filter(
          (item) => item.category === kategori,
        );
        const adaYangAktif = itemKategori.some((item) => isLinkActive(item.href));
        const manual = kategoriManual[kategori];
        const terbuka =
          manual?.path === (activeHref ?? "") ? manual.terbuka : adaYangAktif;
        return (
          <section key={kategori} className={`relative mb-2 last:mb-0 ${collapsed ? "flex justify-center" : ""}`}>
            <button
              type="button"
              aria-expanded={collapsed ? flyoutKategori === kategori : terbuka}
              aria-label={kategori}
              title={collapsed ? kategori : undefined}
              onClick={() => collapsed
                ? setFlyoutKategori((terbuka) => terbuka === kategori ? null : kategori)
                : toggleKategori(kategori, terbuka)}
              className={`flex min-h-11 cursor-pointer items-center rounded-lg py-2.5 text-left transition-colors ${collapsed ? "w-12 justify-center px-2" : "w-full justify-start gap-3 px-3 text-sm font-semibold"} ${
                adaYangAktif ? "text-white hover:bg-white/10" : "text-slate-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <IkonNavigasi jenis={ikonKategori[kategori]} />
              {!collapsed && <>
                <span>{kategori}</span>
                <span aria-hidden="true" className="ml-auto text-base">{terbuka ? "⌃" : "⌄"}</span>
              </>}
            </button>
            {((collapsed && flyoutKategori === kategori) || (!collapsed && terbuka)) && (
              <ul className={`space-y-1 ${collapsed ? "absolute left-full top-0 z-50 ml-5 w-56 rounded-xl border border-slate-700 bg-[#273142] p-3 shadow-xl" : "pl-2"}`}>
                {collapsed && <li className="mx-3 border-b border-slate-600 px-0 pb-2 pt-1 text-sm font-semibold text-slate-200">{kategori}</li>}
                {itemKategori.map((item) => {
                  const aktif = isLinkActive(item.href);
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        aria-current={aktif ? "page" : undefined}
                        onClick={() => setFlyoutKategori(null)}
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          aktif
                            ? "bg-white/10 text-white border-l-2 border-(--hx-accent) rounded-l-none"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}

/**
 * Sidebar admin yang membaca path sekarang dengan usePathname(), jadi dipasang
 * di bawah <Suspense> di AdminLayoutClient (CONTRIBUTING 8 no. 1).
 */
export default function AdminNav({
  collapsed = false,
}: {
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  return (
    <NavLinks
      activeHref={pathname}
      collapsed={collapsed}
    />
  );
}