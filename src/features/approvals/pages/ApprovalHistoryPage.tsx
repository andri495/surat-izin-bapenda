'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { History, Eye, ShieldCheck, CheckCircle2 } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function RiwayatPersetujuanPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await authFetch('/api/requests?limit=100');
        if (res.ok) {
          const json = await res.json();
          // Filter requests that have approvals
          const withApprovals = (json.data || []).filter((r: any) => r.approvals && r.approvals.length > 0);
          setRequests(withApprovals);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <History className="w-6 h-6 text-slate-700" />
          Riwayat Persetujuan Berjenjang
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Catatan resmi seluruh tahapan persetujuan dan tanda tangan digital pejabat BAPENDA Lampung.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">No. Pengajuan</th>
                <th className="py-3 px-4">Pemohon</th>
                <th className="py-3 px-4">Jenis Surat</th>
                <th className="py-3 px-4">Jejak Pejabat Pemeriksa</th>
                <th className="py-3 px-4">Status Terkini</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Memuat riwayat persetujuan...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Belum ada riwayat persetujuan.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-900">
                      {r.requestNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{r.employee?.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">NIP: {r.employee?.nip}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {r.letterType?.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        {r.approvals.map((app: any) => (
                          <div key={app.id} className="text-[11px] flex items-center gap-1.5 text-slate-700">
                            <span className="font-semibold text-slate-900">
                              {app.roleCode === 'KEPALA_RUANGAN'
                                ? 'Ka. Ruangan'
                                : app.roleCode === 'KEPALA_BIDANG'
                                ? 'Ka. Bidang'
                                : 'Ka. Badan'}
                              :
                            </span>
                            <span>{app.approver?.name}</span>
                            <span className="text-[10px] text-slate-400">
                              ({format(new Date(app.signedAt), 'dd/MM/yy HH:mm')})
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/pengajuan/${r.requestNumber}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-bapenda-navy-900 hover:text-white text-slate-700 rounded-lg text-xs font-medium transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Rincian</span>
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

