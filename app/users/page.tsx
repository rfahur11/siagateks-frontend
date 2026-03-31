"use client";

import { ArrowLeft, Pencil, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  AUTH_USER_KEY,
  createUserAPI,
  deleteUserAPI,
  fetchUsersAPI,
  hasStoredAuthToken,
  updateUserAPI,
  updateUserRoleAPI,
} from "@/src/services/api";
import { useIsClient } from "@/src/hooks/useIsClient";
import { CreateUserPayload, UpdateUserPayload, UserAccount, UserRole } from "@/src/types";

interface StoredUser {
  id?: string;
  name?: string;
  phone?: string;
  role?: UserRole;
}

const readStoredUser = (): StoredUser | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = localStorage.getItem(AUTH_USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
};

export default function UserManagementPage() {
  const router = useRouter();
  const isClient = useIsClient();

  const currentUser = useMemo(() => (isClient ? readStoredUser() : null), [isClient]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState<CreateUserPayload>({
    name: "",
    phone: "",
    password: "",
    role: "relawan",
  });
  const [editForm, setEditForm] = useState<UpdateUserPayload>({
    name: "",
    phone: "",
    password: "",
    role: "relawan",
  });

  const canManageUsers = currentUser?.role === "admin";

  const refreshUsers = useCallback(async () => {
    try {
      setLoading(true);
      const nextUsers = await fetchUsersAPI();
      setUsers(nextUsers);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengambil data user");
    } finally {
      setLoading(false);
    }
  }, []);

  const hasToken = isClient && hasStoredAuthToken();

  useEffect(() => {
    if (!isClient) {
      return;
    }

    if (!hasToken) {
      router.push("/login");
      return;
    }

    void refreshUsers();
  }, [hasToken, isClient, refreshUsers, router]);

  if (!isClient || !hasToken) {
    return (
      <div className="h-screen w-full grid place-items-center bg-slate-50 text-slate-600">
        Mengarahkan ke halaman login...
      </div>
    );
  }

  const handleCreateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canManageUsers) return;

    try {
      setSubmitting(true);
      await createUserAPI(createForm);
      setCreateForm({ name: "", phone: "", password: "", role: "relawan" });
      await refreshUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat user");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (user: UserAccount) => {
    setEditingUserId(user.id);
    setEditForm({
      name: user.name,
      phone: user.phone,
      role: user.role,
      password: "",
    });
  };

  const handleUpdateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingUserId || !canManageUsers) return;

    try {
      setSubmitting(true);
      await updateUserAPI(editingUserId, editForm);
      setEditingUserId(null);
      await refreshUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    if (!canManageUsers) return;

    try {
      await updateUserRoleAPI(userId, role);
      await refreshUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui role");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!canManageUsers) return;

    const confirmed = window.confirm("Yakin ingin menghapus user ini?");
    if (!confirmed) return;

    try {
      await deleteUserAPI(userId);
      await refreshUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus user");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 inline-flex items-center gap-2">
              <Users size={22} />
              Manajemen User
            </h1>
            <p className="text-sm text-slate-500 mt-1">Kelola akun operator dan relawan pada sistem SiagaTeks</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition"
          >
            <ArrowLeft size={16} />
            Kembali ke Dashboard
          </button>
        </div>

        {!canManageUsers ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">
            Hanya role admin yang dapat melakukan CRUD user. Akun Anda saat ini: <strong>{currentUser?.role || "unknown"}</strong>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>
        ) : null}

        <form onSubmit={handleCreateUser} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-800 inline-flex items-center gap-2">
            <Plus size={16} />
            Tambah User
          </h2>
          <div className="grid md:grid-cols-4 gap-3">
            <input
              value={createForm.name}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Nama"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 placeholder:text-slate-400"
              required
              disabled={!canManageUsers || submitting}
            />
            <input
              value={createForm.phone}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, phone: event.target.value }))}
              placeholder="No. Telepon"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 placeholder:text-slate-400"
              required
              disabled={!canManageUsers || submitting}
            />
            <input
              value={createForm.password}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, password: event.target.value }))}
              placeholder="Password"
              type="password"
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 placeholder:text-slate-400"
              required
              disabled={!canManageUsers || submitting}
            />
            <select
              value={createForm.role}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, role: event.target.value as UserRole }))}
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800"
              disabled={!canManageUsers || submitting}
            >
              <option value="admin">admin</option>
              <option value="relawan">relawan</option>
              <option value="warga">warga</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={!canManageUsers || submitting}
            className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-semibold disabled:opacity-50"
          >
            Simpan User
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-800">Daftar User</p>
            <span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {users.length} user
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Nama</th>
                  <th className="text-left px-5 py-3 font-semibold">Telepon</th>
                  <th className="text-left px-5 py-3 font-semibold">Role</th>
                  <th className="text-left px-5 py-3 font-semibold">Status</th>
                  <th className="text-left px-5 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      Memuat data user...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      Belum ada data user.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id || user.phone || "current-user"} className="border-t border-slate-100">
                      <td className="px-5 py-3 font-medium text-slate-800">{user.name || "Tanpa nama"}</td>
                      <td className="px-5 py-3 text-slate-700">{user.phone || "-"}</td>
                      <td className="px-5 py-3 text-slate-700">
                        <select
                          value={user.role}
                          onChange={(event) => void handleRoleChange(user.id, event.target.value as UserRole)}
                          className="px-2 py-1 rounded-md border border-slate-200 text-xs bg-white text-slate-800"
                          disabled={!canManageUsers}
                        >
                          <option value="admin">admin</option>
                          <option value="relawan">relawan</option>
                          <option value="warga">warga</option>
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                          <ShieldCheck size={12} />
                          Aktif
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(user)}
                            disabled={!canManageUsers}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md border border-slate-200 hover:bg-slate-100 disabled:opacity-50"
                          >
                            <Pencil size={12} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteUser(user.id)}
                            disabled={!canManageUsers}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={12} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {editingUserId ? (
          <form onSubmit={handleUpdateUser} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-800">Edit User</h2>
            <div className="grid md:grid-cols-4 gap-3">
              <input
                value={editForm.name || ""}
                onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Nama"
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 placeholder:text-slate-400"
                disabled={!canManageUsers || submitting}
              />
              <input
                value={editForm.phone || ""}
                onChange={(event) => setEditForm((prev) => ({ ...prev, phone: event.target.value }))}
                placeholder="No. Telepon"
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 placeholder:text-slate-400"
                disabled={!canManageUsers || submitting}
              />
              <input
                value={editForm.password || ""}
                onChange={(event) => setEditForm((prev) => ({ ...prev, password: event.target.value }))}
                placeholder="Password baru (opsional)"
                type="password"
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 placeholder:text-slate-400"
                disabled={!canManageUsers || submitting}
              />
              <select
                value={editForm.role || "relawan"}
                onChange={(event) => setEditForm((prev) => ({ ...prev, role: event.target.value as UserRole }))}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-800"
                disabled={!canManageUsers || submitting}
              >
                <option value="admin">admin</option>
                <option value="relawan">relawan</option>
                <option value="warga">warga</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={!canManageUsers || submitting}
                className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-semibold disabled:opacity-50"
              >
                Simpan Perubahan
              </button>
              <button
                type="button"
                onClick={() => setEditingUserId(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm"
              >
                Batal
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
