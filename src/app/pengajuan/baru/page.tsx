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
import { authFetch } from '@/lib/clientAuth';

export default function NewRequestPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [letterTypes, setLetterTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Helper to format date YYYY-MM-DD
  const formatDateForInput = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Helper to add days
  const addDays = (d: Date, days: number) => {
    const copy = new Date(d);
    copy.setDate(copy.getDate() + days);
    return copy;
  };

  const today = new Date();
  const todayStr = formatDateForInput(today);
  const defaultCutiEndStr = formatDateForInput(addDays(today, 2)); // 3 days total

  // Form states
  const [selectedTypeId, setSelectedTypeId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(defaultCutiEndStr);
  const [reason, setReason] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [activityName, setActivityName] = useState<string>('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const selectedType = letterTypes.find((t) => t.id === selectedTypeId);

  const userRole = currentUser?.role;
  const userPosition = (currentUser?.employee?.position || '').toLowerCase();
  const userHasRoom = !!currentUser?.employee?.roomId;

  const isUserKaRuangan =
    userRole === 'KEPALA_RUANGAN' ||
    userPosition.includes('kepala seksi') ||
    userPosition.includes('kepala ruangan') ||
    userPosition.includes('kasubbag') ||
    userPosition.includes('kepala subbagian');

  const isUserKaBidang =
    userRole === 'KEPALA_BIDANG' ||
    userPosition.includes('kepala bidang') ||
    userPosition.includes('sekretaris badan');

  const isUserKaBadan =
    userRole === 'KEPALA_BADAN' ||
    userPosition.includes('kepala badan');

  let hierarchyNotice = 'Permohonan izin akan diteruskan berjenjang: Kepala Ruangan → Kepala Bidang → Kepala Badan.';
  let footerNotice = 'Pengajuan akan langsung diteruskan ke Kepala Ruangan Anda.';

  if (isUserKaBadan) {
    hierarchyNotice = 'Sebagai Kepala Badan (Pimpinan Tertinggi), pengajuan izin Anda akan langsung disahkan secara otomatis.';
    footerNotice = 'Pengajuan akan langsung disahkan otomatis sebagai Kepala Badan.';
  } else if (isUserKaBidang) {
    hierarchyNotice = 'Sebagai Kepala Bidang, permohonan izin Anda langsung diajukan ke atasan langsung Anda: Kepala Badan.';
    footerNotice = 'Pengajuan akan langsung diteruskan ke atasan langsung: Kepala Badan.';
  } else if (isUserKaRuangan || (!userHasRoom && currentUser?.employee?.departmentId)) {
    hierarchyNotice = isUserKaRuangan
      ? 'Sebagai Kepala Ruangan / Seksi, permohonan izin Anda langsung diajukan ke atasan langsung: Kepala Bidang, lalu ke Kepala Badan.'
      : 'Sebagai Pegawai langsung di bawah Bidang, permohonan izin Anda langsung diajukan ke atasan langsung: Kepala Bidang, lalu ke Kepala Badan.';
    footerNotice = 'Pengajuan akan langsung diteruskan ke atasan langsung: Kepala Bidang.';
  }

  useEffect(() => {
    async function init() {
      try {
        const [meRes, typesRes] = await Promise.all([
          authFetch('/api/auth/me'),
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

  const handleSelectType = (type: any) => {
    setSelectedTypeId(type.id);
    setError(null);

    // If Cuti selected and duration < 3, auto set endDate to at least 3 days
    if (type.code === 'CUTI') {
      const s = startDate ? new Date(startDate) : new Date();
      setEndDate(formatDateForInput(addDays(s, 2))); // 3 days
    } else if (type.maxDays === 1) {
      setEndDate(startDate || todayStr);
    }
  };

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    if (selectedType?.code === 'CUTI' && val) {
      const s = new Date(val);
      setEndDate(formatDateForInput(addDays(s, 2))); // 3 days
    } else if (selectedType?.maxDays === 1) {
      setEndDate(val);
    }
  };

  // Auto calculate duration in days
  const calculateDays = () => {
    if (!startDate || !endDate) return 1;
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

    // Ketentuan Surat Izin Cuti: Minimal 3 hari kerja
    if (selectedType?.code === 'CUTI' && durationDays < 3) {
      setError('Sesuai ketentuan BAPENDA, pengajuan Surat Izin Cuti minimal 3 hari kerja.');
      return;
    }

    // Ketentuan Surat Izin Sakit: Wajib lampirkan surat dokter
    if (selectedType?.code === 'SAKIT' && !attachmentFile) {
      setError('Pengajuan Surat Izin Sakit wajib melampirkan berkas Surat Keterangan Dokter dari fasilitas kesehatan resmi.');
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

        const uploadRes = await authFetch('/api/upload', {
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
      }

      // Submit request
      const res = await authFetch('/api/requests', {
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

      window.location.href = `/pengajuan/${resData.data.requestNumber}`;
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

        {/* Superior Routing Info Pill */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 font-bold text-[10px] shrink-0 self-start sm:self-auto">
            <Sparkles className="w-3 h-3 text-cyan-700" />
            <span>ALUR PERSETUJUAN JABATAN</span>
          </div>
          <span className="text-slate-600 font-medium leading-relaxed">
            {hierarchyNotice}
          </span>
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
              const isCuti = type.code === 'CUTI';
              const isSakit = type.code === 'SAKIT';

              return (
                <button
                  type="button"
                  key={type.id}
                  onClick={() => handleSelectType(type)}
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
                  
                  {isCuti ? (
                    <div className="mt-2 text-[10px] font-semibold text-emerald-800 flex items-center justify-between">
                      <span>Min. 3 hari • Jatah 14 hr/thn</span>
                      <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200 font-bold">
                        Tanpa Lampiran
                      </span>
                    </div>
                  ) : isSakit ? (
                    <div className="mt-2 text-[10px] font-semibold text-rose-800 flex items-center justify-between">
                      <span>Maks. {type.maxDays || 14} hari</span>
                      <span className="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded border border-rose-200 font-bold">
                        Wajib Surat Dokter
                      </span>
                    </div>
                  ) : (
                    <div className="mt-2 text-[10px] text-amber-700 font-medium flex items-center justify-between">
                      <span>Maks. {type.maxDays || 12} hari</span>
                      <span className="text-slate-500">{type.requiresAttachment ? 'Wajib Lampiran' : 'Tanpa Lampiran'}</span>
                    </div>
                  )}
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
                onChange={(e) => handleStartDateChange(e.target.value)}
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
                {selectedType?.code === 'CUTI' ? (
                  <span className="text-[10px] text-amber-800 font-semibold bg-amber-100 px-1.5 py-0.5 rounded">
                    (Min. 3 hari)
                  </span>
                ) : selectedType?.maxDays ? (
                  <span className="text-[10px] text-amber-700 font-normal">
                    (Maks. {selectedType.maxDays} hr)
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {selectedType?.code === 'CUTI' && (
            <div className="mt-3 space-y-2">
              <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Aturan Cuti Tahunan BAPENDA:</strong> Minimal pengajuan <strong>3 hari kerja</strong>, kuota total tahunan <strong>14 hari kerja / tahun</strong>.
                  </span>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded border border-emerald-300 shrink-0 self-start sm:self-auto">
                  ✓ Tanpa Dokumen Pendukung
                </span>
              </div>

              {currentUser?.cutiQuota && (
                <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-bapenda-navy-900 mr-2">
                      📊 Sisa Kuota Cuti Anda Tahun {new Date().getFullYear()}:
                    </span>
                    <span className="font-black text-blue-800 text-sm">
                      {currentUser.cutiQuota.remaining} Hari
                    </span>{' '}
                    <span className="text-slate-500 text-[11px]">
                      (Terpakai: {currentUser.cutiQuota.used} hari dari jatah {currentUser.cutiQuota.total} hari/thn)
                    </span>
                  </div>
                  {durationDays > currentUser.cutiQuota.remaining ? (
                    <span className="text-[11px] font-bold text-rose-700 bg-rose-100 border border-rose-300 px-2 py-0.5 rounded">
                      ⚠️ Melebihi Sisa Kuota ({durationDays} &gt; {currentUser.cutiQuota.remaining} hari)
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/60 border border-emerald-200 px-2 py-0.5 rounded">
                      Sisa setelah pengajuan ini: {currentUser.cutiQuota.remaining - durationDays} hari
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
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
          {selectedType?.code === 'CUTI' ? (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                4. Dokumen Pendukung (Tidak Diperlukan)
              </label>
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900">
                  <p className="font-bold text-sm">Surat Izin Cuti Tidak Memerlukan Dokumen Pendukung</p>
                  <p className="text-emerald-700 mt-1 leading-relaxed">
                    Pengajuan Cuti Tahunan (minimal 3 hari kerja, jatah tahunan 14 hari) diproses langsung secara online tanpa perlu mengunggah berkas lampiran apapun. Anda dapat langsung menekan tombol <strong>Kirim Pengajuan Izin</strong> di bawah.
                  </p>
                </div>
              </div>
            </div>
          ) : selectedType?.code === 'SAKIT' ? (
            <div>
              <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl mb-3 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-900">
                  <p className="font-bold text-sm">Surat Izin Sakit Wajib Melampirkan Surat Dokter</p>
                  <p className="text-rose-700 mt-0.5 leading-relaxed">
                    Sesuai ketentuan, permohonan izin sakit wajib melampirkan bukti surat istirahat / surat keterangan dokter dari klinik, puskesmas, atau rumah sakit resmi.
                  </p>
                </div>
              </div>

              <label className="block text-xs font-bold text-rose-900 uppercase tracking-wider mb-1">
                4. Dokumen Pendukung <span className="text-rose-600">* (Wajib Diunggah)</span>
              </label>
              <p className="text-xs text-slate-500 mb-3">
                Unggah Surat Keterangan Dokter (Format PDF atau gambar JPG/PNG maks 10 MB)
              </p>

              <div className="p-4 border-2 border-dashed border-rose-300 rounded-2xl bg-rose-50/40 hover:bg-rose-50/70 transition text-center">
                <Upload className="w-6 h-6 text-rose-500 mx-auto mb-1.5" />
                <div className="text-xs text-slate-700">
                  <label className="font-bold text-rose-700 hover:underline cursor-pointer">
                    Pilih Berkas Surat Keterangan Dokter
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
                  <div className="text-[11px] text-rose-600 font-medium mt-1">
                    * Belum ada berkas surat dokter yang dipilih
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                4. Dokumen Pendukung {selectedType?.requiresAttachment && <span className="text-rose-500">* (Wajib)</span>}
              </label>
              <p className="text-xs text-slate-500 mb-3">
                {selectedType?.attachmentLabel || 'Unggah surat tugas, surat undangan kegiatan, atau dokumen pendukung relevan (PDF/JPG maks 10MB)'}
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
                  <div className="text-[11px] text-slate-400 mt-1">Format PDF, JPG, PNG hingga 10 MB (Opsional)</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-4 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-cyan-700 shrink-0" />
            <span className="font-medium text-slate-700">{footerNotice}</span>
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

