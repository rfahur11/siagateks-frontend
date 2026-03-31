"use client";

import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Quote,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { hasStoredAuthToken, loginAPI, validateSessionAPI } from "@/src/services/api";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      if (!hasStoredAuthToken()) {
        if (isMounted) {
          setIsCheckingSession(false);
        }
        return;
      }

      const isValid = await validateSessionAPI();
      if (!isMounted) {
        return;
      }

      if (isValid) {
        router.replace("/");
        return;
      }

      setIsCheckingSession(false);
    };

    void checkSession();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const normalizePhone = (value: string): string => {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "";

    if (digits.startsWith("62")) {
      return `0${digits.slice(2)}`;
    }

    if (digits.startsWith("0")) {
      return digits;
    }

    return `0${digits}`;
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError("");
    setIsLoading(true);

    try {
      const normalizedPhone = normalizePhone(phone);
      await loginAPI(normalizedPhone, password);

      // Keep a small delay to preserve the intended loading feel.
      await new Promise((resolve) => setTimeout(resolve, 1500));
      router.push("/");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Terjadi kesalahan saat login";
      setLoginError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="h-screen w-full grid place-items-center bg-slate-50 text-slate-600">
        Memeriksa sesi login...
      </div>
    );
  }

  return (
    <div className="bg-slate-50 flex h-screen w-screen overflow-hidden text-slate-800">
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-12 xl:p-20">
        <div className="absolute inset-0 login-radar-bg" />

        <div className="z-10 relative">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-red-600 p-2.5 rounded-xl shadow-lg shadow-red-600/20">
              <ShieldAlert className="text-white" size={30} />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-widest uppercase">SiagaTeks</h1>
          </div>

          <h2 className="text-4xl xl:text-5xl font-black text-white leading-tight mb-6">
            Pusat Kendali
            <br />
            <span className="text-blue-500">Taktis &amp; Relawan</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-md leading-relaxed">
            Platform manajemen insiden darurat berbasis kecerdasan buatan untuk merespons laporan warga dengan cepat
            dan terukur.
          </p>
        </div>

        <div className="z-10 relative bg-slate-800/60 p-6 rounded-2xl border border-slate-700/50 backdrop-blur-md max-w-lg">
          <div className="flex gap-4">
            <Quote className="text-slate-600" size={30} />
            <div>
              <p className="text-slate-300 text-sm font-medium leading-relaxed italic mb-3">
                &quot;Setiap detik sangat berharga. Pastikan Anda merespons status kritis dan menugaskan tim relawan
                terdekat dengan penuh tanggung jawab.&quot;
              </p>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Sistem Aktif &amp; Terenkripsi</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 relative">
        <div className="lg:hidden flex items-center gap-2 mb-10">
          <div className="bg-red-600 p-2 rounded-lg">
            <ShieldAlert className="text-white" size={22} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-wider">SIAGATEKS</h1>
        </div>

        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Masuk ke Portal</h2>
            <p className="text-slate-500">Silakan masuk menggunakan nomor handphone yang didaftarkan oleh Administrator.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Nomor Handphone</label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none border-r border-slate-200 pr-3">
                  <span className="text-slate-500 font-bold text-sm">+62</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-16 pr-12 py-3.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                  placeholder="812-3456-7890"
                  required
                />
                <Smartphone className="absolute right-4 text-slate-400" size={20} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Kata Sandi</label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input type="checkbox" className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded cursor-pointer checked:bg-blue-600 checked:border-blue-600 transition-colors" />
                  <Check className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" size={12} />
                </div>
                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-800 transition-colors">Ingat sesi saya</span>
              </label>
              <a href="#" className="text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors">
                Lupa sandi?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex justify-center items-center gap-2 mt-4"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            {loginError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {loginError}
              </div>
            )}
          </form>

          <div className="mt-10 text-center lg:text-left bg-blue-50 p-4 rounded-xl border border-blue-100">
            <p className="text-xs text-blue-800 font-medium leading-relaxed">
              <Info size={14} className="inline mr-1" />
              <strong>Peringatan Keamanan:</strong> Portal ini khusus untuk Admin dan Relawan terdaftar. Jika Anda Warga
              yang ingin melapor, gunakan aplikasi <span className="font-bold text-blue-600">SiagaTeks Mobile</span>.
            </p>
          </div>
        </div>

        <p className="absolute bottom-6 text-xs text-slate-400 font-medium text-center">
          &copy; 2026 SiagaTeks IDCamp. All rights reserved.
        </p>
      </div>
    </div>
  );
}