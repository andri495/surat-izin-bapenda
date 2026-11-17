'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileEdit,
  AlertCircle,
  Upload,
  CheckCircle2,
  ArrowLeft,
  Calendar,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { authFetch } from '@/lib/clientAuth';

export default function EditRequestPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const requestId = params.id;

  const [request, setRequest] = useState<any>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [destination, setDestination] = useState('');
  const [activityName, setActivityName] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadRequest() {
      try {
        const res = await authFetch(`/api/requests/${requestId}`);
        if (res.ok) {
          const json = await res.json();
          const r = json.data;
          setRequest(r);
          setStartDate(r.startDate.substring(0, 10));
          setEndDate(r.endDate.substring(0, 10));
          setReason(r.reason);
          setDestination(r.destination || '');
          setActivityName(r.activityName || '');
        } else {
          setError('Pengajuan tidak ditemukan');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadRequest();
  }, [requestId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setSubmitting(true);

      let attachmentUrl = request.attachmentUrl;
      let attachmentName = request.attachmentName;

      if (attachmentFile) {
        const formData = new FormData();
        formData.append('file', attachmentFile);

        const uploadRes = await authFetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || 'Gagal mengunggah berkas perbaikan');
        }

        attachmentUrl = uploadData.url;
        attachmentName = uploadData.name;
      }

      const res = await authFetch(`/api/requests/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate,
          endDate,
          reason,
          destination: destination || null,
          activityName: activityName || null,
          attachmentUrl,
          attachmentName,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal memperbarui pengajuan');
      }

      router.push(`/pengajuan/${request.requestNumber}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-bapenda-navy-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Memuat data pengajuan...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-2 pb-2">
        <button
          onClick={() => router.back()}
          className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Batal & Kembali
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2 mb-1">
          <FileEdit className="w-5 h-5 text-sky-600" />
          Perbaikan Pengajuan: {request?.requestNumber}
        </h1>
        <p className="text-xs text-slate-500">
          Perbarui data sesuai catatan pejabat pemeriksa, kemudian kirim ulang untuk ditinjau kembali.
        </p>

        {/* Revision alert */}
        {request?.revisionNotes && (
          <div className="mt-4 p-4 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-900">
            <span className="font-bold block mb-1 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-sky-600" />
              Catatan Permintaan Revisi:
            </span>
            <p className="italic leading-relaxed">&quot;{request.revisionNotes}&quot;</p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Mulai</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Selesai</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Alasan / Keterangan</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lokasi / Destinasi</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kegiatan</label>
              <input
                type="text"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ganti Berkas Lampiran Pendukung (Opsional)
            </label>
            <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 text-center">
              <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
              <label className="text-xs font-semibold text-bapenda-navy-700 cursor-pointer hover:underline">
                Pilih Berkas Baru
                <input
                  type="file"
                  onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              {attachmentFile ? (
                <div className="text-xs text-emerald-700 font-semibold mt-1">
                  {attachmentFile.name}
                </div>
              ) : request?.attachmentName ? (
                <div className="text-[11px] text-slate-500 mt-1">
                  Berkas lama: {request.attachmentName}
                </div>
              ) : null}
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm transition disabled:opacity-50"
            >
              {submitting ? 'Menyimpan Perbaikan...' : 'Kirim Ulang Pengajuan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

