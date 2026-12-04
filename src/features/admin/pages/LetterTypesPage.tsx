'use client';

import React, { useState, useEffect } from 'react';
import { FileCog, Plus, CheckCircle2, Clock, Paperclip, X } from 'lucide-react';

export default function AdminJenisSuratPage() {
  const [letterTypes, setLetterTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [maxDays, setMaxDays] = useState('14');
  const [requiresAttachment, setRequiresAttachment] = useState(false);
  const [attachmentLabel, setAttachmentLabel] = useState('');

  const fetchTypes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/letter-types');
      if (res.ok) {
        const json = await res.json();
        setLetterTypes(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTypes();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch('/api/admin/letter-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          name,
          description,
          maxDays: parseInt(maxDays, 10),
          requiresAttachment,
          attachmentLabel: attachmentLabel || null,
        }),
      });

      if (res.ok) {
        setShowModal(false);
        setCode('');
        setName('');
        setDescription('');
        fetchTypes();
      } else {
        const errJson = await res.json();
        alert(errJson.error || 'Gagal menyimpan');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileCog className="w-6 h-6 text-bapenda-navy-700" />
            Manajemen Jenis Surat Izin Kedinasan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Konfigurasi jenis izin, batas durasi maksimal hari, kewajiban dokumen lampiran, dan format form.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Tambah Jenis Surat</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 py-12 text-center text-slate-400">
            Memuat daftar jenis surat izin...
          </div>
        ) : (
          letterTypes.map((type) => (
            <div
              key={type.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-bapenda-navy-300 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] font-bold text-bapenda-navy-900 bg-bapenda-navy-50 px-2.5 py-0.5 rounded border border-bapenda-navy-200">
                    {type.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Maks. {type.maxDays || 14} hari
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{type.name}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{type.description || '-'}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                  {type.requiresAttachment ? (
                    <span className="text-amber-700 font-semibold">Wajib Lampiran</span>
                  ) : (
                    <span className="text-slate-400">Tanpa Lampiran</span>
                  )}
                </span>
                <span className="font-medium text-slate-400">
                  {type._count?.letterRequests || 0} Pengajuan
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Create */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-base">Tambah Jenis Surat Izin Baru</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Unik</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: IZIN_BELAJAR"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Jenis Surat</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Surat Izin Belajar / Ujian Dinas"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Deskripsi peruntukan surat izin..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Batas Maksimal Hari</label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={maxDays}
                  onChange={(e) => setMaxDays(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="reqAttach"
                  checked={requiresAttachment}
                  onChange={(e) => setRequiresAttachment(e.target.checked)}
                  className="rounded text-bapenda-navy-900 focus:ring-bapenda-navy-800"
                />
                <label htmlFor="reqAttach" className="text-xs text-slate-700 font-medium">
                  Wajibkan unggah dokumen pendukung (lampiran)
                </label>
              </div>

              {requiresAttachment && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Label Lampiran</label>
                  <input
                    type="text"
                    value={attachmentLabel}
                    onChange={(e) => setAttachmentLabel(e.target.value)}
                    placeholder="Contoh: Surat Rekomendasi Kampus / Surat Tugas"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              )}

              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-bapenda-navy-900 text-white rounded-xl text-xs font-bold hover:bg-bapenda-navy-800 transition"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

