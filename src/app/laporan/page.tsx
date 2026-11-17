'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Printer,
  Download,
  Calendar,
  Filter,
  FileCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Building,
  Users,
  Search,
  ChevronDown,
  FileText,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';
import StatusBadge from '@/components/ui/StatusBadge';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export default function LaporanRekapitulasiBulananPage() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear());
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [requests, setRequests] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [letterTypes, setLetterTypes] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Load initial reference data
  useEffect(() => {
    async function loadRefs() {
      try {
        const [meRes, deptsRes, typesRes] = await Promise.all([
          authFetch('/api/auth/me'),
          fetch('/api/admin/departments'),
          fetch('/api/admin/letter-types'),
        ]);

        if (meRes.ok) {
          const d = await meRes.json();
          setCurrentUser(d.user);
        }
        if (deptsRes.ok) {
          const d = await deptsRes.json();
          setDepartments(d.data || []);
        }
        if (typesRes.ok) {
          const d = await typesRes.json();
          setLetterTypes(d.data || []);
        }
      } catch (err) {
        console.error('Error loading reference data:', err);
      }
    }
    loadRefs();
  }, []);

  // Fetch requests whenever month or year changes
  useEffect(() => {
    async function fetchRequests() {
      setLoading(true);
      try {
        const url = `/api/requests?month=${selectedMonth}&year=${selectedYear}&limit=500`;
        const res = await authFetch(url);
        if (res.ok) {
          const json = await res.json();
          setRequests(json.data || []);
        }
      } catch (err) {
        console.error('Failed to load monthly requests:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchRequests();
  }, [selectedMonth, selectedYear]);

  // Filter requests locally by department, type, status, and search query
  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      // Dept filter
      if (selectedDept !== 'ALL') {
        if (r.employee?.departmentId !== selectedDept) return false;
      }
      // Type filter
      if (selectedType !== 'ALL') {
        if (r.letterType?.code !== selectedType) return false;
      }
      // Status filter
      if (selectedStatus !== 'ALL') {
        if (selectedStatus === 'DISETUJUI' && r.status !== 'DISETUJUI') return false;
        if (selectedStatus === 'MENUNGGU' && !r.status.startsWith('MENUNGGU_')) return false;
        if (selectedStatus === 'DITOLAK' && r.status !== 'DITOLAK') return false;
        if (selectedStatus === 'REVISI' && r.status !== 'PERLU_REVISI') return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const empName = (r.employee?.name || '').toLowerCase();
        const nip = (r.employee?.nip || '').toLowerCase();
        const reqNum = (r.requestNumber || '').toLowerCase();
        const reason = (r.reason || '').toLowerCase();
        if (!empName.includes(q) && !nip.includes(q) && !reqNum.includes(q) && !reason.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [requests, selectedDept, selectedType, selectedStatus, searchQuery]);

  // Monthly metrics computation
  const uniqueEmployees = useMemo(() => {
    const ids = new Set(filteredRequests.map((r) => r.employeeId));
    return ids.size;
  }, [filteredRequests]);

  const totalLeaveDays = useMemo(() => {
    return filteredRequests.reduce((acc, r) => acc + (r.durationDays || 0), 0);
  }, [filteredRequests]);

  const approvedCount = useMemo(() => {
    return filteredRequests.filter((r) => r.status === 'DISETUJUI').length;
  }, [filteredRequests]);

  const pendingCount = useMemo(() => {
    return filteredRequests.filter((r) => r.status.startsWith('MENUNGGU_')).length;
  }, [filteredRequests]);

  // Breakdown by Letter Type
  const typeBreakdown = useMemo(() => {
    const map: Record<string, { count: number; days: number }> = {};
    filteredRequests.forEach((r) => {
      const name = r.letterType?.name?.replace('Surat Izin ', '') || 'Lainnya';
      if (!map[name]) map[name] = { count: 0, days: 0 };
      map[name].count += 1;
      map[name].days += r.durationDays || 0;
    });
    return Object.entries(map).map(([name, data]) => ({
      name,
      count: data.count,
      days: data.days,
    }));
  }, [filteredRequests]);

  // Breakdown by Department
  const deptBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    filteredRequests.forEach((r) => {
      const dName = r.employee?.department?.name || 'Sekretariat';
      const shortName = dName.replace('Bidang ', '');
      map[shortName] = (map[shortName] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [filteredRequests]);

  const COLORS = ['#1E3A8A', '#0EA5E9', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#64748B'];

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredRequests.length === 0) {
      alert('Tidak ada data perizinan untuk diekspor pada bulan ini.');
      return;
    }

    const headers = [
      'No',
      'Nomor Pengajuan',
      'Nama Pegawai',
      'NIP',
      'Pangkat/Golongan',
      'Bidang',
      'Ruangan/Seksi',
      'Jenis Izin',
      'Tanggal Mulai',
      'Tanggal Selesai',
      'Durasi (Hari)',
      'Alasan/Keperluan',
      'Status',
      'Nomor Surat Resmi',
    ];

    const rows = filteredRequests.map((r, index) => {
      const docNum = r.letterDocument?.documentNumber || '-';
      const startDate = format(new Date(r.startDate), 'dd/MM/yyyy');
      const endDate = format(new Date(r.endDate), 'dd/MM/yyyy');
      const rank = r.employee?.rank || '-';
      const dept = r.employee?.department?.name || '-';
      const room = r.employee?.room?.name || '-';
      const type = r.letterType?.name || '-';
      const cleanReason = (r.reason || '').replace(/"/g, '""');

      return [
        index + 1,
        `"${r.requestNumber}"`,
        `"${r.employee?.name || '-'}"`,
        `'${r.employee?.nip || '-'}`,
        `"${rank}"`,
        `"${dept}"`,
        `"${room}"`,
        `"${type}"`,
        `"${startDate}"`,
        `"${endDate}"`,
        r.durationDays,
        `"${cleanReason}"`,
        `"${r.status}"`,
        `"${docNum}"`,
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Rekap_Izin_Pegawai_BAPENDA_${MONTH_NAMES[selectedMonth - 1]}_${selectedYear}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          PRINT HEADER (Visible ONLY when printing)
          Official BAPENDA Lampung Kop Surat
         ========================================================================= */}
      <div className="hidden print:block font-serif text-black mb-6">
        <div className="flex items-center justify-between pb-3 border-b-4 border-double border-black">
          <div className="w-20 h-20 flex items-center justify-center">
            {/* Lampung Logo placeholder / SVG */}
            <div className="w-16 h-16 border-2 border-black flex items-center justify-center font-bold text-center text-[10px] uppercase">
              BAPENDA LAMPUNG
            </div>
          </div>
          <div className="text-center flex-1 px-4">
            <h3 className="text-base font-bold uppercase tracking-wider">
              PEMERINTAH PROVINSI LAMPUNG
            </h3>
            <h1 className="text-lg font-extrabold uppercase tracking-wide">
              BADAN PENDAPATAN DAERAH
            </h1>
            <p className="text-xs">
              Jalan Wolter Monginsidi No. 4, Teluk Betung, Bandar Lampung 35214
            </p>
            <p className="text-[11px] text-slate-700">
              Telepon: (0721) 482550 • Pos-el: bapenda@lampungprov.go.id • Laman: bapenda.lampungprov.go.id
            </p>
          </div>
          <div className="w-20 text-right text-[10px] font-mono">
            SIPERIZIN
          </div>
        </div>

        <div className="text-center my-4">
          <h2 className="text-sm font-bold uppercase underline tracking-wider">
            DAFTAR REKAPITULASI IZIN DAN CUTI PEGAWAI
          </h2>
          <p className="text-xs font-semibold mt-0.5">
            PERIODE BULAN {MONTH_NAMES[selectedMonth - 1].toUpperCase()} TAHUN {selectedYear}
          </p>
        </div>

        <div className="text-xs mb-3 flex justify-between">
          <span>Unit Kerja: {selectedDept === 'ALL' ? 'Seluruh Unit Kerja BAPENDA' : departments.find((d) => d.id === selectedDept)?.name}</span>
          <span>Dicetak Pada: {format(new Date(), 'd MMMM yyyy, HH:mm', { locale: localeId })} WIB</span>
        </div>
      </div>

      {/* =========================================================================
          SCREEN HEADER & ACTION BUTTONS (Hidden on print)
         ========================================================================= */}
      <div className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-bapenda-navy-900 text-xs font-bold mb-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>KONSOLIDASI PERIZINAN BULANAN PEGAWAI</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-bapenda-navy-900" />
            Rekapitulasi Izin Pegawai Bulanan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Daftar terpadu perizinan seluruh pegawai BAPENDA Provinsi Lampung setiap bulan untuk Kepala Badan & Administrator.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-sm transition"
            title="Ekspor ke spreadsheet Excel / CSV"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Excel/CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
            title="Cetak format cetak resmi dinas"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Cetak Rekap Bulanan</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          INTEGRATED MONTHLY CONTROLS & FILTER BAR (Hidden on print)
         ========================================================================= */}
      <div className="print:hidden bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <Calendar className="w-4 h-4 text-bapenda-navy-900" />
            <span>Pilih Periode Bulan & Tahun</span>
          </div>
          <span className="text-xs text-slate-500">
            Menampilkan data izin pegawai pada: <strong className="text-bapenda-navy-900">{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Month Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Bulan
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={idx} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Year Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Tahun
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
            >
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
              <option value={2027}>2027</option>
            </select>
          </div>

          {/* Department / Unit Kerja */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Bidang / Unit Kerja
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
            >
              <option value="ALL">Semua Bidang</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Letter Type */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Jenis Surat Izin
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
            >
              <option value="ALL">Semua Jenis Izin</option>
              {letterTypes.map((t) => (
                <option key={t.id} value={t.code}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Status Persetujuan
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
            >
              <option value="ALL">Semua Status</option>
              <option value="DISETUJUI">Disetujui Resmi (TTE Kaban)</option>
              <option value="MENUNGGU">Sedang Dalam Proses</option>
              <option value="REVISI">Perlu Revisi</option>
              <option value="DITOLAK">Ditolak</option>
            </select>
          </div>

          {/* Search Query */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Cari Pegawai / NIP
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Nama atau NIP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-2 pl-7 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MONTHLY KPI SUMMARY METRICS
         ========================================================================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 uppercase font-semibold">
              Pegawai Izin Bulan Ini
            </span>
            <Users className="w-4 h-4 text-bapenda-navy-700" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {uniqueEmployees} <span className="text-xs font-normal text-slate-500">orang</span>
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Dari total {filteredRequests.length} berkas diajukan
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-600 uppercase font-semibold">
              Total Hari Izin
            </span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
            {totalLeaveDays} <span className="text-xs font-normal text-slate-500">hari kerja</span>
          </h3>
          <p className="text-[11px] text-amber-700/80 mt-0.5">
            Akumulasi durasi {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-600 uppercase font-semibold">
              Surat Telah Terbit (TTE)
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
            {approvedCount} <span className="text-xs font-normal text-slate-500">surat</span>
          </h3>
          <p className="text-[11px] text-emerald-700/80 mt-0.5">
            Disahkan resmi Kepala Badan
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-blue-600 uppercase font-semibold">
              Dalam Antrean Proses
            </span>
            <FileText className="w-4 h-4 text-blue-500" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-blue-600 mt-1">
            {pendingCount} <span className="text-xs font-normal text-slate-500">berkas</span>
          </h3>
          <p className="text-[11px] text-blue-700/80 mt-0.5">
            Di Ka. Ruangan / Ka. Bidang / Kaban
          </p>
        </div>
      </div>

      {/* =========================================================================
          CHARTS SECTION (Hidden on print)
         ========================================================================= */}
      <div className="print:hidden grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Breakdown by Type */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1">
            Komposisi Jenis Izin ({MONTH_NAMES[selectedMonth - 1]} {selectedYear})
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Distribusi berdasarkan kategori izin pegawai
          </p>

          {typeBreakdown.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-400">
              Tidak ada data perizinan pada bulan ini.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Jumlah Berkas" fill="#1E3A8A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="days" name="Total Hari" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Breakdown by Department */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1">
            Distribusi Izin per Unit Kerja / Bidang
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Volume izin menurut bidang kerja BAPENDA Lampung
          </p>

          {deptBreakdown.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-400">
              Tidak ada data unit kerja pada bulan ini.
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deptBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {deptBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          MAIN TABLE: REKAPITULASI DAFTAR PEGAWAI IZIN BULAN INI
         ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden print:border-black print:shadow-none">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:p-2">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <span>Daftar Rekapitulasi Pegawai Izin</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700">
                {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Menampilkan {filteredRequests.length} data perizinan pegawai yang terdaftar
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm print:text-[10px] print:w-full">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 print:bg-slate-100 print:border-black">
              <tr>
                <th className="py-3 px-3 w-10 text-center">No</th>
                <th className="py-3 px-3">Pegawai / NIP</th>
                <th className="py-3 px-3">Unit Kerja & Jabatan</th>
                <th className="py-3 px-3">Jenis Izin</th>
                <th className="py-3 px-3">Periode Izin</th>
                <th className="py-3 px-3 text-center">Durasi</th>
                <th className="py-3 px-3">Alasan / Keperluan</th>
                <th className="py-3 px-3">Status & No. Surat</th>
                <th className="py-3 px-3 text-right print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 print:divide-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-bapenda-navy-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Memuat data perizinan bulanan...
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    Tidak ada pegawai yang mengajukan izin pada periode {MONTH_NAMES[selectedMonth - 1]} {selectedYear}.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((item, idx) => {
                  const startDateStr = format(new Date(item.startDate), 'd MMM yyyy', { locale: localeId });
                  const endDateStr = format(new Date(item.endDate), 'd MMM yyyy', { locale: localeId });
                  const docNum = item.letterDocument?.documentNumber;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition print:hover:bg-transparent">
                      <td className="py-3 px-3 text-center font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{item.employee?.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          NIP: {item.employee?.nip}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {item.employee?.rank || '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800 text-xs">
                          {item.employee?.department?.name || 'BAPENDA'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.employee?.room?.name || '-'}
                        </div>
                        <div className="text-[10px] text-slate-400 italic">
                          {item.employee?.position || '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-800 text-xs block">
                          {item.letterType?.name}
                        </span>
                        {item.letterType?.code === 'CUTI' && (
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Cuti Tahunan
                          </span>
                        )}
                        {item.letterType?.code === 'SAKIT' && (
                          <span className="text-[10px] text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                            Surat Dokter
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="text-xs font-semibold text-slate-800">
                          {startDateStr} -
                        </div>
                        <div className="text-xs font-semibold text-slate-800">
                          {endDateStr}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-amber-900 bg-amber-50/50 print:bg-transparent">
                        {item.durationDays} hr
                      </td>
                      <td className="py-3 px-3 text-xs max-w-xs text-slate-700">
                        <p className="line-clamp-2">{item.reason}</p>
                        {item.destination && (
                          <span className="text-[10px] text-slate-500 block mt-0.5">
                            📍 Tujuan: {item.destination}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={item.status} />
                        {docNum ? (
                          <div className="text-[10px] font-mono text-emerald-800 mt-1 font-semibold">
                            No: {docNum}
                          </div>
                        ) : (
                          <div className="text-[10px] font-mono text-slate-400 mt-1">
                            Ref: {item.requestNumber}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right print:hidden whitespace-nowrap">
                        <Link
                          href={`/pengajuan/${item.requestNumber}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-bapenda-navy-900 hover:text-white text-slate-700 rounded-lg text-xs font-semibold transition"
                        >
                          <span>Detail</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          PRINT SIGNATURE BLOCK (Visible ONLY when printing)
          Official Kepala Badan Signature Block
         ========================================================================= */}
      <div className="hidden print:block pt-8 font-serif text-black">
        <div className="flex justify-between items-start text-xs">
          <div className="w-1/2">
            <p className="font-semibold">Catatan Administrasi Kepegawaian:</p>
            <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px] text-slate-800">
              <li>Rekapitulasi ini bersumber sah dari SIPERIZIN BAPENDA Provinsi Lampung.</li>
              <li>Seluruh izin yang telah berstatus Disetujui telah melalui verifikasi berjenjang.</li>
              <li>Arsip digital tersimpan permanen dan terverifikasi tanda tangan elektronik (TTE).</li>
            </ul>
          </div>
          <div className="w-64 text-center">
            <p>Bandar Lampung, {format(new Date(), 'd MMMM yyyy', { locale: localeId })}</p>
            <p className="font-bold mt-1">KEPALA BADAN PENDAPATAN DAERAH</p>
            <p className="font-bold">PROVINSI LAMPUNG</p>

            <div className="my-10 text-[10px] text-slate-400 border border-dashed border-slate-300 py-3 rounded">
              [Tanda Tangan Elektronik Tersertifikasi BSrE]
            </div>

            <p className="font-bold underline text-xs">Dr. Ir. H. SLAMET RIADI, M.M.</p>
            <p className="text-[11px]">Pembina Utama Madya (IV/d)</p>
            <p className="text-[11px] font-mono">NIP. 197205141998031002</p>
          </div>
        </div>
      </div>
    </div>
  );
}
