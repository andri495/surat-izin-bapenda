'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  FilePlus,
  ArrowRight,
  ShieldAlert,
  Archive,
  BarChart2,
  Building,
  Users,
  Search,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestSearch, setRequestSearch] = useState('');
  const [requestStatus, setRequestStatus] = useState('ALL');

  useEffect(() => {
    async function loadData() {
      try {
        const [meRes, reqRes] = await Promise.all([
          authFetch('/api/auth/me'),
          authFetch('/api/requests?limit=100'),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          setCurrentUser(meData.user);
        }

        if (reqRes.ok) {
          const reqData = await reqRes.json();
          setRequests(reqData.data || []);
        }
      } catch (err) {
        console.error('Failed loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const role = currentUser?.role || 'PEGAWAI';
  const filteredDashboardRequests = requests.filter((request) => {
    const query = requestSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      [request.requestNumber, request.employee?.name, request.employee?.nip, request.letterType?.name]
        .some((value) => String(value || '').toLowerCase().includes(query));
    return matchesSearch && (requestStatus === 'ALL' || request.status === requestStatus);
  });

  // Metrics computation
  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status.startsWith('MENUNGGU_')).length;
  const approvedCount = requests.filter((r) => r.status === 'DISETUJUI').length;
  const rejectedCount = requests.filter((r) => r.status === 'DITOLAK').length;
  const revisionCount = requests.filter((r) => r.status === 'PERLU_REVISI').length;

  const pendingRuangan = requests.filter((r) => r.status === 'MENUNGGU_KEPALA_RUANGAN').length;
  const pendingBidang = requests.filter((r) => r.status === 'MENUNGGU_KEPALA_BIDANG').length;
  const pendingKaban = requests.filter((r) => r.status === 'MENUNGGU_KEPALA_BADAN').length;

  // Monthly stats (current month)
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const thisMonthRequests = requests.filter((r) => {
    const s = new Date(r.startDate);
    const e = new Date(r.endDate);
    return (
      (s.getMonth() === currentMonth && s.getFullYear() === currentYear) ||
      (e.getMonth() === currentMonth && e.getFullYear() === currentYear)
    );
  });

  const uniqueEmpsThisMonth = new Set(thisMonthRequests.map((r) => r.employeeId)).size;
  const totalDaysThisMonth = thisMonthRequests.reduce((acc, r) => acc + (r.durationDays || 0), 0);
  const approvedThisMonth = thisMonthRequests.filter((r) => r.status === 'DISETUJUI').length;
  const pendingThisMonth = thisMonthRequests.filter((r) => r.status.startsWith('MENUNGGU_')).length;

  return (
    <div className="space-y-6">
      {/* Top Banner Greeting */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-bapenda-navy-950 via-bapenda-navy-900 to-bapenda-navy-800 p-6 sm:p-8 text-white shadow-lg border border-amber-500/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold mb-2">
              <span>SIPERIZIN BAPENDA PROVINSI LAMPUNG</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
              Selamat Datang, {currentUser?.employee?.name || currentUser?.username || 'Pegawai'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              {currentUser?.employee?.position || 'Pengelola Perizinan Kedinasan'} • {currentUser?.employee?.department?.name || 'BAPENDA Provinsi Lampung'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {role === 'PEGAWAI' && (
              <Link
                href="/pengajuan/baru"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-bapenda-navy-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                <FilePlus className="w-4 h-4" />
                <span>Ajukan Surat Izin</span>
              </Link>
            )}
            {role === 'KEPALA_RUANGAN' && (
              <Link
                href="/persetujuan/ruangan"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-bapenda-navy-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                <Clock className="w-4 h-4" />
                <span>Periksa Antrean ({pendingRuangan})</span>
              </Link>
            )}
            {role === 'KEPALA_BIDANG' && (
              <Link
                href="/persetujuan/bidang"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-bapenda-navy-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                <Clock className="w-4 h-4" />
                <span>Telaah Antrean ({pendingBidang})</span>
              </Link>
            )}
            {role === 'KEPALA_BADAN' && (
              <Link
                href="/persetujuan/kaban"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-bapenda-navy-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Pengesahan TTE ({pendingKaban})</span>
              </Link>
            )}
            {role === 'ADMIN' && (
              <Link
                href="/admin/siasn"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                <Building className="w-4 h-4 text-cyan-200" />
                <span>Input SIASN / SSCASN</span>
              </Link>
            )}
            <Link
              href="/arsip"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl text-xs sm:text-sm backdrop-blur-sm border border-white/20 transition"
            >
              <Archive className="w-4 h-4" />
              <span>Arsip Surat</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {role === 'PEGAWAI' ? 'Pengajuan Saya' : 'Total Pengajuan'}
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {loading ? '...' : totalCount}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Semua jenis izin</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Menunggu Persetujuan
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
              {loading ? '...' : pendingCount}
            </h3>
            <p className="text-[11px] text-amber-600/80 mt-0.5">Dalam proses alur</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Disetujui & Terbit
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
              {loading ? '...' : approvedCount}
            </h3>
            <p className="text-[11px] text-emerald-600/80 mt-0.5">Surat resmi siap unduh</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Ditolak / Revisi
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-rose-600 mt-1">
              {loading ? '...' : rejectedCount + revisionCount}
            </h3>
            <p className="text-[11px] text-rose-600/80 mt-0.5">
              {revisionCount} revisi, {rejectedCount} ditolak
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <XCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Administrator Control & BKN Monitoring Overview */}
      {role === 'ADMIN' && (
        <div className="bg-gradient-to-br from-slate-900 via-bapenda-navy-950 to-slate-900 rounded-2xl border border-cyan-800/40 p-6 text-white shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cyan-900/60">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold mb-1">
                <Building className="w-3.5 h-3.5 text-cyan-400" />
                <span>PUSAT KONTROL & PENGAWASAN ALUR ADMIN</span>
              </div>
              <h3 className="font-extrabold text-white text-base sm:text-lg flex items-center gap-2">
                <span>Pengawasan Persetujuan Berjenjang & Sinkronisasi SIASN</span>
              </h3>
              <p className="text-xs text-slate-300">
                Admin memantau alur perizinan tanpa hak persetujuan langsung. Berkas yang sah dari Kepala Badan siap diinputkan ke sistem SSCASN / SIASN BKN.
              </p>
            </div>

            <Link
              href="/admin/siasn"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow transition shrink-0"
            >
              <Building className="w-4 h-4" />
              <span>Input ke SIASN ({approvedCount} Sah)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
              <span className="text-slate-400 text-[11px] block">Tahap 1: Ka. Ruangan</span>
              <span className="text-lg font-black text-amber-400">{pendingRuangan} Berkas</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Pemeriksaan teknis seksi</span>
            </div>
            <div className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
              <span className="text-slate-400 text-[11px] block">Tahap 2: Ka. Bidang</span>
              <span className="text-lg font-black text-orange-400">{pendingBidang} Berkas</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Telaah pimpinan bidang</span>
            </div>
            <div className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
              <span className="text-slate-400 text-[11px] block">Tahap 3: Ka. Badan (TTE)</span>
              <span className="text-lg font-black text-sky-400">{pendingKaban} Berkas</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Pengesahan sertifikat digital</span>
            </div>
            <div className="p-3.5 bg-cyan-950/60 rounded-xl border border-cyan-500/40">
              <span className="text-cyan-300 text-[11px] block">Tahap 4: Input SIASN BKN</span>
              <span className="text-lg font-black text-cyan-200">{approvedCount} Berkas Sah</span>
              <span className="text-[10px] text-cyan-300/80 block mt-0.5">Tugas Admin ke portal BKN</span>
            </div>
          </div>
        </div>
      )}

      {/* Workflow Role-Specific Guidance Callout */}
      {role === 'KEPALA_RUANGAN' && pendingRuangan > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold">
              {pendingRuangan}
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-950">Ada Pengajuan Menunggu Pemeriksaan Anda</h4>
              <p className="text-xs text-amber-800">
                Sebagai Kepala Ruangan, periksa kelengkapan dokumen sebelum diteruskan ke Kepala Bidang.
              </p>
            </div>
          </div>
          <Link
            href="/persetujuan/ruangan"
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold"
          >
            Buka Antrean
          </Link>
        </div>
      )}

      {role === 'KEPALA_BIDANG' && pendingBidang > 0 && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold">
              {pendingBidang}
            </div>
            <div>
              <h4 className="text-sm font-bold text-orange-950">Ada Pengajuan Menunggu Telaah Bidang</h4>
              <p className="text-xs text-orange-800">
                Pengajuan yang telah lolos verifikasi Kepala Ruangan siap Anda telaah.
              </p>
            </div>
          </div>
          <Link
            href="/persetujuan/bidang"
            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold"
          >
            Buka Telaah
          </Link>
        </div>
      )}

      {role === 'KEPALA_BADAN' && pendingKaban > 0 && (
        <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-bapenda-navy-900 text-white flex items-center justify-center font-bold">
              {pendingKaban}
            </div>
            <div>
              <h4 className="text-sm font-bold text-indigo-950">Pengesahan Akhir & Tanda Tangan Elektronik</h4>
              <p className="text-xs text-indigo-800">
                Persetujuan akhir Kepala Badan akan otomatis menerbitkan Dokumen PDF resmi ber-QR Code.
              </p>
            </div>
          </div>
          <Link
            href="/persetujuan/kaban"
            className="px-3 py-1.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white rounded-lg text-xs font-semibold"
          >
            Mulai Pengesahan
          </Link>
        </div>
      )}

      {/* Monthly Consolidation Box for KEPALA_BADAN and ADMIN */}
      {(role === 'KEPALA_BADAN' || role === 'ADMIN') && (
        <div className="bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/20 rounded-2xl border border-blue-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-blue-100">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-bapenda-navy-900 text-[11px] font-bold mb-1">
                <Users className="w-3.5 h-3.5" />
                <span>KONSOLIDASI BULANAN KEPALA & ADMIN</span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <span>Daftar Siapa Saja Pegawai Izin Bulan Ini ({format(now, 'MMMM yyyy', { locale: localeId })})</span>
              </h3>
              <p className="text-xs text-slate-500">
                Data terpadu pengawasan pimpinan atas permohonan izin dan cuti seluruh pegawai BAPENDA Lampung.
              </p>
            </div>
            <Link
              href="/laporan"
              className="inline-flex items-center gap-2 px-4 py-2 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white rounded-xl text-xs font-bold shadow-sm transition shrink-0"
            >
              <BarChart2 className="w-4 h-4 text-amber-400" />
              <span>Buka Rekap Bulanan & Cetak</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-white rounded-xl border border-blue-100 shadow-2xs">
              <span className="text-slate-400 text-[11px] block">Pegawai Mengambil Izin</span>
              <span className="text-xl font-black text-slate-900">{uniqueEmpsThisMonth} Orang</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">{thisMonthRequests.length} total berkas</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-blue-100 shadow-2xs">
              <span className="text-slate-400 text-[11px] block">Total Durasi Izin</span>
              <span className="text-xl font-black text-amber-600">{totalDaysThisMonth} Hari</span>
              <span className="text-[10px] text-amber-700/70 block mt-0.5">Hari kerja terakumulasi</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-blue-100 shadow-2xs">
              <span className="text-slate-400 text-[11px] block">Surat Sah (TTE Kaban)</span>
              <span className="text-xl font-black text-emerald-600">{approvedThisMonth} Surat</span>
              <span className="text-[10px] text-emerald-700/70 block mt-0.5">Telah diterbitkan resmi</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-blue-100 shadow-2xs">
              <span className="text-slate-400 text-[11px] block">Menunggu Persetujuan</span>
              <span className="text-xl font-black text-blue-600">{pendingThisMonth} Berkas</span>
              <span className="text-[10px] text-blue-700/70 block mt-0.5">Dalam alur berjenjang</span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Submissions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Pengajuan Terkini</h3>
            <p className="text-xs text-slate-500">Daftar permohonan izin dalam sistem SIPERIZIN</p>
          </div>
          <Link
            href="/pengajuan"
            className="text-xs font-semibold text-bapenda-navy-700 hover:text-bapenda-navy-900 flex items-center gap-1"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-[minmax(0,1fr)_220px]">
          <label className="relative block">
            <span className="sr-only">Cari pengajuan</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={requestSearch}
              onChange={(event) => setRequestSearch(event.target.value)}
              placeholder="Cari nomor, nama, NIP, atau jenis surat..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm shadow-sm focus:border-bapenda-navy-600 focus:outline-none focus:ring-4 focus:ring-bapenda-navy-900/10"
            />
          </label>
          <label>
            <span className="sr-only">Filter status pengajuan</span>
            <select
              value={requestStatus}
              onChange={(event) => setRequestStatus(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-sm focus:border-bapenda-navy-600 focus:outline-none focus:ring-4 focus:ring-bapenda-navy-900/10"
            >
              <option value="ALL">Semua status</option>
              <option value="MENUNGGU_KEPALA_RUANGAN">Menunggu Kepala Ruangan</option>
              <option value="MENUNGGU_KEPALA_BIDANG">Menunggu Kepala Bidang</option>
              <option value="MENUNGGU_KEPALA_BADAN">Menunggu Kepala Badan</option>
              <option value="DISETUJUI">Disetujui</option>
              <option value="DITOLAK">Ditolak</option>
              <option value="PERLU_REVISI">Perlu revisi</option>
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">No. Pengajuan</th>
                <th className="py-3 px-4">Pegawai / NIP</th>
                <th className="py-3 px-4">Jenis Surat</th>
                <th className="py-3 px-4">Periode & Durasi</th>
                <th className="py-3 px-4">Status Alur</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDashboardRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    {requests.length === 0 ? 'Belum ada pengajuan perizinan.' : 'Tidak ada pengajuan yang cocok dengan pencarian atau filter.'}
                  </td>
                </tr>
              ) : (
                filteredDashboardRequests.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {item.requestNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{item.employee?.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">NIP: {item.employee?.nip}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-800">{item.letterType?.name}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-800 font-medium">
                        {format(new Date(item.startDate), 'd MMM yyyy', { locale: localeId })} -{' '}
                        {format(new Date(item.endDate), 'd MMM yyyy', { locale: localeId })}
                      </div>
                      <div className="text-[11px] text-slate-500">{item.durationDays} hari kerja</div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/pengajuan/${item.requestNumber}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-bapenda-navy-900 hover:text-white text-slate-700 rounded-lg text-xs font-medium transition"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
