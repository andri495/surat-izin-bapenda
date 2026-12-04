'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Search,
  Filter,
  FilePlus,
  Eye,
  Download,
  Edit,
  ArrowUpDown,
  RefreshCw,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function RequestsListPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [letterTypes, setLetterTypes] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedTypeCode, setSelectedTypeCode] = useState('ALL');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (selectedStatus !== 'ALL') query.set('status', selectedStatus);
      if (selectedTypeCode !== 'ALL') query.set('letterTypeCode', selectedTypeCode);
      if (search) query.set('search', search);

      const [res, meRes, typesRes] = await Promise.all([
        authFetch(`/api/requests?${query.toString()}`),
        authFetch('/api/auth/me'),
        fetch('/api/admin/letter-types'),
      ]);

      if (res.ok) {
        const json = await res.json();
        setRequests(json.data || []);
      }
      if (meRes.ok) {
        const meJson = await meRes.json();
        setCurrentUser(meJson.user);
      }
      if (typesRes.ok) {
        const typesJson = await typesRes.json();
        setLetterTypes(typesJson.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [selectedStatus, selectedTypeCode]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRequests();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-bapenda-navy-700" />
            Daftar Pengajuan Surat Izin
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kelola dan pantau status seluruh permohonan izin dalam instansi BAPENDA Provinsi Lampung.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchRequests}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-sm transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/pengajuan/baru"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
          >
            <FilePlus className="w-4 h-4 text-amber-400" />
            <span>Ajukan Izin Baru</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari berdasarkan No. Pengajuan, Nama Pegawai, NIP, atau Alasan..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-500 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
          >
            <option value="ALL">Semua Status</option>
            <option value="MENUNGGU_KEPALA_RUANGAN">Menunggu Ka. Ruangan</option>
            <option value="MENUNGGU_KEPALA_BIDANG">Menunggu Ka. Bidang</option>
            <option value="MENUNGGU_KEPALA_BADAN">Menunggu Ka. Badan</option>
            <option value="DISETUJUI">Disetujui & Diterbitkan</option>
            <option value="PERLU_REVISI">Perlu Revisi</option>
            <option value="DITOLAK">Ditolak</option>
          </select>

          {/* Type Filter */}
          <select
            value={selectedTypeCode}
            onChange={(e) => setSelectedTypeCode(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
          >
            <option value="ALL">Semua Jenis Surat</option>
            {letterTypes.map((t) => (
              <option key={t.id} value={t.code}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">No. Pengajuan</th>
                <th className="py-3 px-4">Pemohon</th>
                <th className="py-3 px-4">Jenis Surat</th>
                <th className="py-3 px-4">Periode</th>
                <th className="py-3 px-4">Alasan & Keperluan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-bapenda-navy-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Memuat data pengajuan...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Tidak ditemukan pengajuan dengan kriteria pencarian tersebut.
                  </td>
                </tr>
              ) : (
                requests.map((item) => {
                  const isOwner = item.employeeId === currentUser?.employee?.id;
                  const canRevise = isOwner && item.status === 'PERLU_REVISI';
                  const isIssued = item.status === 'DISETUJUI' && item.letterDocument;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900">
                        {item.requestNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{item.employee?.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          NIP: {item.employee?.nip}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {item.employee?.department?.name || 'BAPENDA'}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {item.letterType?.name}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-800 font-medium">
                          {format(new Date(item.startDate), 'd MMM yyyy', { locale: localeId })} -{' '}
                          {format(new Date(item.endDate), 'd MMM yyyy', { locale: localeId })}
                        </div>
                        <div className="text-[11px] text-slate-500">{item.durationDays} hari kerja</div>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <p className="text-slate-700 line-clamp-2 leading-relaxed">{item.reason}</p>
                        {item.destination && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Lokasi: {item.destination}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/pengajuan/${item.requestNumber}`}
                            className="p-1.5 bg-slate-100 hover:bg-bapenda-navy-900 hover:text-white text-slate-700 rounded-lg text-xs transition"
                            title="Lihat Detail & Jejak Alur"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          {canRevise && (
                            <Link
                              href={`/pengajuan/${item.requestNumber}/edit`}
                              className="p-1.5 bg-sky-100 hover:bg-sky-600 hover:text-white text-sky-700 rounded-lg text-xs transition"
                              title="Perbaiki & Ajukan Kembali"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                          )}

                          {isIssued && (
                            <a
                              href={`/api/requests/${item.requestNumber}/pdf`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 bg-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-800 rounded-lg text-xs transition"
                              title="Unduh Dokumen Surat PDF Resmi"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

