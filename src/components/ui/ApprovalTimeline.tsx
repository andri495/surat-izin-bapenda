import React from 'react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { CheckCircle2, Clock, XCircle, AlertCircle, FileCheck, ShieldCheck } from 'lucide-react';

interface ApprovalItem {
  id?: string;
  stepOrder: number;
  roleCode: string;
  status: string;
  notes?: string | null;
  signedAt?: string | Date;
  signatureHash?: string | null;
  approver?: {
    name: string;
    nip: string;
    position: string;
  };
}

interface ApprovalTimelineProps {
  status: string;
  currentStep: number;
  approvals: ApprovalItem[];
  rejectionReason?: string | null;
  revisionNotes?: string | null;
  issuedDocument?: {
    documentNumber: string;
    issueDate: string | Date;
    documentHash: string;
  } | null;
}

export function ApprovalTimeline({
  status,
  currentStep,
  approvals,
  rejectionReason,
  revisionNotes,
  issuedDocument,
}: ApprovalTimelineProps) {
  const steps = [
    {
      order: 1,
      role: 'KEPALA_RUANGAN',
      title: 'Pemeriksaan Kepala Ruangan / Seksi',
      desc: 'Verifikasi kelengkapan berkas & beban operasional',
    },
    {
      order: 2,
      role: 'KEPALA_BIDANG',
      title: 'Telaah Kepala Bidang',
      desc: 'Penilaian substansi izin di tingkat bidang',
    },
    {
      order: 3,
      role: 'KEPALA_BADAN',
      title: 'Persetujuan Akhir & TTE Kepala Badan',
      desc: 'Pengesahan surat izin resmi dengan sertifikat elektronik BSrE',
    },
    {
      order: 4,
      role: 'ISSUANCE',
      title: 'Penerbitan Surat Resmi & QR Verifikasi',
      desc: 'Dokumen ber-QR Code sah terdaftar di portal',
    },
  ];

  return (
    <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
      {steps.map((step) => {
        const approvalRecord = approvals.find((a) => a.stepOrder === step.order);
        let stepState: 'completed' | 'active' | 'pending' | 'rejected' | 'revision' = 'pending';

        if (step.order === 4) {
          if (status === 'DISETUJUI' && issuedDocument) {
            stepState = 'completed';
          } else {
            stepState = 'pending';
          }
        } else if (approvalRecord) {
          if (approvalRecord.status === 'APPROVED') {
            stepState = 'completed';
          } else if (approvalRecord.status === 'REJECTED') {
            stepState = 'rejected';
          } else if (approvalRecord.status === 'REVISION_REQUESTED') {
            stepState = 'revision';
          }
        } else if (status === 'DITOLAK' && step.order === currentStep) {
          stepState = 'rejected';
        } else if (status === 'PERLU_REVISI' && step.order === currentStep) {
          stepState = 'revision';
        } else if (step.order === currentStep && status.startsWith('MENUNGGU_')) {
          stepState = 'active';
        }

        return (
          <div key={step.order} className="relative group">
            {/* Step Icon Indicator */}
            <div
              className={`absolute -left-6 sm:-left-8 top-1 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center ring-4 ring-white ${
                stepState === 'completed'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : stepState === 'active'
                  ? 'bg-bapenda-navy-900 text-white shadow-md animate-pulse'
                  : stepState === 'rejected'
                  ? 'bg-rose-600 text-white'
                  : stepState === 'revision'
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {stepState === 'completed' ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : stepState === 'active' ? (
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : stepState === 'rejected' ? (
                <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : stepState === 'revision' ? (
                <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <span className="text-xs font-semibold">{step.order}</span>
              )}
            </div>

            {/* Step Content Card */}
            <div
              className={`rounded-xl border p-4 transition-all ${
                stepState === 'completed'
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : stepState === 'active'
                  ? 'bg-white border-bapenda-navy-300 shadow-sm ring-1 ring-bapenda-navy-100'
                  : stepState === 'rejected'
                  ? 'bg-rose-50/50 border-rose-200'
                  : stepState === 'revision'
                  ? 'bg-sky-50/50 border-sky-200'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1.5">
                <h4 className="font-semibold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                  {step.title}
                  {stepState === 'completed' && (
                    <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-medium">
                      Selesai Disetujui
                    </span>
                  )}
                  {stepState === 'active' && (
                    <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">
                      Sedang Diproses
                    </span>
                  )}
                </h4>
                {approvalRecord?.signedAt && (
                  <span className="text-xs text-slate-500">
                    {format(new Date(approvalRecord.signedAt), 'd MMM yyyy, HH:mm', { locale: localeId })} WIB
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 mb-2">{step.desc}</p>

              {/* Approver Details if available */}
              {approvalRecord?.approver && (
                <div className="mt-2 text-xs bg-white/80 p-2.5 rounded-lg border border-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">{approvalRecord.approver.name}</span>
                    <span className="text-slate-500 font-mono">NIP: {approvalRecord.approver.nip}</span>
                  </div>
                  <div className="text-slate-600">{approvalRecord.approver.position}</div>
                  {approvalRecord.notes && (
                    <div className="text-slate-700 italic border-l-2 border-slate-300 pl-2 mt-1">
                      &quot;{approvalRecord.notes}&quot;
                    </div>
                  )}
                  {approvalRecord.signatureHash && (
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 pt-1 font-mono">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Digital Signature Hash: {approvalRecord.signatureHash.substring(0, 16)}...
                    </div>
                  )}
                </div>
              )}

              {/* Issuance final card */}
              {step.order === 4 && issuedDocument && (
                <div className="mt-2 text-xs bg-emerald-100/60 p-3 rounded-lg border border-emerald-300 space-y-1">
                  <div className="flex items-center justify-between font-semibold text-emerald-900">
                    <span className="flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-emerald-700" />
                      Nomor Surat: {issuedDocument.documentNumber}
                    </span>
                    <span className="text-xs text-emerald-700">
                      {format(new Date(issuedDocument.issueDate), 'd MMMM yyyy', { locale: localeId })}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-800 font-mono">
                    SHA256: {issuedDocument.documentHash.substring(0, 32)}...
                  </div>
                </div>
              )}

              {/* Rejection / Revision Note */}
              {stepState === 'rejected' && rejectionReason && (
                <div className="mt-2 text-xs bg-rose-100/80 text-rose-800 p-2.5 rounded-lg border border-rose-300">
                  <span className="font-semibold block mb-0.5">Alasan Penolakan:</span>
                  {rejectionReason}
                </div>
              )}
              {stepState === 'revision' && revisionNotes && (
                <div className="mt-2 text-xs bg-sky-100/80 text-sky-800 p-2.5 rounded-lg border border-sky-300">
                  <span className="font-semibold block mb-0.5">Catatan Perbaikan:</span>
                  {revisionNotes}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ApprovalTimeline;

