'use client';

import React, { useState, useEffect } from 'react';
import {
  Database,
  Download,
  Trash2,
  RefreshCw,
  HardDrive,
  ShieldCheck,
  Clock,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Archive,
  Info,
  Server,
  Terminal,
} from 'lucide-react';
import { authFetch } from '@/lib/clientAuth';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export default function AdminDatabasePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showCleanModal, setShowCleanModal] = useState(false);

  const loadStatus = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/admin/database');
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Gagal memuat status database' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleCreateBackup = async () => {
    try {
      setActionLoading(true);
      setMessage(null);
      const res = await authFetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'BACKUP' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal membuat cadangan');

      setMessage({ type: 'success', text: json.message || 'Cadangan database berhasil dibuat!' });
      await loadStatus();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCleanTransactions = async () => {
    try {
      setActionLoading(true);
      setMessage(null);
      setShowCleanModal(false);

      const res = await authFetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CLEAN_TRANSACTIONS' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal membersihkan data');

      setMessage({
        type: 'success',
        text: 'Data pengajuan uji coba berhasil dibersihkan! Seluruh kuota cuti pegawai kembali penuh 14 hari.',
      });
      await loadStatus();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownloadSQL = () => {
    window.open('/api/admin/database/download', '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>KEBIJAKAN RETENSI DATA 365 HARI (1 TAHUN)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Database className="w-6 h-6 text-emerald-600" />
            Manajemen & Cadangan Database
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Pemeliharaan basis data PostgreSQL, pencadangan berkala, dan pembersihan transaksi uji coba SIPERIZIN BAPENDA.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadStatus}
            disabled={loading}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
            title="Refresh status"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleDownloadSQL}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-sm transition"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Unduh Cadangan .SQL</span>
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-3 ${
            message.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-xs font-bold hover:underline">
            Tutup
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 uppercase font-semibold">Engine Database</span>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">PostgreSQL 16</h3>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Aktif (Port 5432)
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 uppercase font-semibold">Ukuran Database</span>
          <h3 className="text-lg sm:text-xl font-extrabold text-blue-600 mt-1">
            {data?.dbSize || '8 MB'}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Basis data siperizin_bapenda</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 uppercase font-semibold">Kebijakan Retensi</span>
          <h3 className="text-lg sm:text-xl font-extrabold text-emerald-700 mt-1">365 Hari</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Disimpan aman selama 1 tahun</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 uppercase font-semibold">Berkas Cadangan</span>
          <h3 className="text-lg sm:text-xl font-extrabold text-amber-600 mt-1">
            {data?.backups?.length || 0} Arsip
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Tersimpan di direktori /backups</p>
        </div>
      </div>

      {/* Quick Action Control Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-bapenda-navy-900" />
          Aksi Pemeliharaan & Pencadangan Data
        </h3>
        <p className="text-xs text-slate-500">
          Gunakan tombol di bawah untuk melakukan snapshot berkala atau membersihkan transaksi perizinan yang dibuat saat uji coba.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {/* Action 1: Create Backup */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
            <div>
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Archive className="w-4 h-4 text-bapenda-navy-800" />
                Snapshot Cadangan Harian
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Membuat arsip dump PostgreSQL terkompresi (.sql.gz) di folder server dengan masa retensi 1 tahun.
              </p>
            </div>
            <button
              onClick={handleCreateBackup}
              disabled={actionLoading}
              className="w-full py-2 px-3 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs transition"
            >
              {actionLoading ? 'Memproses...' : 'Buat Snapshot Sekarang'}
            </button>
          </div>

          {/* Action 2: Direct SQL Download */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
            <div>
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Download className="w-4 h-4 text-emerald-600" />
                Unduh Berkas SQL Mentah
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Unduh seluruh struktur tabel dan data ke laptop Anda dalam format teks SQL standar (dapat di-restore kapan pun).
              </p>
            </div>
            <button
              onClick={handleDownloadSQL}
              className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition"
            >
              Unduh File .SQL ke Laptop
            </button>
          </div>

          {/* Action 3: Clean Test Transactions */}
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 flex flex-col justify-between space-y-3">
            <div>
              <h4 className="font-bold text-rose-950 text-sm flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-rose-600" />
                Bersihkan Data Pengajuan Uji Coba
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Menghapus berkas pengajuan uji coba agar sistem bersih kembali. Data master pegawai, NIP, dan jabatan tetap aman.
              </p>
            </div>
            <button
              onClick={() => setShowCleanModal(true)}
              className="w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition"
            >
              Bersihkan Transaksi Izin
            </button>
          </div>
        </div>
      </div>

      {/* Database Statistics Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 text-base mb-1">
          Statistik Komponen Basis Data SIPERIZIN
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Rincian jumlah rekaman data master dan data transaksi dalam PostgreSQL
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Akun Pengguna (Users)</span>
            <span className="text-lg font-black text-slate-900">{data?.counts?.users || 0} Akun</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Data Pegawai & NIP</span>
            <span className="text-lg font-black text-slate-900">{data?.counts?.employees || 0} Pegawai</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Bidang & Ruangan</span>
            <span className="text-lg font-black text-slate-900">
              {data?.counts?.departments || 0} Bidang / {data?.counts?.rooms || 0} Ruangan
            </span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Kategori Jenis Surat</span>
            <span className="text-lg font-black text-slate-900">{data?.counts?.letterTypes || 0} Jenis</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Pengajuan Surat Izin Aktif</span>
            <span className="text-lg font-black text-blue-600">{data?.counts?.letterRequests || 0} Pengajuan</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Riwayat Persetujuan</span>
            <span className="text-lg font-black text-amber-600">{data?.counts?.approvals || 0} Rekaman</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Dokumen Surat PDF Terbit</span>
            <span className="text-lg font-black text-emerald-600">{data?.counts?.documents || 0} Dokumen</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[11px]">Jejak Audit Log Sistem</span>
            <span className="text-lg font-black text-purple-600">{data?.counts?.auditLogs || 0} Log</span>
          </div>
        </div>
      </div>

      {/* Backup Files List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Berkas Cadangan di Server</h3>
            <p className="text-xs text-slate-500">
              Daftar arsip pencadangan database yang tersimpan di direktori /backups
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Nama Berkas Cadangan</th>
                <th className="py-3 px-4">Ukuran</th>
                <th className="py-3 px-4">Waktu Pembuatan</th>
                <th className="py-3 px-4">Masa Retensi</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!data?.backups || data.backups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                    Belum ada berkas cadangan di server. Klik "Buat Snapshot Sekarang".
                  </td>
                </tr>
              ) : (
                data.backups.map((b: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900 flex items-center gap-2">
                      <Archive className="w-4 h-4 text-bapenda-navy-700" />
                      <span>{b.name}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-semibold">{b.size}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {format(new Date(b.createdAt), 'd MMMM yyyy, HH:mm', { locale: localeId })} WIB
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Aktif (1 Tahun)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tersimpan Aman
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Safety & Persistence Guide */}
      <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-5 text-xs text-blue-950 space-y-2">
        <div className="flex items-center gap-2 font-bold text-bapenda-navy-950 text-sm">
          <Info className="w-4 h-4 text-blue-700 shrink-0" />
          <span>Jaminan Persistensi & Keamanan Data Selama 1 Tahun Penuh</span>
        </div>
        <ul className="list-disc list-inside space-y-1 text-slate-700 pl-1">
          <li>
            <strong>Penyimpanan Permanen di Hard Drive:</strong> PostgreSQL berjalan sebagai daemon sistem di latar belakang macOS. Data disimpan secara fisik di disk lokal sehingga <em>tidak akan hilang meskipun komputer dimatikan, di-restart, atau aplikasi ditutup</em>.
          </li>
          <li>
            <strong>Retensi 365 Hari:</strong> Skrip pencadangan <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">scripts/backup-db.sh</code> dikonfigurasi menyimpan berkas cadangan secara bergulir selama 365 hari penuh.
          </li>
          <li>
            <strong>Pencadangan Mandiri Kapan Saja:</strong> Administrator dan Kepala Badan dapat mengunduh salinan basis data kapan saja menggunakan tombol <em>Unduh Cadangan .SQL</em> untuk disimpan di flashdisk atau Google Drive.
          </li>
        </ul>
      </div>

      {/* Clean Confirmation Modal */}
      {showCleanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-extrabold text-slate-900">
                Bersihkan Data Pengajuan Uji Coba?
              </h3>
              <p className="text-xs text-slate-500">
                Aksi ini akan menghapus data pengajuan izin, riwayat alur persetujuan, dan surat terbit uji coba.
              </p>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
              <strong className="block mb-1">Data yang AMAN & TETAP DIPERTAHANKAN:</strong>
              • Seluruh Akun Pegawai & NIP
              <br />• Struktur Bidang & Ruangan BAPENDA
              <br />• Jenis Surat Izin & Template Dinas Resmi
              <br />• Kuota cuti tahunan pegawai kembali penuh 14 hari
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowCleanModal(false)}
                className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition"
              >
                Batal
              </button>
              <button
                onClick={handleCleanTransactions}
                disabled={actionLoading}
                className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition"
              >
                {actionLoading ? 'Membersihkan...' : 'Ya, Bersihkan Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

