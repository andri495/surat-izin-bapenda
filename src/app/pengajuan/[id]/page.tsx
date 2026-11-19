'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  User,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Download,
  QrCode,
  ShieldCheck,
  FileCheck,
  ArrowLeft,
  Paperclip,
  ExternalLink,
  Edit,
  Shield,
  Building2,
  ArrowRight,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import ApprovalTimeline from '@/components/ui/ApprovalTimeline';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { authFetch } from '@/lib/clientAuth';

export default function RequestDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const requestId = params.id;

  const [request, setRequest] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Approval action states
  const [decisionNotes, setDecisionNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [reqRes, meRes] = await Promise.all([
        authFetch(`/api/requests/${requestId}`),
        authFetch('/api/auth/me'),
      ]);

      if (reqRes.ok) {
        const json = await reqRes.json();
        setRequest(json.data);
      } else {
        const errJson = await reqRes.json();
        setError(errJson.error || 'Pengajuan tidak ditemukan');
      }

      if (meRes.ok) {
        const meJson = await meRes.json();
        setCurrentUser(meJson.user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [requestId]);

  const handleProcessApproval = async (decision: 'APPROVE' | 'REJECT' | 'REVISION') => {
    setActionError(null);

    if ((decision === 'REJECT' || decision === 'REVISION') && !decisionNotes.trim()) {
      setActionError('Wajib mengisi catatan/alasan untuk penolakan atau permintaan revisi');
      return;
    }

    try {
      setActionLoading(true);
      const res = await authFetch(`/api/requests/${requestId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          notes: decisionNotes,
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'Gagal memproses persetujuan');
      }

      // Reload updated request
      await loadData();
      setDecisionNotes('');
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-bapenda-navy-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Memuat detail pengajuan...
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center bg-white rounded-2xl border border-slate-200">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 mb-1">Pengajuan Tidak Ditemukan</h2>
        <p className="text-xs text-slate-500 mb-4">{error}</p>
        <Link
          href="/pengajuan"
          className="px-4 py-2 bg-bapenda-navy-900 text-white rounded-xl text-xs font-semibold"
        >
          Kembali ke Daftar
        </Link>
      </div>
    );
  }

  const role = currentUser?.role;
  const isOwner = currentUser?.employee?.id === request.employeeId;

  // Pejabat struktural yang berwenang mengambil tindakan persetujuan
  // Administrator TIDAK BOLEH klik setujui, hanya bertugas mengontrol dan memantau
  const canApproveRuangan =
    role === 'KEPALA_RUANGAN' &&
    request.status === 'MENUNGGU_KEPALA_RUANGAN' &&
    !isOwner;

  const canApproveBidang =
    role === 'KEPALA_BIDANG' &&
    request.status === 'MENUNGGU_KEPALA_BIDANG' &&
    !isOwner;

  const canApproveKaban =
    role === 'KEPALA_BADAN' &&
    request.status === 'MENUNGGU_KEPALA_BADAN' &&
    !isOwner;

  const showApprovalPanel = canApproveRuangan || canApproveBidang || canApproveKaban;
  const isAdminMonitoring = role === 'ADMIN';

  // Identifikasi posisi pemohon untuk penyesuaian alur hierarki
  const applicantRole = request.employee?.user?.role?.code;
  const applicantPosition = (request.employee?.position || '').toLowerCase();
  const isKaRuangan =
    applicantRole === 'KEPALA_RUANGAN' ||
    applicantPosition.includes('kepala seksi') ||
    applicantPosition.includes('kepala ruangan') ||
    applicantPosition.includes('kasubbag') ||
    applicantPosition.includes('kepala subbagian');
  const isKaBidang =
    applicantRole === 'KEPALA_BIDANG' ||
    applicantPosition.includes('kepala bidang') ||
    applicantPosition.includes('sekretaris badan');
  const hasStep1Bypassed = isKaRuangan || isKaBidang || (!request.employee?.roomId && !!request.employee?.departmentId);
  const hasStep2Bypassed = isKaBidang;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between pb-2">
        <Link
          href="/pengajuan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-bapenda-navy-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Pengajuan</span>
        </Link>

        <div className="flex items-center gap-2">
          {request.status === 'PERLU_REVISI' && isOwner && (
            <Link
              href={`/pengajuan/${request.requestNumber}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              <Edit className="w-4 h-4" />
              <span>Perbaiki Pengajuan</span>
            </Link>
          )}

          {request.status === 'DISETUJUI' && request.letterDocument && (
            <a
              href={`/api/requests/${request.requestNumber}/pdf`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Dokumen PDF Resmi</span>
            </a>
          )}
        </div>
      </div>

      {/* Main Info Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-sm font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
              {request.requestNumber}
            </span>
            <StatusBadge status={request.status} size="lg" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {request.letterType?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Diajukan oleh <span className="font-bold text-slate-700">{request.employee?.name}</span> (NIP. {request.employee?.nip}) pada {format(new Date(request.createdAt), 'EEEE, d MMMM yyyy, HH:mm', { locale: localeId })} WIB
          </p>
        </div>

        {request.letterDocument && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-right">
            <span className="text-[10px] font-bold text-emerald-800 uppercase block">Nomor Surat Resmi</span>
            <span className="font-mono text-sm font-extrabold text-emerald-950">
              {request.letterDocument.documentNumber}
            </span>
            <div className="text-[11px] text-emerald-700 mt-0.5">
              Terbit: {format(new Date(request.letterDocument.issueDate), 'd MMM yyyy', { locale: localeId })}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Details & Attachments (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Detail Permohonan Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Rincian Permohonan Izin
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Periode Izin</span>
                <span className="font-bold text-slate-900 text-sm">
                  {format(new Date(request.startDate), 'd MMMM yyyy', { locale: localeId })} s.d.{' '}
                  {format(new Date(request.endDate), 'd MMMM yyyy', { locale: localeId })}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  ({request.durationDays} hari kerja)
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5">Unit Kerja / Ruangan</span>
                <span className="font-bold text-slate-900 text-sm">
                  {request.employee?.department?.name || 'Badan Pendapatan Daerah'}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {request.employee?.room?.name || '-'}
                </span>
              </div>

              {request.destination && (
                <div>
                  <span className="text-slate-400 block mb-0.5">Lokasi / Alamat Tujuan</span>
                  <span className="font-semibold text-slate-800">{request.destination}</span>
                </div>
              )}

              {request.activityName && (
                <div>
                  <span className="text-slate-400 block mb-0.5">Nama Kegiatan / Agenda</span>
                  <span className="font-semibold text-slate-800">{request.activityName}</span>
                </div>
              )}
            </div>

            <div>
              <span className="text-slate-400 block text-xs mb-1">Alasan / Keperluan Izin</span>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 leading-relaxed">
                {request.reason}
              </div>
            </div>

            {/* Attachment preview / link */}
            <div>
              <span className="text-slate-400 block text-xs mb-1">Dokumen Pendukung / Lampiran</span>
              {request.attachmentUrl ? (
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Paperclip className="w-4 h-4 text-bapenda-navy-700" />
                    <span className="font-semibold">{request.attachmentName || 'Berkas Lampiran'}</span>
                  </div>
                  <a
                    href={request.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-bapenda-navy-700 hover:text-bapenda-navy-900"
                  >
                    <span>Lihat Berkas</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <div className="text-xs text-slate-400 italic">
                  Tidak ada dokumen pendukung terlampir.
                </div>
              )}
            </div>
          </div>

          {/* Official Verification Box if Approved */}
          {request.status === 'DISETUJUI' && request.letterDocument?.documentVerification && (
            <div className="bg-gradient-to-br from-emerald-50 via-white to-slate-50 rounded-2xl border border-emerald-300 p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-white rounded-xl border border-emerald-200 shadow-sm shrink-0">
                  {/* QR Code image */}
                  <img
                    src={request.letterDocument.documentVerification.qrCodeDataUrl}
                    alt="QR Verifikasi"
                    className="w-24 h-24 rounded"
                  />
                </div>
                <div className="space-y-1 text-xs">
                  <div className="inline-flex items-center gap-1 text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Dokumen Sah Terverifikasi BSrE
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    Verifikasi Keaslian Surat Dinas
                  </h4>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    Dokumen ini telah ditandatangani secara elektronik menggunakan sertifikat digital tersertifikasi dan terdaftar dalam basis data resmi BAPENDA Provinsi Lampung.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/verifikasi/${request.letterDocument.documentVerification.verificationCode}`}
                      className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
                    >
                      Buka Halaman Verifikasi Publik <ExternalLink className="w-3 h-3" />
                    </Link>
                    <span className="text-[10px] text-slate-400 font-mono">
                      SHA256: {request.letterDocument.documentHash.substring(0, 20)}...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Approval Action Panel (Only displayed when current logged in user has authority for the step) */}
          {showApprovalPanel && (
            <div className="bg-white rounded-2xl border-2 border-bapenda-navy-800 p-6 shadow-md space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-extrabold text-bapenda-navy-950 text-base flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-600" />
                    Panel Persetujuan Pejabat Berwenang
                  </h3>
                  <p className="text-xs text-slate-500">
                    {canApproveRuangan && 'Tindakan: Pemeriksaan Tingkat Pertama (Kepala Ruangan/Seksi)'}
                    {canApproveBidang && 'Tindakan: Telaah Tingkat Kedua (Kepala Bidang)'}
                    {canApproveKaban && 'Tindakan: Persetujuan Akhir & Pengesahan TTE (Kepala Badan)'}
                  </p>
                </div>
              </div>

              {actionError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan / Pertimbangan Pejabat (Wajib diisi jika Tolak / Revisi):
                </label>
                <textarea
                  rows={3}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="Masukkan catatan rekomendasi, pertimbangan, atau alasan keputusan..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {/* Approve Button */}
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleProcessApproval('APPROVE')}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow transition flex items-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {canApproveKaban
                      ? 'Sahkan & Terbitkan Surat (TTE)'
                      : 'Setujui & Teruskan'}
                  </span>
                </button>

                {/* Revision Button */}
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleProcessApproval('REVISION')}
                  className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl text-xs sm:text-sm shadow transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>Minta Revisi Dokumen</span>
                </button>

                {/* Reject Button */}
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleProcessApproval('REJECT')}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs sm:text-sm shadow transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Tolak Pengajuan</span>
                </button>
              </div>
            </div>
          )}

          {/* Administrator Control & SIASN Integration Panel */}
          {isAdminMonitoring && (
            <div>
              {request.status === 'DISETUJUI' ? (
                <div className="bg-gradient-to-br from-cyan-50/90 via-white to-blue-50/70 border-2 border-cyan-300 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cyan-100">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 text-[11px] font-extrabold mb-1">
                        <Building2 className="w-3.5 h-3.5 text-cyan-700" />
                        <span>SIAP DIINPUT KE SISTEM BKN</span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 text-base">
                        Surat Telah Sah — Siap Input ke SIASN / SSCASN
                      </h4>
                      <p className="text-xs text-slate-600">
                        Pengajuan ini telah menyelesaikan seluruh tahapan persetujuan dan disahkan oleh Kepala Badan. Anda dapat menginputkannya ke portal BKN.
                      </p>
                    </div>

                    <Link
                      href="/admin/siasn"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-800 hover:bg-cyan-900 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition shrink-0"
                    >
                      <Building2 className="w-4 h-4" />
                      <span>Input ke SIASN / SSCASN</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-white rounded-xl border border-cyan-100 shadow-2xs">
                      <span className="text-slate-400 text-[11px] block">Nomor SK / Surat Dinas:</span>
                      <span className="font-mono font-bold text-slate-900 text-xs">
                        {request.letterDocument?.documentNumber || '-'}
                      </span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-cyan-100 shadow-2xs">
                      <span className="text-slate-400 text-[11px] block">Status Input SIASN:</span>
                      <span className={`font-bold text-xs ${request.siasnSynced ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {request.siasnSynced ? '✓ Sudah Terinput ke BKN' : '⏳ Belum Diinput ke BKN'}
                      </span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-cyan-100 shadow-2xs">
                      <span className="text-slate-400 text-[11px] block">No. Usulan / Tiket BKN:</span>
                      <span className="font-mono text-slate-700 text-xs font-semibold">
                        {request.siasnRefNumber || '-'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-bapenda-navy-900 text-amber-400 flex items-center justify-center font-bold">
                        <Shield className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm">Mode Kontrol & Pengawasan Administrator</h4>
                        <p className="text-[11px] text-slate-500">Pemantauan tertib hierarki perizinan BAPENDA Lampung</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
                      Hanya Memantau
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Sesuai regulasi kepegawaian, <strong>Administrator tidak memiliki kewenangan menyetujui izin</strong>. Seluruh persetujuan dilakukan berjenjang oleh Pejabat Struktural (<strong>Kepala Ruangan</strong>, <strong>Kepala Bidang</strong>, dan <strong>Kepala Badan</strong>). Setelah disahkan Kepala Badan, Administrator dapat menginputkannya ke sistem SSCASN / SIASN BKN.
                  </p>

                  {/* 4-Step Hierarchy Mini Progress */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <div className={`p-2.5 rounded-xl border text-xs transition ${
                      hasStep1Bypassed
                        ? 'bg-sky-50 border-sky-200 text-sky-900'
                        : request.currentStep === 1
                        ? 'bg-amber-50 border-amber-300 text-amber-950 font-bold ring-1 ring-amber-300'
                        : request.currentStep > 1
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}>
                      <span className="text-[10px] block opacity-70">Tahap 1</span>
                      <span className="text-xs font-semibold">Ka. Ruangan</span>
                      <span className="text-[9px] block mt-0.5">
                        {hasStep1Bypassed
                          ? 'Dilewati (Langsung ke Atasan)'
                          : request.currentStep > 1
                          ? '✓ Selesai'
                          : request.currentStep === 1
                          ? 'Sedang Diperiksa'
                          : 'Menunggu'}
                      </span>
                    </div>

                    <div className={`p-2.5 rounded-xl border text-xs transition ${
                      hasStep2Bypassed
                        ? 'bg-sky-50 border-sky-200 text-sky-900'
                        : request.currentStep === 2
                        ? 'bg-orange-50 border-orange-300 text-orange-950 font-bold ring-1 ring-orange-300'
                        : request.currentStep > 2
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}>
                      <span className="text-[10px] block opacity-70">Tahap 2</span>
                      <span className="text-xs font-semibold">Ka. Bidang</span>
                      <span className="text-[9px] block mt-0.5">
                        {hasStep2Bypassed
                          ? 'Dilewati (Langsung ke Atasan)'
                          : request.currentStep > 2
                          ? '✓ Selesai'
                          : request.currentStep === 2
                          ? 'Sedang Ditelaah'
                          : 'Menunggu'}
                      </span>
                    </div>

                    <div className={`p-2.5 rounded-xl border text-xs transition ${
                      request.currentStep === 3
                        ? 'bg-sky-50 border-sky-300 text-sky-950 font-bold ring-1 ring-sky-300'
                        : request.currentStep > 3
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}>
                      <span className="text-[10px] block opacity-70">Tahap 3</span>
                      <span className="text-xs font-semibold">Ka. Badan (TTE)</span>
                      <span className="text-[9px] block mt-0.5">
                        {request.currentStep > 3 ? '✓ Sah & Terbit' : request.currentStep === 3 ? 'Sedang Pengesahan' : 'Menunggu'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl border border-dashed border-cyan-300 bg-cyan-50/40 text-cyan-900 text-xs">
                      <span className="text-[10px] block text-cyan-700 font-bold">Tahap 4 (Admin)</span>
                      <span className="text-xs font-bold">Input SIASN BKN</span>
                      <span className="text-[9px] block mt-0.5 text-cyan-600">
                        {request.status === 'DISETUJUI' ? 'Siap Diinput' : 'Terkunci (Menunggu Kaban)'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="flex items-center gap-1.5 font-semibold text-amber-800">
                      <Clock className="w-3.5 h-3.5" />
                      Status Saat Ini: {request.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-slate-400 text-[10px]">
                      Menu input SIASN akan aktif setelah disahkan Kepala Badan.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Interactive Approval Workflow Timeline (1 col) */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              Jejak Persetujuan Berjenjang
            </h3>

            <ApprovalTimeline
              status={request.status}
              currentStep={request.currentStep}
              approvals={request.approvals || []}
              rejectionReason={request.rejectionReason}
              revisionNotes={request.revisionNotes}
              issuedDocument={request.letterDocument}
              applicantRole={applicantRole}
              applicantPosition={request.employee?.position}
              hasRoom={!!request.employee?.roomId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

