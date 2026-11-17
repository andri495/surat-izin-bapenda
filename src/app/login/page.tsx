'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, User, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { setStoredToken } from '@/lib/clientAuth';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('pegawai');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const demoPresets = [
    { label: 'Pegawai (Pemohon)', user: 'pegawai', pass: 'password123', role: 'Pegawai' },
    { label: 'Kepala Ruangan', user: 'karuangan', pass: 'password123', role: 'Ka. Seksi' },
    { label: 'Kepala Bidang', user: 'kabid', pass: 'password123', role: 'Ka. Bidang' },
    { label: 'Kepala Badan (TTE)', user: 'kaban', pass: 'password123', role: 'Ka. Badan' },
    { label: 'Administrator', user: 'admin', pass: 'admin123', role: 'Admin' },
  ];

  const doLogin = async (targetUser: string, targetPass: string) => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: targetUser, password: targetPass }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login gagal');
      }

      if (data.token) {
        setStoredToken(data.token);
        localStorage.setItem('siperizin_user', JSON.stringify(data.user));
      }

      window.location.href = '/dashboard';
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    doLogin(username, password);
  };

  const handleSelectPreset = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    doLogin(u, p);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-bapenda-navy-950 via-bapenda-navy-900 to-slate-900 flex flex-col justify-center items-center px-4 py-8">
      {/* Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-amber-400/30 text-amber-400 mb-4 shadow-xl">
            <span className="font-serif font-black text-2xl tracking-wider text-amber-300">SIP</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            SIPERIZIN BAPENDA
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
            Sistem Informasi Pengelolaan Perizinan Internal
          </p>
          <div className="inline-block mt-2 px-3 py-1 bg-amber-500/20 border border-amber-400/40 rounded-full text-[11px] font-semibold text-amber-300">
            Pemerintah Provinsi Lampung
          </div>
        </div>

        {/* Card Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 border border-slate-100">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-bold text-slate-900">Masuk ke Sistem</h2>
            <p className="text-xs text-slate-500">Gunakan akun kedinasan BAPENDA Lampung</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Username / Email / NIP
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username atau NIP"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kata Sandi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 active:bg-bapenda-navy-950 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Masuk Aplikasi</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Selector */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              Pilih Akun Cepat Pengujian Alur:
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {demoPresets.map((preset) => (
                <button
                  key={preset.user}
                  type="button"
                  onClick={() => handleSelectPreset(preset.user, preset.pass)}
                  className={`text-left p-2 rounded-lg border text-[11px] transition ${
                    username === preset.user
                      ? 'bg-amber-50/70 border-amber-300 text-amber-900 font-semibold'
                      : 'bg-slate-50/80 border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="font-semibold">{preset.role}</div>
                  <div className="text-[10px] text-slate-400 font-mono">@{preset.user}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center mt-6 text-xs text-slate-400">
          <p>© 2026 Badan Pendapatan Daerah Provinsi Lampung.</p>
          <p className="text-[10px] text-slate-500 mt-1">
            Dilengkapi Sertifikat Digital BSrE BSSN & QR Code Anti-Manipulasi.
          </p>
        </div>
      </div>
    </div>
  );
}

