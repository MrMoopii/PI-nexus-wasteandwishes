"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import AdminNav, { NavLinks } from "./AdminNav";

interface User {
  name?: string | null;
  email?: string | null;
  peran?: string;
}

const THEME_EVENT = "admin-theme-change";

function subscribeToTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot() {
  return window.localStorage.getItem("admin-theme") === "dark";
}

export default function AdminLayoutClient({
  children,
  initialDarkMode,
}: {
  children: React.ReactNode;
  initialDarkMode: boolean;
}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const darkMode = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    () => initialDarkMode,
  );

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("admin-theme");
    if (storedTheme === "dark" || storedTheme === "light") {
      document.cookie = `admin-theme=${storedTheme}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute("data-admin-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-admin-theme");
    }
  }, [darkMode]);

  function toggleTheme() {
    const next = !darkMode;
    window.localStorage.setItem("admin-theme", next ? "dark" : "light");
    document.cookie = `admin-theme=${next ? "dark" : "light"}; Path=/; Max-Age=31536000; SameSite=Lax`;
    if (next) {
      document.documentElement.setAttribute("data-admin-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-admin-theme");
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) throw new Error("Not authenticated");
        return res.json();
      })
      .then((data) => {
        if (data.user?.peran !== "admin") router.push("/auth/login");
        else setUser(data.user);
      })
      .catch(() => router.push("/auth/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div
        className={`admin-shell flex min-h-screen items-center justify-center ${darkMode ? "admin-theme-dark" : "bg-[#f4f5f7]"}`}
        data-theme={darkMode ? "dark" : "light"}
      >
        <div
          className={`h-10 w-10 animate-pulse rounded-full border-2 ${darkMode ? "border-blue-300/30 border-t-blue-300" : "border-blue-600/30 border-t-blue-600"}`}
        />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div
      className={`admin-shell flex h-screen overflow-hidden font-(family-name:--font-plus-jakarta-sans) ${darkMode ? "admin-theme-dark" : "bg-[#f4f5f7]"}`}
      data-theme={darkMode ? "dark" : "light"}
    >
      <aside className={`admin-sidebar relative flex shrink-0 flex-col bg-[#273142] text-slate-300 transition-[width] duration-200 ${sidebarCollapsed ? "w-20" : "w-64"}`}>
        <div className={`flex h-18 shrink-0 items-center ${sidebarCollapsed ? "justify-center px-2" : "gap-3 px-4"}`}>
          <Image
            src="/icon/waste-and-wishes-logo.png"
            alt="Waste and Wishes"
            width={sidebarCollapsed ? 30 : 36}
            height={sidebarCollapsed ? 30 : 36}
            className={`${sidebarCollapsed ? "h-[30px] w-[30px]" : "h-9 w-9"} shrink-0 object-contain`}
            priority
          />
          {!sidebarCollapsed && <span className="admin-brand min-w-0 truncate text-lg font-semibold text-white">
            Waste & Wishes
          </span>}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            aria-label={sidebarCollapsed ? "Perlebar navigasi" : "Ciutkan navigasi"}
            title={sidebarCollapsed ? "Perlebar navigasi" : "Ciutkan navigasi"}
            aria-expanded={!sidebarCollapsed}
            className={`absolute left-full top-9 z-30 ml-3 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full shadow-lg ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 ${
              darkMode
                ? "bg-[#273142] text-white ring-slate-500/40 hover:bg-[#1d2736]"
                : "bg-white text-[#273142] ring-slate-300 hover:bg-slate-100"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {sidebarCollapsed ? <>
                <path d="m3 3 4.5 5L3 13" />
                <path d="m8.5 3 4.5 5-4.5 5" />
              </> : <>
                <path d="m13 3-4.5 5 4.5 5" />
                <path d="m7.5 3-4.5 5 4.5 5" />
              </>}
            </svg>
          </button>
        </div>

        <Suspense fallback={<NavLinks activeHref={null} collapsed={sidebarCollapsed} />}>
          <AdminNav
            key={sidebarCollapsed ? "collapsed" : "expanded"}
            collapsed={sidebarCollapsed}
          />
        </Suspense>

        <div className={`border-t border-slate-700/50 p-4 ${sidebarCollapsed ? "px-2" : ""}`}>
          <div className={`flex items-center rounded-lg p-2 ${sidebarCollapsed ? "justify-center" : "gap-3"}`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
              {(user.name || user.email || "A").slice(0, 2).toUpperCase()}
            </span>
            {!sidebarCollapsed && <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {user.name || user.email}
              </p>
              <p className="text-xs text-slate-400 capitalize">{user.peran}</p>
            </div>}
          </div>
          <Link
            href="/admin/logout"
            aria-label="Keluar"
            title={sidebarCollapsed ? "Keluar" : undefined}
            className={`mt-2 flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-red-500/10 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 ${sidebarCollapsed ? "justify-center" : "gap-3"}`}
          >
            <span aria-hidden="true">↪</span>
            {!sidebarCollapsed && "Keluar"}
          </Link>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header
          className={`admin-header flex h-18 shrink-0 items-center justify-end gap-5 border-b px-6 shadow-sm z-10 transition-colors ${darkMode ? "border-slate-700 bg-gray-900" : "border-slate-100 bg-white"}`}
        >
          <div className="flex items-center gap-5 text-slate-500">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkMode ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
              title={darkMode ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
              aria-pressed={darkMode}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-xl transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <span aria-hidden="true">{darkMode ? "☀" : "☾"}</span>
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white ml-2">
              {(user.name || user.email || "A").slice(0, 2).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
