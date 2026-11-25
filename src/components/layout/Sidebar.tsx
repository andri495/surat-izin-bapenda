'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FilePlus,
  FileText,
  CheckSquare,
  ShieldCheck,
  FileCheck2,
  Archive,
  QrCode,
  BarChart3,
  Users,
  Building2,
  FileCog,
  ScrollText,
  History,
  Settings,
  Database,
} from 'lucide-react';

interface SidebarProps {
  role?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ role = 'PEGAWAI', isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const isRole = (roles: string[]) => roles.includes(role);

  const navItemClass = (href: string) => {
    const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
    return `flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
      isActive
        ? 'bg-bapenda-navy-900 text-white shadow-sm shadow-bapenda-navy-950/20'
        : 'text-slate-600 hover:text-bapenda-navy-900 hover:bg-slate-100'
    }`;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200 overflow-y-auto transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Group 1: Menu Utama */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
              Menu Utama
            </div>
            <nav className="space-y-1">
              <Link href="/dashboard" onClick={onClose} className={navItemClass('/dashboard')}>
                <LayoutDashboard className="w-4 h-4 text-bapenda-navy-600" />
                Dashboard
              </Link>
              <Link href="/pengajuan/baru" onClick={onClose} className={navItemClass('/pengajuan/baru')}>
                <FilePlus className="w-4 h-4 text-amber-600" />
                Ajukan Surat Izin
              </Link>
              <Link href="/pengajuan" onClick={onClose} className={navItemClass('/pengajuan')}>
                <FileText className="w-4 h-4 text-blue-600" />
                Daftar Pengajuan
              </Link>
            </nav>
          </div>

          {/* Group 2: Workflow Persetujuan (Pejabat Struktural Berwenang) */}
          {(isRole(['KEPALA_RUANGAN', 'KEPALA_BIDANG', 'KEPALA_BADAN'])) && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2 flex items-center justify-between">
                <span>Persetujuan Berjenjang</span>
              </div>
              <nav className="space-y-1">
                {(isRole(['KEPALA_RUANGAN'])) && (
                  <Link href="/persetujuan/ruangan" onClick={onClose} className={navItemClass('/persetujuan/ruangan')}>
                    <CheckSquare className="w-4 h-4 text-amber-500" />
                    Persetujuan Ka. Ruangan
                  </Link>
                )}
                {(isRole(['KEPALA_BIDANG'])) && (
                  <Link href="/persetujuan/bidang" onClick={onClose} className={navItemClass('/persetujuan/bidang')}>
                    <ShieldCheck className="w-4 h-4 text-orange-500" />
                    Persetujuan Ka. Bidang
                  </Link>
                )}
                {(isRole(['KEPALA_BADAN'])) && (
                  <Link href="/persetujuan/kaban" onClick={onClose} className={navItemClass('/persetujuan/kaban')}>
                    <FileCheck2 className="w-4 h-4 text-emerald-600" />
                    Pengesahan Ka. Badan
                  </Link>
                )}
                <Link href="/persetujuan/riwayat" onClick={onClose} className={navItemClass('/persetujuan/riwayat')}>
                  <History className="w-4 h-4 text-slate-500" />
                  Riwayat Persetujuan
                </Link>
              </nav>
            </div>
          )}

          {/* Group 3: Dokumen & Arsip */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
              Dokumen & Laporan
            </div>
            <nav className="space-y-1">
              <Link href="/arsip" onClick={onClose} className={navItemClass('/arsip')}>
                <Archive className="w-4 h-4 text-indigo-500" />
                Arsip Surat Resmi
              </Link>
              <Link href="/verifikasi" onClick={onClose} className={navItemClass('/verifikasi')}>
                <QrCode className="w-4 h-4 text-slate-600" />
                Verifikasi QR Code
              </Link>
              <Link href="/laporan" onClick={onClose} className={navItemClass('/laporan')}>
                <BarChart3 className="w-4 h-4 text-teal-600" />
                Rekap Izin Bulanan
              </Link>
            </nav>
          </div>

          {/* Group 4: Administrasi Master (Admin & Kepala Badan) */}
          {(isRole(['ADMIN', 'KEPALA_BADAN'])) && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
                Manajemen Sistem
              </div>
              <nav className="space-y-1">
                <Link
                  href="/admin/siasn"
                  onClick={onClose}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    pathname === '/admin/siasn'
                      ? 'bg-bapenda-navy-900 text-white shadow-sm'
                      : 'bg-cyan-50/70 text-cyan-950 hover:bg-cyan-100 border border-cyan-200/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-cyan-700" />
                    <span>Input SIASN / SSCASN</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded font-black bg-cyan-200 text-cyan-900 uppercase">
                    BKN
                  </span>
                </Link>
                <Link href="/admin/pegawai" onClick={onClose} className={navItemClass('/admin/pegawai')}>
                  <Users className="w-4 h-4 text-blue-500" />
                  Data Pegawai & NIP
                </Link>
                <Link href="/admin/unit-kerja" onClick={onClose} className={navItemClass('/admin/unit-kerja')}>
                  <Building2 className="w-4 h-4 text-emerald-500" />
                  Bidang & Ruangan
                </Link>
                <Link href="/admin/jenis-surat" onClick={onClose} className={navItemClass('/admin/jenis-surat')}>
                  <FileCog className="w-4 h-4 text-amber-500" />
                  Jenis Surat Izin
                </Link>
                <Link href="/admin/template" onClick={onClose} className={navItemClass('/admin/template')}>
                  <ScrollText className="w-4 h-4 text-indigo-500" />
                  Template Surat Dinas
                </Link>
                {isRole(['ADMIN']) && (
                  <Link href="/persetujuan/riwayat" onClick={onClose} className={navItemClass('/persetujuan/riwayat')}>
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                    Riwayat Persetujuan
                  </Link>
                )}
                <Link href="/admin/audit-log" onClick={onClose} className={navItemClass('/admin/audit-log')}>
                  <History className="w-4 h-4 text-rose-500" />
                  Jejak Audit Log
                </Link>
              </nav>
            </div>
          )}

          {/* Group 5: Akun */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
              Akun
            </div>
            <nav className="space-y-1">
              <Link href="/pengaturan" onClick={onClose} className={navItemClass('/pengaturan')}>
                <Settings className="w-4 h-4 text-slate-500" />
                Pengaturan Akun & TTE
              </Link>
            </nav>
          </div>
        </div>

        {/* Agency Footer Card */}
        <div className="p-4 mt-auto">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
            <p className="text-[11px] font-semibold text-slate-800">BAPENDA LAMPUNG</p>
            <p className="text-[10px] text-slate-500">SIPERIZIN Internal v1.0</p>
            <p className="text-[9px] text-amber-700 font-medium mt-1">E-Sign & Workflow Terintegrasi</p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

