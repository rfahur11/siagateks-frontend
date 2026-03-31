"use client";

import { ArrowLeft, Phone, ShieldCheck, UserCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useIsClient } from "@/src/hooks/useIsClient";
import { AUTH_USER_KEY, hasStoredAuthToken } from "@/src/services/api";

interface StoredUser {
  id?: string;
  name?: string;
  phone?: string;
  role?: string;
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

export default function ProfilePage() {
  const router = useRouter();
  const isClient = useIsClient();

  const currentUser = useMemo(() => (isClient ? readStoredUser() : null), [isClient]);
  const hasToken = isClient && hasStoredAuthToken();

  if (!isClient || !hasToken) {
    if (isClient && !hasToken) {
      router.push("/login");
    }
    return (
      <div className="h-screen w-full grid place-items-center bg-slate-50 text-slate-600">
        Mengarahkan ke halaman login...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Profil Saya</h1>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition"
          >
            <ArrowLeft size={16} />
            Kembali ke Dashboard
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-full bg-slate-800 text-white grid place-items-center">
              <UserCircle2 size={28} />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-800">{currentUser?.name || "Operator SiagaTeks"}</p>
              <p className="text-sm text-slate-500">ID: {currentUser?.id || "-"}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Nomor Telepon</p>
              <p className="text-sm font-semibold text-slate-800 inline-flex items-center gap-2">
                <Phone size={14} />
                {currentUser?.phone || "Tidak tersedia"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Peran</p>
              <p className="text-sm font-semibold text-slate-800 inline-flex items-center gap-2">
                <ShieldCheck size={14} />
                {currentUser?.role || "relawan"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
