'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileCheck2,
  CheckCircle2,
  ShieldCheck,
  Eye,
  RefreshCw,
  QrCode,
  FileText,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function PersetujuanKabanPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/requests?status=MENUNGGU_KEPALA_BADAN');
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-semibold mb-2">
            <span>Tahap 3 & Akhir: Pengesahan Instansi</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-bapenda-navy-900" />
            Pengesahan Akhir & Tanda Tangan Elektronik Kepala Badan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Persetujuan final menggunakan Sertifikat Elektronik BSrE BSSN dan penerbitan otomatis dokumen PDF resmi.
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
            Antrean Menunggu Pengesahan Akhir ({requests.length})
          </span>
          <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Telah Lolos Ka. Ruangan & Ka. Bidang
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/70 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">No. Pengajuan</th>
                <th className="py-3 px-4">Pegawai / NIP</th>
                <th className="py-3 px-4">Jenis Surat</th>
                <th className="py-3 px-4">Periode</th>
                <th className="py-3 px-4">Telaah Bidang</th>
                <th className="py-3 px-4 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Memuat antrean pengesahan...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    Semua pengajuan telah disahkan. Tidak ada antrean Kepala Badan saat ini.
                  </td>
                </tr>
              ) : (
                requests.map((item) => {
                  const bidangApproval = item.approvals?.find((a: any) => a.stepOrder === 2);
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
                        {bidangApproval ? (
                          <div className="text-xs bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-200">
                            <span className="font-semibold block">Disetujui Ka. Bidang:</span>
                            <p className="text-[11px] text-emerald-700 italic mt-0.5">
                              &quot;{bidangApproval.notes || 'Sesuai ketentuan dinas'}&quot;
                            </p>
                          </div>
                        ) : (
                          <div className="text-xs bg-sky-50 text-sky-800 p-2 rounded-lg border border-sky-200">
                            <span className="font-semibold block text-sky-900">Langsung ke Atasan:</span>
                            <p className="text-[10px] text-sky-700 mt-0.5">
                              Permohonan dari Ka. Bidang / Bawahan Langsung Kaban
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/pengajuan/${item.requestNumber}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs shadow transition"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                          <span>Pengesahan & TTE</span>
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

