'use client';

import React, { useState, useEffect } from 'react';
import { ScrollText, Plus, FileCheck, CheckCircle2 } from 'lucide-react';

export default function AdminTemplatePage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTemplates() {
      try {
        const res = await fetch('/api/admin/templates');
        if (res.ok) {
          const json = await res.json();
          setTemplates(json.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadTemplates();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <ScrollText className="w-6 h-6 text-indigo-600" />
          Template Surat Dinas & Format Penomoran
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Konfigurasi tata letak kop dinas BAPENDA Lampung, format penomoran surat, dan redaksi hukum resmi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-12 text-center text-slate-400">Memuat template surat...</div>
        ) : (
          templates.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {tpl.code}
                    </span>
                    <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded">
                      Aktif (Default)
                    </span>
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-lg mt-1">{tpl.name}</h3>
                </div>

                <div className="text-xs text-slate-500">
                  Digunakan oleh <span className="font-bold text-slate-800">{tpl.letterTypes?.length || 7}</span> jenis surat izin
                </div>
              </div>

              {/* Kop Preview */}
              <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
                  Pratinjau Kop Surat Resmi
                </span>
                <div className="font-extrabold text-bapenda-navy-950 text-sm">{tpl.institutionName}</div>
                <div className="font-extrabold text-bapenda-navy-900 text-base">{tpl.agencyName}</div>
                <div className="text-xs text-slate-600 max-w-xl mx-auto">{tpl.agencyAddress}</div>
                <div className="text-[11px] text-slate-500">{tpl.agencyContact}</div>
                <div className="w-full border-b-2 border-bapenda-navy-900 my-2" />
                <div className="w-full border-b border-bapenda-navy-900 -mt-1.5" />
              </div>

              {/* Numbering Format & Redaksi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1">
                  <span className="text-slate-400 block font-semibold">Format Penomoran Surat Otomatis</span>
                  <span className="font-mono text-sm font-extrabold text-bapenda-navy-900">
                    {tpl.numberingFormat}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Variabel &#123;SEQ&#125; diisi nomor urut 3 digit, &#123;YEAR&#125; diisi tahun berjalan secara otomatis saat pengesahan Kepala Badan.
                  </p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1">
                  <span className="text-slate-400 block font-semibold">Judul Dokumen</span>
                  <span className="font-bold text-sm text-slate-800">{tpl.headerTitle}</span>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Ditampilkan di bagian tengah atas surat dinas di bawah kop resmi.
                  </p>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-1">Redaksi Badan Surat Dasar</span>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed italic">
                  &quot;{tpl.bodyTemplate}&quot;
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-semibold mb-1">Catatan Kaki Hukum</span>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                  {tpl.footerNote || '-'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

