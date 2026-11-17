'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QrCode, Search, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function VerificationSearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/verifikasi/${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl p-6 sm:p-8 text-center">
        {/* Emblem */}
        <div className="w-16 h-16 rounded-2xl bg-bapenda-navy-900 border border-amber-400/40 text-amber-400 flex items-center justify-center font-serif text-2xl font-bold mx-auto mb-4 shadow-md">
          SIP
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Portal Verifikasi Keaslian Dokumen
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Badan Pendapatan Daerah (BAPENDA) Provinsi Lampung
        </p>

        <p className="text-xs text-slate-600 mt-4 leading-relaxed bg-amber-50/70 p-3 rounded-xl border border-amber-200 text-left">
          Verifikasi keabsahan surat izin dinas secara online. Setiap dokumen resmi yang diterbitkan dilengkapi tanda tangan elektronik bersertifikat BSrE dan kode QR unik anti-pemalsuan.
        </p>

        <form onSubmit={handleSearch} className="mt-6 space-y-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <QrCode className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Masukkan Kode Verifikasi atau Nomor Dokumen..."
              className="w-full pl-9 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Periksa Keaslian Dokumen</span>
          </button>
        </form>

        <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <span>SIPERIZIN v1.0 • BAPENDA Lampung</span>
          <Link href="/login" className="font-semibold text-bapenda-navy-800 hover:underline">
            Login Pegawai
          </Link>
        </div>
      </div>
    </div>
  );
}

