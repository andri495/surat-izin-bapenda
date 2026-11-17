'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FilePlus,
  Calendar,
  FileText,
  Upload,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Sparkles,
  Info,
} from 'lucide-react';

export default function NewRequestPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [letterTypes, setLetterTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [selectedTypeId, setSelectedTypeId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [activityName, setActivityName] = useState<string>('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const [meRes, typesRes] = await Promise.all([
          fetch('/api/auth/me'),
          fetch('/api/admin/letter-types'),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          setCurrentUser(meData.user);
        }

        if (typesRes.ok) {
          const typesData = await typesRes.json();
          setLetterTypes(typesData.data || []);
          if (typesData.data?.length > 0) {
            setSelectedTypeId(typesData.data[0].id);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setFetching(false);
      }
    }
    init();
  }, []);

  const selectedType = letterTypes.find((t) => t.id === selectedTypeId);

  // Auto calculate duration in days
  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) return 0;
    const diff = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  const durationDays = calculateDays();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedTypeId || !startDate || !endDate || !reason) {
      setError('Mohon lengkapi jenis surat, tanggal izin, dan alasan pengajuan');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai');
      return;
    }

    if (selectedType?.maxDays && durationDays > selectedType.maxDays) {
      setError(
        `Durasi pengajuan (${durationDays} hari) melebihi batas maksimal untuk ${selectedType.name} (${selectedType.maxDays} hari)`
      );
      return;
    }

    try {
      setLoading(true);

      let attachmentUrl = null;
      let attachmentName = null;

      // Handle upload if file present
      if (attachmentFile) {
        setUploadingAttachment(true);
        const formData = new FormData();
        formData.append('file', attachmentFile);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || 'Gagal mengunggah dokumen pendukung');
        }

        attachmentUrl = uploadData.url;
        attachmentName = uploadData.name;
        setUploadingAttachment(false);
      } else if (selectedType?.requiresAttachment) {
        throw new Error(
          `Dokumen pendukung (${selectedType.attachmentLabel || 'lampiran'}) wajib diunggah untuk ${selectedType.name}`
        );
      }

      // Submit request
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          letterTypeId: selectedTypeId,
          startDate,
          endDate,
          reason,
          destination: destination || null,
          activityName: activityName || null,
          attachmentUrl,
          attachmentName,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'Gagal mengirim pengajuan');
      }

      router.push(`/pengajuan/${resData.data.requestNumber}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setUploadingAttachment(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-12 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-bapenda-navy-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Memuat formulir pengajuan...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FilePlus className="w-6 h-6 text-amber-600" />
            Formulir Pengajuan Surat Izin
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kirimkan permohonan izin untuk diperiksa berjenjang oleh Kepala Ruangan, Kepala Bidang, dan Kepala Badan.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Employee Identity Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Identitas Pemohon (Otomatis dari Sistem)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block">Nama Pegawai</span>
            <span className="font-bold text-slate-900 text-sm">{currentUser?.employee?.name || '-'}</span>
          </div>
          <div>
            <span className="text-slate-400 block">NIP</span>
            <span className="font-mono font-semibold text-slate-800">{currentUser?.employee?.nip || '-'}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Pangkat / Golongan</span>
            <span className="font-medium text-slate-800">{currentUser?.employee?.rank || '-'}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Jabatan / Unit Kerja</span>
            <span className="font-medium text-slate-800">
              {currentUser?.employee?.position || '-'} ({currentUser?.employee?.department?.name || 'BAPENDA'})
            </span>
          </div>
        </div>
      </div>

      {/* Form Submission Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        {/* 1. Pilih Jenis Surat Izin */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            1. Jenis Surat Izin
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {letterTypes.map((type) => {
              const isSelected = selectedTypeId === type.id;
              return (
                <button
                  type="button"
                  key={type.id}
                  onClick={() => setSelectedTypeId(type.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-bapenda-navy-50/80 border-bapenda-navy-800 ring-2 ring-bapenda-navy-800/10 text-bapenda-navy-950 font-semibold shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold">{type.name}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-bapenda-navy-800" />}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {type.description}
                  </p>
                  <div className="mt-2 text-[10px] text-amber-700 font-medium">
                    Maks. {type.maxDays || 12} hari • {type.requiresAttachment ? 'Wajib Lampiran' : 'Tanpa Lampiran'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Periode Pelaksanaan & Durasi */}
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            2. Periode Pelaksanaan Izin
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="block text-xs text-slate-600 mb-1 font-medium">Tanggal Mulai</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1 font-medium">Tanggal Selesai</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1 font-medium">Total Durasi</label>
              <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs sm:text-sm font-bold text-amber-900 flex items-center justify-between">
                <span>{durationDays} Hari Kerja</span>
                {selectedType?.maxDays && (
                  <span className="text-[10px] text-amber-700 font-normal">
                    (Maks. {selectedType.maxDays} hr)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Alasan & Detail Khusus */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            3. Rincian & Keterangan Pengajuan
          </label>

          <div>
            <label className="block text-xs text-slate-600 mb-1 font-medium">
              Alasan Pengajuan / Keperluan Izin <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Jelaskan keperluan atau alasan izin secara lengkap dan jelas..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-600 mb-1 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Lokasi / Alamat Tujuan (Opsional/Sesuai Kegiatan)
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Contoh: Kantor Samsat Rajabasa, Jakarta, dll"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                Nama Kegiatan / Acara (Opsional/Bimtek/Workshop)
              </label>
              <input
                type="text"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                placeholder="Contoh: Rakor Pajak Daerah Nasional 2026"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white transition"
              />
            </div>
          </div>
        </div>

        {/* 4. Unggah Dokumen Pendukung */}
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            4. Dokumen Pendukung {selectedType?.requiresAttachment && <span className="text-rose-500">* (Wajib)</span>}
          </label>
          <p className="text-xs text-slate-500 mb-3">
            {selectedType?.attachmentLabel || 'Unggah surat keterangan sakit, surat undangan, formulir cuti, atau dokumen relevan (PDF/JPG maks 10MB)'}
          </p>

          <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-slate-100/60 transition text-center">
            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
            <div className="text-xs text-slate-600">
              <label className="font-semibold text-bapenda-navy-800 hover:underline cursor-pointer">
                Pilih Berkas Dokumen
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            {attachmentFile ? (
              <div className="mt-2 text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {attachmentFile.name} ({(attachmentFile.size / 1024).toFixed(1)} KB)
              </div>
            ) : (
              <div className="text-[11px] text-slate-400 mt-1">Format PDF, JPG, PNG hingga 10 MB</div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-slate-400" />
            <span>Pengajuan akan langsung diteruskan ke Kepala Ruangan Anda.</span>
          </div>

          <button
            type="submit"
            disabled={loading || uploadingAttachment}
            className="px-6 py-3 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-sm shadow-md transition disabled:opacity-60 flex items-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Memproses Pengajuan...</span>
              </>
            ) : (
              <span>Kirim Pengajuan Izin</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
