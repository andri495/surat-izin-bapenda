'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserCheck, ChevronDown, Check, Shield } from 'lucide-react';
import { setStoredToken } from '@/lib/clientAuth';

interface QuickRoleSwitcherProps {
  currentUsername?: string;
}

export function QuickRoleSwitcher({ currentUsername }: QuickRoleSwitcherProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { username: 'pegawai', role: 'Pemohon / Pegawai', name: 'Rian Pratama, S.Kom.', badge: 'Pegawai' },
    { username: 'karuangan', role: 'Kepala Ruangan / Seksi', name: 'Dra. Hj. Siti Rahmawati, M.M.', badge: 'Ka. Ruangan' },
    { username: 'kabid', role: 'Kepala Bidang Pajak', name: 'H. Ahmad Fauzi, S.E., M.Si.', badge: 'Ka. Bidang' },
    { username: 'kaban', role: 'Kepala Badan (TTE)', name: 'Dr. Ir. H. Slamet Riadi, M.M.', badge: 'Ka. Badan' },
    { username: 'admin', role: 'Administrator Master', name: 'Admin SIPERIZIN', badge: 'Admin' },
  ];

  const handleSwitch = async (username: string) => {
    if (username === currentUsername) {
      setIsOpen(false);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          setStoredToken(data.token);
          localStorage.setItem('siperizin_user', JSON.stringify(data.user));
        }
        setIsOpen(false);
        window.location.reload();
      } else {
        alert('Gagal beralih akun');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan koneksi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 border border-amber-300 transition-colors"
        title="Ganti peran pengguna untuk simulasi pengujian alur persetujuan"
      >
        <Shield className="w-3.5 h-3.5 text-amber-600" />
        <span className="hidden md:inline font-semibold text-amber-800">Simulasi Role:</span>
        <span className="font-semibold text-amber-950 uppercase">{currentUsername || 'Pilih'}</span>
        <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-1.5 border-b border-slate-100 mb-1">
            <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-bapenda-navy-700" />
              Pilih Akun Simulasi Alur:
            </p>
            <p className="text-[11px] text-slate-500">
              Uji alur persetujuan berjenjang langsung tanpa login ulang.
            </p>
          </div>

          <div className="space-y-0.5 px-1.5">
            {demoAccounts.map((acc) => {
              const isCurrent = acc.username === currentUsername;
              return (
                <button
                  key={acc.username}
                  onClick={() => handleSwitch(acc.username)}
                  disabled={loading}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                    isCurrent
                      ? 'bg-bapenda-navy-50 text-bapenda-navy-900 font-semibold'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900">{acc.badge}</span>
                      <span className="text-[10px] text-slate-400 font-mono">(@{acc.username})</span>
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">{acc.name}</div>
                  </div>
                  {isCurrent && <Check className="w-4 h-4 text-bapenda-navy-700 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default QuickRoleSwitcher;

