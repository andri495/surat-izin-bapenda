'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield,
  Lock,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  LogIn,
  Building,
  Mail,
  CreditCard,
  Briefcase,
  Phone,
  Sparkles,
} from 'lucide-react';
import { setStoredToken } from '@/lib/clientAuth';

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Login states
  const [username, setUsername] = useState('pegawai');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Register states
  const [regName, setRegName] = useState('');
  const [regNip, setRegNip] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regGender, setRegGender] = useState('L');
  const [regRank, setRegRank] = useState('Penata Muda (III/a)');
  const [regPosition, setRegPosition] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDeptId, setRegDeptId] = useState('');
  const [regRoomId, setRegRoomId] = useState('');

  // Reference departments & rooms
  const [departments, setDepartments] = useState<any[]>([]);

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const res = await fetch('/api/admin/departments');
        if (res.ok) {
          const json = await res.json();
          setDepartments(json.data || []);
          if (json.data?.length > 0) {
            setRegDeptId(json.data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load departments for registration:', err);
      }
    }
    fetchDepartments();
  }, []);

  const selectedDepartment = departments.find((d) => d.id === regDeptId);
  const availableRooms = selectedDepartment?.rooms || [];

  useEffect(() => {
    if (availableRooms.length > 0) {
      setRegRoomId(availableRooms[0].id);
    } else {
      setRegRoomId('');
    }
  }, [regDeptId]);

  const demoPresets = [
    { label: 'Pegawai (Pemohon)', user: 'pegawai', pass: 'password123', role: 'Pegawai' },
    { label: 'Kepala Ruangan', user: 'karuangan', pass: 'password123', role: 'Ka. Seksi' },
    { label: 'Kepala Bidang', user: 'kabid', pass: 'password123', role: 'Ka. Bidang' },
    { label: 'Kepala Badan (TTE)', user: 'kaban', pass: 'password123', role: 'Ka. Badan' },
    { label: 'Administrator', user: 'admin', pass: 'admin123', role: 'Admin' },
  ];

  const doLogin = async (targetUser: string, targetPass: string) => {
    setError(null);
    setSuccessMsg(null);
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (regPassword !== regConfirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok dengan kata sandi.');
      return;
    }

    if (regPassword.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          nip: regNip,
          username: regUsername,
          email: regEmail,
          password: regPassword,
          gender: regGender,
          rank: regRank,
          position: regPosition || 'Staf Pelaksana',
          phone: regPhone || null,
          departmentId: regDeptId || null,
          roomId: regRoomId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Pendaftaran gagal');
      }

      if (data.token) {
        setStoredToken(data.token);
        localStorage.setItem('siperizin_user', JSON.stringify(data.user));
      }

      setSuccessMsg('Akun pegawai berhasil didaftarkan! Mengalihkan ke dashboard...');
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1000);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSelectPreset = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    doLogin(u, p);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-bapenda-navy-950 via-bapenda-navy-900 to-slate-900 flex flex-col justify-center items-center px-4 py-10">
      {/* Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className={`w-full ${activeTab === 'register' ? 'max-w-2xl' : 'max-w-md'} relative z-10 transition-all duration-300`}>
        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center px-5 py-3 rounded-2xl bg-white shadow-xl mb-3 border border-white/60">
            <img
              src="/images/logo-bapenda.jpg"
              alt="Logo BAPENDA Provinsi Lampung"
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            SIPERIZIN BAPENDA
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
            Sistem Informasi Pengelolaan Perizinan Internal
          </p>
          <div className="inline-block mt-2 px-3 py-1 bg-amber-500/20 border border-amber-400/40 rounded-full text-[11px] font-semibold text-amber-300">
            Badan Pendapatan Daerah Provinsi Lampung
          </div>
        </div>

        {/* Card Form */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-slate-100">
          {/* Top Tab Switcher */}
          <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
                activeTab === 'login'
                  ? 'bg-bapenda-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk (Login)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
                activeTab === 'register'
                  ? 'bg-bapenda-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Daftar Akun Pegawai</span>
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* =========================================================================
              TAB 1: LOGIN FORM
             ========================================================================= */}
          {activeTab === 'login' && (
            <div>
              <div className="mb-5 text-center">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">Masuk ke Akun Anda</h2>
                <p className="text-xs text-slate-500">
                  Gunakan Username, Email, atau NIP pegawai BAPENDA
                </p>
              </div>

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
                      placeholder="Masukkan username atau 18 digit NIP"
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

              {/* Link to Register */}
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('register');
                    setError(null);
                  }}
                  className="text-xs text-bapenda-navy-800 hover:underline font-semibold"
                >
                  Belum punya akun pegawai? <strong>Daftar Akun Baru Sekarang</strong> →
                </button>
              </div>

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
          )}

          {/* =========================================================================
              TAB 2: REGISTER FORM (BUAT AKUN PEGAWAI BARU)
             ========================================================================= */}
          {activeTab === 'register' && (
            <div>
              <div className="mb-5 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-[11px] font-bold border border-amber-200 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>REGISTRASI MANDIRI PEGAWAI BAPENDA</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Formulir Pembuatan Akun Baru
                </h2>
                <p className="text-xs text-slate-500">
                  Lengkapi data identitas kedinasan untuk mendapatkan hak akses pemohon izin
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                {/* Section 1: Identitas Pribadi & NIP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Lengkap & Gelar <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Contoh: Bambang Irawan, S.E."
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      NIP (Nomor Induk Pegawai) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={regNip}
                        onChange={(e) => setRegNip(e.target.value)}
                        placeholder="Contoh: 199308122019031005"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Akun Login */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username Sistem <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <span className="text-xs font-bold font-mono">@</span>
                      </div>
                      <input
                        type="text"
                        required
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                        placeholder="Contoh: bambang"
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Kedinasan / Aktif <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Contoh: bambang@lampungprov.go.id"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Sandi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kata Sandi (Min. 6 Karakter) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ulangi Kata Sandi <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type="password"
                        required
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Ketik ulang kata sandi"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Pangkat, Jabatan, Jenis Kelamin */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Jenis Kelamin
                    </label>
                    <select
                      value={regGender}
                      onChange={(e) => setRegGender(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
                    >
                      <option value="L">Laki-laki (L)</option>
                      <option value="P">Perempuan (P)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pangkat & Golongan
                    </label>
                    <select
                      value={regRank}
                      onChange={(e) => setRegRank(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
                    >
                      <option value="Pengatur Muda (II/a)">Pengatur Muda (II/a)</option>
                      <option value="Pengatur Muda Tk. I (II/b)">Pengatur Muda Tk. I (II/b)</option>
                      <option value="Pengatur (II/c)">Pengatur (II/c)</option>
                      <option value="Pengatur Tk. I (II/d)">Pengatur Tk. I (II/d)</option>
                      <option value="Penata Muda (III/a)">Penata Muda (III/a)</option>
                      <option value="Penata Muda Tk. I (III/b)">Penata Muda Tk. I (III/b)</option>
                      <option value="Penata (III/c)">Penata (III/c)</option>
                      <option value="Penata Tk. I (III/d)">Penata Tk. I (III/d)</option>
                      <option value="Pembina (IV/a)">Pembina (IV/a)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Jabatan Kedinasan
                    </label>
                    <input
                      type="text"
                      value={regPosition}
                      onChange={(e) => setRegPosition(e.target.value)}
                      placeholder="Contoh: Pelaksana Pajak"
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
                    />
                  </div>
                </div>

                {/* Section 5: Bidang & Ruangan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Bidang / Unit Kerja BAPENDA <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={regDeptId}
                      onChange={(e) => setRegDeptId(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ruangan / Seksi / Subbagian
                    </label>
                    <select
                      value={regRoomId}
                      onChange={(e) => setRegRoomId(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
                    >
                      {availableRooms.length === 0 ? (
                        <option value="">(Tidak ada ruangan khusus)</option>
                      ) : (
                        availableRooms.map((r: any) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                {/* Submit Register Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-3 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {loading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Daftar & Langsung Masuk ke SIPERIZIN</span>
                    </>
                  )}
                </button>
              </form>

              {/* Back to Login link */}
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    setError(null);
                  }}
                  className="text-xs text-bapenda-navy-800 hover:underline font-semibold"
                >
                  ← Sudah memiliki akun? <strong>Kembali ke Halaman Masuk</strong>
                </button>
              </div>
            </div>
          )}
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
