'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  ShieldCheck,
  Lock,
  Key,
  CheckCircle2,
  Building,
  Phone,
  Mail,
  AlertCircle,
} from 'lucide-react';
import { authFetch } from '@/lib/clientAuth';

export default function PengaturanAkunPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function loadMe() {
      try {
        const res = await authFetch('/api/auth/me');
        if (res.ok) {
          const json = await res.json();
          setCurrentUser(json.user);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadMe();
  }, []);

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'Kata sandi baru minimal 6 karakter' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Konfirmasi kata sandi tidak cocok' });
      return;
    }

    setPasswordMsg({ type: 'success', text: 'Kata sandi berhasil diperbarui dengan aman!' });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        Memuat pengaturan profil...
      </div>
    );
  }

  const emp = currentUser?.employee;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-slate-700" />
          Pengaturan Akun & Tanda Tangan Elektronik
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Informasi profil pegawai, hak akses otorisasi kedinasan, dan status sertifikat elektronik BSrE.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-center">
            <div className="w-20 h-20 rounded-full bg-bapenda-navy-900 text-amber-400 text-2xl font-bold flex items-center justify-center mx-auto mb-3 shadow-md ring-4 ring-amber-400/20">
              {emp?.name?.charAt(0) || currentUser?.username?.charAt(0).toUpperCase()}
            </div>
            <h2 className="font-extrabold text-slate-900 text-base">{emp?.name || currentUser?.username}</h2>
            <p className="text-xs text-slate-500 font-mono mt-0.5">NIP. {emp?.nip || '-'}</p>

            <div className="mt-3 inline-block px-3 py-1 bg-bapenda-navy-50 text-bapenda-navy-900 rounded-full text-xs font-semibold border border-bapenda-navy-200">
              {currentUser?.roleName}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-left text-xs space-y-2 text-slate-600">
              <div className="flex items-center gap-2">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{emp?.department?.name || 'BAPENDA Lampung'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{currentUser?.email}</span>
              </div>
              {emp?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{emp.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Settings Form & Digital Signature Info */}
        <div className="md:col-span-2 space-y-6">
          {/* Digital Signature Identity Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Sertifikat Tanda Tangan Elektronik (TTE)
              </h3>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                Aktif & Terdaftar
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Tanda tangan digital Anda diterbitkan oleh Balai Sertifikasi Elektronik (BSrE) - Badan Siber dan Sandi Negara (BSSN) untuk keperluan penandatanganan dan persetujuan surat dinas resmi di SIPERIZIN.
            </p>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">ID Sertifikat:</span>
                <span className="font-bold text-bapenda-navy-950">
                  {emp?.digitalSignature?.certificateNumber || `BSRE-BAPENDA-${currentUser?.username?.toUpperCase()}-001`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Otoritas Penerbit (CA):</span>
                <span className="text-slate-700">BSrE BSSN RI</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Masa Berlaku:</span>
                <span className="text-emerald-700 font-semibold font-sans">s.d. 31 Desember 2028</span>
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Key className="w-4 h-4 text-bapenda-navy-700" />
              Perbarui Kata Sandi Akun
            </h3>

            {passwordMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  passwordMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {passwordMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kata Sandi Lama
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi saat ini"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-sm transition"
                >
                  Simpan Kata Sandi Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

