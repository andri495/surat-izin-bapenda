'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  ExternalLink,
  Download,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  Search,
  RefreshCw,
  FileText,
  ShieldCheck,
  AlertCircle,
  FileCheck2,
  Filter,
  Calendar,
  Send,
  X,
} from 'lucide-react';
import { authFetch } from '@/lib/clientAuth';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export default function AdminSIASNPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({
    totalApproved: 0,
    unsyncedCount: 0,
    syncedCount: 0,
    complianceRate: '100',
  });
  const [loading, setLoading] = useState(true);
  const [tabFilter, setTabFilter] = useState<'UNSYNCED' | 'SYNCED' | 'ALL'>('UNSYNCED');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal Input SIASN state
  const [selectedReq, setSelectedReq] = useState<any | null>(null);
  const [siasnRefNumber, setSiasnRefNumber] = useState('');
  const [siasnNotes, setSiasnNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`/api/admin/siasn?syncStatus=${tabFilter}&search=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const json = await res.json();
        setRequests(json.data || []);
        setMetrics(json.metrics || {});
      }
    } catch (err) {
      console.error('Failed to load SIASN requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tabFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  // Copy quick format for pasting into SIASN form
  const handleCopySIASNFormat = (item: any) => {
    const textToCopy = `NIP: ${item.employee.nip} | NAMA: ${item.employee.name} | JENIS: ${item.bknMapping.bknName} (${item.bknMapping.bknCode}) | NO_SK: ${item.letterDocument?.documentNumber || '-'} | PERIODE: ${format(new Date(item.startDate), 'dd/MM/yyyy')} s/d ${format(new Date(item.endDate), 'dd/MM/yyyy')} (${item.durationDays} hari)`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleOpenSyncModal = (item: any) => {
    setSelectedReq(item);
    setSiasnRefNumber(item.siasnRefNumber || `USUL-BKN-${new Date().getFullYear()}-${item.requestNumber.replace('REQ-', '')}`);
    setSiasnNotes(item.siasnNotes || '');
  };

  const handleSaveSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReq) return;

    try {
      setSaving(true);
      const res = await authFetch('/api/admin/siasn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: selectedReq.id,
          siasnRefNumber,
          siasnNotes,
          synced: true,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menyimpan sinkronisasi SIASN');

      setToastMessage({
        type: 'success',
        text: `Data cuti/izin atas nama ${selectedReq.employee.name} berhasil ditandai telah diinput ke SIASN!`,
      });
      setSelectedReq(null);
      await loadData();
    } catch (err: any) {
      setToastMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleUnsync = async (item: any) => {
    if (!confirm(`Batalkan status input SIASN untuk pegawai ${item.employee.name}?`)) return;

    try {
      setLoading(true);
      const res = await authFetch('/api/admin/siasn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: item.id,
          synced: false,
        }),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Gagal mengubah status');
      }

      setToastMessage({
        type: 'success',
        text: `Status input SIASN untuk ${item.employee.name} telah dikembalikan ke Belum Diinput.`,
      });
      await loadData();
    } catch (err: any) {
      setToastMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-100 text-cyan-900 text-xs font-bold mb-1.5">
            <Building2 className="w-3.5 h-3.5" />
            <span>INTEGRASI KEPEGAWAIAN NASIONAL BKN</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-cyan-700" />
            Input & Sinkronisasi SIASN / SSCASN BKN
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Daftar surat izin dan cuti yang telah disahkan Kepala Badan untuk diinputkan ke sistem SIASN Badan Kepegawaian Negara.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="https://siasn.bkn.go.id"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs sm:text-sm transition"
          >
            <span>Buka Portal SIASN BKN</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
          </a>

          <a
            href="/api/admin/siasn/export"
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Ekspor Format SIASN (CSV/Excel)</span>
          </a>
        </div>
      </div>

      {toastMessage && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-3 ${
            toastMessage.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{toastMessage.text}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-xs font-bold hover:underline">
            Tutup
          </button>
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-600 uppercase font-semibold">
              Siap Diinput ke SIASN
            </span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
            {metrics.unsyncedCount} <span className="text-xs font-normal text-slate-500">berkas</span>
          </h3>
          <p className="text-[11px] text-amber-700/80 mt-0.5">
            Sudah sah Kaban, menunggu input admin
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-600 uppercase font-semibold">
              Sudah Terinput ke SIASN
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
            {metrics.syncedCount} <span className="text-xs font-normal text-slate-500">berkas</span>
          </h3>
          <p className="text-[11px] text-emerald-700/80 mt-0.5">
            Tercatat nomor usulan BKN
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 uppercase font-semibold">
              Total Surat Sah Kaban
            </span>
            <FileCheck2 className="w-4 h-4 text-bapenda-navy-700" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {metrics.totalApproved} <span className="text-xs font-normal text-slate-500">surat</span>
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Surat resmi terbit ber-TTE & QR Code
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-blue-600 uppercase font-semibold">
              Tingkat Kepatuhan
            </span>
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-blue-600 mt-1">
            {metrics.complianceRate}%
          </h3>
          <p className="text-[11px] text-blue-700/80 mt-0.5">
            Kepatuhan sinkronisasi BKN
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setTabFilter('UNSYNCED')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              tabFilter === 'UNSYNCED'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Belum Diinput ke SIASN ({metrics.unsyncedCount})</span>
          </button>
          <button
            onClick={() => setTabFilter('SYNCED')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              tabFilter === 'SYNCED'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Sudah Diinput ({metrics.syncedCount})</span>
          </button>
          <button
            onClick={() => setTabFilter('ALL')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              tabFilter === 'ALL'
                ? 'bg-bapenda-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Semua Berkas Sah ({metrics.totalApproved})</span>
          </button>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari NIP, nama pegawai, atau nomor SK..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Main Table: Berkas Sah Kepala Badan */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <span>Daftar Permohonan Izin Disetujui Kepala Badan</span>
            </h3>
            <p className="text-xs text-slate-500">
              Setiap berkas di bawah ini telah melewati 3 tahap persetujuan dan siap diunggah/diinput ke portal BKN.
            </p>
          </div>
          <button
            onClick={loadData}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 transition"
            title="Refresh data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 w-10 text-center">No</th>
                <th className="py-3 px-3">Pegawai / NIP BKN</th>
                <th className="py-3 px-3">Unit Kerja</th>
                <th className="py-3 px-3">Nomor SK / Surat Sah</th>
                <th className="py-3 px-3">Layanan Cuti BKN</th>
                <th className="py-3 px-3">Periode & Durasi</th>
                <th className="py-3 px-3">Dokumen TTE</th>
                <th className="py-3 px-3">Status SIASN</th>
                <th className="py-3 px-3 text-right">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-cyan-700 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Memuat data perizinan sah...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    Tidak ada berkas yang memenuhi kriteria pencarian ini.
                  </td>
                </tr>
              ) : (
                requests.map((item, idx) => {
                  const docNum = item.letterDocument?.documentNumber || 'Belum Terbit';
                  const issueDate = item.letterDocument?.issueDate
                    ? format(new Date(item.letterDocument.issueDate), 'd MMM yyyy', { locale: localeId })
                    : '-';
                  const startDateStr = format(new Date(item.startDate), 'd MMM yyyy', { locale: localeId });
                  const endDateStr = format(new Date(item.endDate), 'd MMM yyyy', { locale: localeId });

                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3 text-center font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{item.employee.name}</div>
                        <div className="text-[11px] font-mono text-cyan-800 font-bold">
                          NIP: {item.employee.nip}
                        </div>
                        <div className="text-[10px] text-slate-400">{item.employee.rank}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800 text-xs">
                          {item.employee.department?.name || 'BAPENDA'}
                        </div>
                        <div className="text-[11px] text-slate-500">{item.employee.room?.name || '-'}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-slate-900 text-xs">{docNum}</div>
                        <div className="text-[10px] text-slate-500">Tgl Terbit: {issueDate}</div>
                        <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Disahkan Kepala Badan</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 text-xs">
                          {item.bknMapping.bknName}
                        </div>
                        <span className="inline-block mt-0.5 px-2 py-0.5 bg-cyan-100 text-cyan-900 font-mono text-[10px] font-bold rounded">
                          {item.bknMapping.bknCode}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                          {startDateStr} - {endDateStr}
                        </div>
                        <div className="text-[11px] text-amber-800 font-bold">
                          {item.durationDays} Hari Kerja
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <a
                          href={`/api/requests/${item.id}/pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg text-xs font-semibold transition"
                          title="Unduh Dokumen PDF Resmi ber-TTE untuk diunggah ke SIASN"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>PDF Sah</span>
                        </a>
                      </td>
                      <td className="py-3 px-3">
                        {item.siasnSynced ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              <CheckCircle2 className="w-3 h-3" />
                              Terinput SIASN
                            </span>
                            <div className="text-[10px] font-mono text-slate-600 font-semibold">
                              {item.siasnRefNumber}
                            </div>
                            {item.siasnSyncedAt && (
                              <div className="text-[9px] text-slate-400">
                                {format(new Date(item.siasnSyncedAt), 'dd/MM/yyyy HH:mm')}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                            <Clock className="w-3 h-3" />
                            Belum Diinput
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                        {/* Copy data button */}
                        <button
                          onClick={() => handleCopySIASNFormat(item)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1"
                          title="Salin format teks siap tempel ke portal SIASN"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[10px] text-emerald-700">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="text-[10px]">Salin</span>
                            </>
                          )}
                        </button>

                        {/* Open Modal or Unsync */}
                        {item.siasnSynced ? (
                          <button
                            onClick={() => handleUnsync(item)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 rounded-lg text-xs font-semibold transition"
                            title="Batalkan status terinput"
                          >
                            Batalkan
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenSyncModal(item)}
                            className="px-3 py-1 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-bold transition inline-flex items-center gap-1 shadow-xs"
                          >
                            <Send className="w-3 h-3" />
                            <span>Input ke SIASN</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Input SIASN */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">Input ke Portal SIASN / SSCASN</h3>
                  <p className="text-[11px] text-slate-500">Konfirmasi pencatatan izin cuti pegawai ke BKN</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReq(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSync} className="space-y-4 text-xs">
              {/* Employee Summary Card */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Nama Pegawai:</span>
                  <span className="font-bold text-slate-900">{selectedReq.employee.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">NIP BKN (18 Digit):</span>
                  <span className="font-mono font-bold text-cyan-800">{selectedReq.employee.nip}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Nomor SK Sah BAPENDA:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedReq.letterDocument?.documentNumber || '-'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Layanan & Kode Cuti BKN:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedReq.bknMapping.bknName} ({selectedReq.bknMapping.bknCode})
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Durasi Izin:</span>
                  <span className="font-bold text-amber-800">{selectedReq.durationDays} Hari Kerja</span>
                </div>
              </div>

              {/* SIASN Reference Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor Usulan / Nomor Referensi SIASN BKN <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={siasnRefNumber}
                  onChange={(e) => setSiasnRefNumber(e.target.value)}
                  placeholder="Contoh: USUL-BKN/2026/08942"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-cyan-800"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Masukkan nomor tiket / nomor usulan yang dihasilkan dari portal SIASN BKN.
                </p>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Verifikasi Admin (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={siasnNotes}
                  onChange={(e) => setSiasnNotes(e.target.value)}
                  placeholder="Contoh: Berkas PDF TTE telah diunggah ke portal SIASN..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-cyan-800"
                />
              </div>

              <div className="p-3 bg-cyan-50 border border-cyan-200 rounded-xl text-cyan-900 text-[11px] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-700 shrink-0" />
                <span>
                  Setelah disimpan, status permohonan ini akan berubah menjadi <strong>Terinput SIASN</strong> dan tercatat dalam audit log kepegawaian.
                </span>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReq(null)}
                  className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-1/2 py-2.5 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Status Input SIASN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

