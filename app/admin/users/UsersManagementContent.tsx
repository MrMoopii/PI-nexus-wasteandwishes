"use client";

import { useState, useEffect } from "react";
import { TabelPengguna } from "./_components/tabel-pengguna";
import { FormEditPengguna } from "./_components/form-edit-pengguna";
import { RingkasanPengguna } from "./_components/ringkasan-pengguna";
import type { User, UserStats } from "./_components/tipe-pengguna";

/** Halaman admin Data Pengguna: cari, filter peran, ubah, dan hapus pengguna lewat API admin. */
export default function UsersManagementContent() {
  const [userList, setUserList] = useState<User[]>([]);
  const [stats, setStats] = useState<UserStats>({
    total: 0,
    adminCount: 0,
    subscribedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [menuUserId, setMenuUserId] = useState<number | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [gagalMuat, setGagalMuat] = useState(false);
  const [memuat, setMemuat] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setMemuat(true);
        setGagalMuat(false);
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (role) params.set("role", role);

        const [usersRes, statsRes] = await Promise.all([
          fetch(`/api/admin/users?${params}`, { signal: controller.signal }),
          fetch("/api/admin/users/stats", { signal: controller.signal }),
        ]);

        if (!usersRes.ok || !statsRes.ok)
          throw new Error("Data pengguna gagal dimuat");
        const usersData = await usersRes.json();
        const statsData = await statsRes.json();
        setUserList(usersData.users || []);
        setStats(statsData);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching data:", error);
          setGagalMuat(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setMemuat(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [search, role]);

  async function saveUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    setActionError("");
    try {
      const response = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaPelanggan: editingUser.namaPelanggan,
          username: editingUser.username,
          email: editingUser.email,
          peran: editingUser.peran,
        }),
      });
      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Gagal menyimpan perubahan.",
        );
      setUserList((current) =>
        current.map((user) =>
          user.id === editingUser.id ? editingUser : user,
        ),
      );
      setEditingUser(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Gagal menyimpan perubahan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteUser(user: User) {
    if (
      !window.confirm(
        `Hapus pengguna ${user.namaPelanggan}? Tindakan ini tidak dapat dibatalkan.`,
      )
    )
      return;
    setActionError("");
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Gagal menghapus pengguna.",
        );
      setUserList((current) => current.filter((item) => item.id !== user.id));
      const statsResponse = await fetch("/api/admin/users/stats");
      if (statsResponse.ok) setStats(await statsResponse.json());
      setMenuUserId(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Gagal menghapus pengguna.",
      );
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="font-(family-name:--font-plus-jakarta-sans)">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Data Pengguna</h1>
        <p className="text-gray-600 mt-1">Kelola semua pengguna aplikasi</p>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Cari berdasarkan nama atau email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-colors pr-24"
            />
            <span
              aria-live="polite"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400"
            >
              Memuat...
            </span>
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full cursor-pointer md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-colors"
          >
            <option value="">Semua Peran</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {actionError && (
          <p
            role="alert"
            className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700"
          >
            {actionError}
          </p>
        )}
        <TabelPengguna
          userList={userList}
          memuat={memuat}
          gagalMuat={gagalMuat}
          menuUserId={menuUserId}
          onUbahMenu={setMenuUserId}
          onEdit={(user) => {
            setEditingUser({ ...user });
            setMenuUserId(null);
          }}
          onHapus={(user) => void deleteUser(user)}
        />
      </div>

      {editingUser && (
        <FormEditPengguna
          editingUser={editingUser}
          actionError={actionError}
          saving={saving}
          onUbah={setEditingUser}
          onSimpan={saveUser}
          onTutup={() => setEditingUser(null)}
          onBatal={() => {
            setEditingUser(null);
            setActionError("");
          }}
        />
      )}

      <RingkasanPengguna stats={stats} />
    </div>
  );
}
