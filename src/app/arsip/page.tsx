'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Archive,
  Download,
  Eye,
  QrCode,
  ShieldCheck,
  Search,
  FileCheck,
  Calendar,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function ArsipSuratPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchArchive = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/requests?status=DISETUJUI');
      if (res.ok) {
        const json = await res.json();
        // Only items that have a letterDocument
        const issued = (json.data || []).filter((r: any) => r.letterDocument);
        setDocuments(issued);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArchive();
  }, []);

  const filtered = documents.filter((item) => {
    if (!search) return true;
    const s = search.toLowerCase();
    const docNo = item.letterDocument?.documentNumber?.toLowerCase() || '';
    const empName = item.employee?.name?.toLowerCase() || '';
    const nip = item.employee?.nip?.toLowerCase() || '';
    return docNo.includes(s) || empName.includes(s) || nip.includes(s);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Archive className="w-6 h-6 text-indigo-600" />
            Arsip Surat Izin Resmi BAPENDA
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kumpulan seluruh surat izin dinas yang telah disahkan secara elektronik oleh Kepala Badan.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan Nomor Surat Resmi, Nama Pegawai, atau NIP..."
            className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
          />
        </div>
      </div>

      {/* Documents Grid / Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Nomor Surat Resmi</th>
                <th className="py-3 px-4">Tanggal Terbit</th>
                <th className="py-3 px-4">Nama Pegawai / NIP</th>
                <th className="py-3 px-4">Perihal Izin</th>
                <th className="py-3 px-4">Integritas Hash BSrE</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Memuat arsip surat resmi...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Belum ada dokumen surat yang diterbitkan.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const doc = item.letterDocument;
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <div className="flex items-center gap-1.5 text-bapenda-navy-900">
                          <FileCheck className="w-4 h-4 text-emerald-600" />
                          <span>{doc.documentNumber}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {format(new Date(doc.issueDate), 'd MMMM yyyy', { locale: localeId })}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{item.employee?.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">NIP: {item.employee?.nip}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-800">{item.letterType?.name}</span>
                        <div className="text-[11px] text-slate-500">{item.durationDays} hari kerja</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                          {doc.documentHash.substring(0, 16)}...
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`/api/requests/${item.requestNumber}/pdf`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                            title="Unduh / Buka Dokumen PDF Resmi"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh PDF</span>
                          </a>

                          {doc.documentVerification && (
                            <Link
                              href={`/verifikasi/${doc.documentVerification.verificationCode}`}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition"
                              title="Halaman Verifikasi QR Code"
                            >
                              <QrCode className="w-4 h-4" />
                            </Link>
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

