'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  Eye,
  RefreshCw,
  UserCheck,
  Search,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function PersetujuanBidangPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/requests?status=MENUNGGU_KEPALA_BIDANG');
      if (res.ok) {
        const json = await res.json();
        setRequests(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const filteredRequests = requests.filter((item) => {
    const query = search.trim().toLowerCase();
    return (
      !query ||
      [item.requestNumber, item.employee?.name, item.employee?.nip, item.letterType?.name]
        .some((value) => String(value || '').toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-100 text-orange-900 text-xs font-semibold mb-2">
            <span>Tahap 2 Alur Persetujuan</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-orange-600" />
            Telaah & Persetujuan Kepala Bidang
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Penilaian substansi perizinan pegawai yang telah diverifikasi oleh Kepala Ruangan.
          </p>
        </div>

        <button
          onClick={fetchQueue}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-sm transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <span className="text-xs font-bold text-slate-700">
            Antrean Menunggu Telaah Bidang ({requests.length})
          </span>
          <span className="text-[11px] text-slate-500">
            Pengajuan yang telah lolos verifikasi Kepala Ruangan
          </span>
        </div>

        <div className="border-b border-slate-100 bg-slate-50/70 p-4">
          <label className="relative block max-w-xl">
            <span className="sr-only">Cari antrean pengajuan</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nomor pengajuan, nama, NIP, atau jenis surat..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm shadow-sm focus:border-bapenda-navy-600 focus:outline-none focus:ring-4 focus:ring-bapenda-navy-900/10"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/70 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">No. Pengajuan</th>
                <th className="py-3 px-4">Pegawai / NIP</th>
                <th className="py-3 px-4">Jenis Surat</th>
                <th className="py-3 px-4">Periode</th>
                <th className="py-3 px-4">Status Ka. Ruangan</th>
                <th className="py-3 px-4 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Memuat antrean bidang...
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    {requests.length === 0 ? (
                      <>
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                        Tidak ada pengajuan yang menunggu telaah Kepala Bidang.
                      </>
                    ) : 'Tidak ada pengajuan yang cocok dengan pencarian.'}
                  </td>
                </tr>
              ) : (
                filteredRequests.map((item) => {
                  const ruanganApproval = item.approvals?.find((a: any) => a.stepOrder === 1);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-900">
                        {item.requestNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{item.employee?.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          NIP: {item.employee?.nip}
                        </div>
                        <div className="text-[10px] text-slate-400">{item.employee?.department?.name}</div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {item.letterType?.name}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">
                          {format(new Date(item.startDate), 'd MMM yyyy', { locale: localeId })} -{' '}
                          {format(new Date(item.endDate), 'd MMM yyyy', { locale: localeId })}
                        </div>
                        <div className="text-[11px] text-slate-500">{item.durationDays} hari kerja</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        {ruanganApproval ? (
                          <div className="text-xs bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-200">
                            <span className="font-semibold flex items-center gap-1">
                              <UserCheck className="w-3.5 h-3.5" /> Disetujui Ka. Ruangan
                            </span>
                            {ruanganApproval.notes && (
                              <p className="text-[11px] text-emerald-700 italic mt-0.5">
                                &quot;{ruanganApproval.notes}&quot;
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs bg-sky-50 text-sky-800 p-2 rounded-lg border border-sky-200">
                            <span className="font-semibold flex items-center gap-1">
                              <UserCheck className="w-3.5 h-3.5 text-sky-600" /> Langsung ke Atasan
                            </span>
                            <p className="text-[10px] text-sky-700 mt-0.5">
                              Permohonan dari Ka. Ruangan / Staf Bidang
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/pengajuan/${item.requestNumber}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs shadow-sm transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Telaah Sekarang</span>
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
    </div>
  );
}
