'use client';

import React, { useState, useEffect } from 'react';
import { History, Search, Filter, ShieldCheck, Clock, Terminal } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedAction, setSelectedAction] = useState('ALL');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (selectedAction !== 'ALL') query.set('action', selectedAction);
      if (search) query.set('search', search);

      const res = await authFetch(`/api/admin/audit-logs?${query.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setLogs(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedAction]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  const getActionBadge = (action: string) => {
    let color = 'bg-slate-100 text-slate-800 border-slate-200';
    if (action.includes('APPROVE') || action.includes('ISSUE')) {
      color = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    } else if (action.includes('REJECT')) {
      color = 'bg-rose-50 text-rose-800 border-rose-300';
    } else if (action.includes('REVISION')) {
      color = 'bg-sky-50 text-sky-800 border-sky-300';
    } else if (action.includes('SUBMIT')) {
      color = 'bg-amber-50 text-amber-800 border-amber-300';
    } else if (action.includes('DOWNLOAD')) {
      color = 'bg-indigo-50 text-indigo-800 border-indigo-300';
    }

    return (
      <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${color}`}>
        {action}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Anti-Manipulasi & Read-Only Audit Trail</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-rose-600" />
            Jejak Rekam Aktivitas & Audit Log
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Seluruh aktivitas permohonan, pemeriksaan berjenjang, penolakan, revisi, tanda tangan elektronik, dan unduhan dicatat secara permanen.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aktivitas, nama pengguna, NIP, atau rincian aksi..."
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

        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter Aksi:
          </span>
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="ALL">Semua Aksi</option>
            <option value="LOGIN">LOGIN</option>
            <option value="SUBMIT_REQUEST">SUBMIT_REQUEST</option>
            <option value="APPROVE_LEVEL_1">APPROVE_LEVEL_1 (Ka. Ruangan)</option>
            <option value="APPROVE_LEVEL_2">APPROVE_LEVEL_2 (Ka. Bidang)</option>
            <option value="APPROVE_FINAL_AND_ISSUE">APPROVE_FINAL_AND_ISSUE (Ka. Badan)</option>
            <option value="REQUEST_REVISION_LEVEL_1">REQUEST_REVISION</option>
            <option value="REJECT_LEVEL_1">REJECT</option>
            <option value="DOWNLOAD_DOCUMENT">DOWNLOAD_DOCUMENT</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Waktu (WIB)</th>
                <th className="py-3 px-4">Pengguna / Pegawai</th>
                <th className="py-3 px-4">Jenis Aksi</th>
                <th className="py-3 px-4">Entitas & ID</th>
                <th className="py-3 px-4">Rincian Perubahan / Catatan</th>
                <th className="py-3 px-4">Alamat IP & Perangkat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-sans">
                    Memuat log aktivitas...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-sans">
                    Tidak ditemukan catatan audit log.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                      {format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm:ss')}
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <div className="font-bold text-slate-900">
                        {log.employee?.name || log.user?.username || 'Sistem'}
                      </div>
                      {log.employee?.nip && (
                        <div className="text-[10px] text-slate-500 font-mono">
                          NIP: {log.employee.nip}
                        </div>
                      )}
                      {log.user?.role?.name && (
                        <div className="text-[10px] text-bapenda-navy-700">
                          {log.user.role.name}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {getActionBadge(log.action)}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-mono text-[11px]">
                      <span className="font-bold">{log.entity}</span>
                      {log.entityId && (
                        <div className="text-[10px] text-slate-400">
                          {log.entityId.substring(0, 16)}...
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-sm">
                      <div className="text-[11px] text-slate-600 break-words font-sans bg-slate-50 p-1.5 rounded border border-slate-100">
                        {log.details || '-'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[11px]">
                      <div>IP: {log.ipAddress || '127.0.0.1'}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[150px]">
                        {log.userAgent || 'Desktop'}
                      </div>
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

