'use client';

import React, { useState, useEffect } from 'react';
import { ScrollText, Plus, FileCheck, CheckCircle2, Save, X, AlertCircle } from 'lucide-react';
import { authFetch } from '@/lib/clientAuth';

type TemplateDraft = {
  name: string;
  code: string;
  institutionName: string;
  agencyName: string;
  agencyAddress: string;
  agencyContact: string;
  headerTitle: string;
  numberingFormat: string;
  bodyTemplate: string;
  footerNote: string;
};

const EMPTY_DRAFT: TemplateDraft = {
  name: '',
  code: '',
  institutionName: 'PEMERINTAH PROVINSI LAMPUNG',
  agencyName: 'BADAN PENDAPATAN DAERAH',
  agencyAddress: '',
  agencyContact: '',
  headerTitle: 'SURAT IZIN',
  numberingFormat: '800/{SEQ}/V.03/{YEAR}',
  bodyTemplate: '',
  footerNote: '',
};

export default function AdminTemplatePage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [draft, setDraft] = useState<TemplateDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/admin/templates');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memuat template surat');
      setTemplates(json.data || []);
    } catch (error) {
      console.error('Failed to load letter templates:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Gagal memuat template surat.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleCreateTemplate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await authFetch('/api/admin/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal membuat template surat');

      setMessage({ type: 'success', text: json.message || 'Template surat berhasil dibuat.' });
      setDraft(EMPTY_DRAFT);
      setShowCreateForm(false);
      await loadTemplates();
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Gagal membuat template surat.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            <ScrollText className="h-6 w-6 text-indigo-600" />
            Template Surat Dinas & Format Penomoran
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Kelola kop dinas, format nomor, dan redaksi surat resmi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMessage(null);
            setShowCreateForm((open) => !open);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-bapenda-navy-900 px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-bapenda-navy-800"
        >
          {showCreateForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4 text-amber-400" />}
          {showCreateForm ? 'Tutup Formulir' : 'Tambah Template'}
        </button>
      </div>

      {message && (
        <div className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${
          message.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-rose-200 bg-rose-50 text-rose-800'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {message.text}
        </div>
      )}

      {showCreateForm && (
        <form onSubmit={handleCreateTemplate} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="font-bold text-slate-900">Buat Template Surat Baru</h2>
            <p className="mt-1 text-xs text-slate-500">Isi data kop dan redaksi. Nama, kode, dan redaksi badan wajib diisi.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {([
              ['name', 'Nama template', true],
              ['code', 'Kode template', true],
              ['institutionName', 'Nama pemerintah/instansi', false],
              ['agencyName', 'Nama badan', false],
              ['agencyAddress', 'Alamat kantor', false],
              ['agencyContact', 'Kontak kantor', false],
              ['headerTitle', 'Judul surat', false],
              ['numberingFormat', 'Format nomor surat', false],
            ] as const).map(([field, label, required]) => (
              <label key={field} className="space-y-1.5 text-sm font-medium text-slate-700">
                <span>{label}{required && <span className="ml-1 text-rose-600">*</span>}</span>
                <input
                  required={required}
                  value={draft[field]}
                  onChange={(event) => setDraft((current) => ({ ...current, [field]: event.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-bapenda-navy-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-bapenda-navy-900/10"
                />
              </label>
            ))}
            <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">
              <span>Redaksi badan surat <span className="text-rose-600">*</span></span>
              <textarea
                required
                rows={4}
                value={draft.bodyTemplate}
                onChange={(event) => setDraft((current) => ({ ...current, bodyTemplate: event.target.value }))}
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-bapenda-navy-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-bapenda-navy-900/10"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">
              <span>Catatan kaki hukum</span>
              <textarea
                rows={2}
                value={draft.footerNote}
                onChange={(event) => setDraft((current) => ({ ...current, footerNote: event.target.value }))}
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-bapenda-navy-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-bapenda-navy-900/10"
              />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setShowCreateForm(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
              Batal
            </button>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-bapenda-navy-950 shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60">
              <Save className="h-4 w-4" />
              {saving ? 'Menyimpan...' : 'Simpan Template'}
            </button>
          </div>
        </form>
      )}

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
