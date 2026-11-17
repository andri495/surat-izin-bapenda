'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  User,
  Calendar,
  Download,
  ArrowLeft,
  Building2,
  Lock,
  QrCode,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export default function DocumentVerificationPage({ params }: { params: { code: string } }) {
  const code = params.code;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function verify() {
      try {
        const res = await fetch(`/api/verify/${code}`);
        const json = await res.json();
        if (res.ok && json.verified) {
          setData(json.data);
        } else {
          setError(json.error || 'Dokumen tidak valid atau tidak terdaftar');
        }
      } catch (err: any) {
        setError(err.message || 'Gagal memverifikasi dokumen');
      } finally {
        setLoading(false);
      }
    }
    verify();
  }, [code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-bapenda-navy-900 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-700">
          Memverifikasi tanda tangan elektronik & keabsahan dokumen...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-rose-200 shadow-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-10 h-10" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mb-2">
            Dokumen Tidak Terverifikasi
          </h1>
          <p className="text-xs text-slate-600 mb-6 leading-relaxed">
            {error || 'Dokumen dengan kode tersebut tidak ditemukan dalam pangkalan data resmi BAPENDA Provinsi Lampung. Harap waspada terhadap indikasi pemalsuan dokumen.'}
          </p>
          <Link
            href="/verifikasi"
            className="px-5 py-2.5 bg-bapenda-navy-900 text-white rounded-xl text-xs font-semibold"
          >
            Periksa Dokumen Lain
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Verification Success Banner */}
        <div className="bg-emerald-600 text-white p-6 rounded-2xl shadow-xl flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
            <ShieldCheck className="w-9 h-9 text-white" />
          </div>
          <div>
            <div className="inline-block px-2 py-0.5 bg-emerald-700/80 rounded text-[10px] font-bold tracking-wider uppercase mb-1">
              BSrE BSSN TERVERIFIKASI
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
              Dokumen Resmi & Sah
            </h1>
            <p className="text-xs text-emerald-100">
              Terdaftar dalam sistem resmi Badan Pendapatan Daerah Provinsi Lampung
            </p>
          </div>
        </div>

        {/* Document Details Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
          {/* Header Instansi */}
          <div className="text-center pb-4 border-b border-slate-100">
            <div className="w-12 h-12 rounded-xl bg-bapenda-navy-900 text-amber-400 flex items-center justify-center font-serif font-bold text-lg mx-auto mb-2 shadow">
              SIP
            </div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              PEMERINTAH PROVINSI LAMPUNG
            </h2>
            <h3 className="text-base font-extrabold text-bapenda-navy-900">
              BADAN PENDAPATAN DAERAH
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Jl. Beringin No. 4, Komplek Perkantoran Pemprov Lampung, Teluk Betung, Bandar Lampung
            </p>
          </div>

          {/* Letter Identification */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Nomor Surat Resmi:</span>
              <span className="font-mono font-extrabold text-bapenda-navy-950 text-sm">
                {data.documentNumber}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Perihal / Jenis Izin:</span>
              <span className="font-bold text-slate-900">{data.letterType?.name}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Tanggal Pengesahan:</span>
              <span className="font-medium text-slate-800">
                {format(new Date(data.issueDate), 'd MMMM yyyy', { locale: localeId })}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">ID Registrasi:</span>
              <span className="font-mono text-slate-700">{data.requestNumber}</span>
            </div>
          </div>

          {/* Pegawai Info */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Identitas Pegawai Pemohon
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[11px]">Nama Lengkap</span>
                <span className="font-bold text-slate-900 text-sm">{data.employee?.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">NIP</span>
                <span className="font-mono font-semibold text-slate-800">{data.employee?.nip}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Pangkat / Golongan</span>
                <span className="font-medium text-slate-800">{data.employee?.rank}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Jabatan & Unit Kerja</span>
                <span className="font-medium text-slate-800">
                  {data.employee?.position} • {data.employee?.department}
                </span>
              </div>
            </div>
          </div>

          {/* Permit Info */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Keterangan Pelaksanaan Izin
            </h4>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <div>
                <span className="text-slate-500">Periode Izin:</span>
                <span className="font-bold text-slate-900 ml-2">
                  {format(new Date(data.permit?.startDate), 'd MMMM yyyy', { locale: localeId })} s.d.{' '}
                  {format(new Date(data.permit?.endDate), 'd MMMM yyyy', { locale: localeId })}{' '}
                  ({data.permit?.durationDays} hari kerja)
                </span>
              </div>
              <div>
                <span className="text-slate-500">Alasan:</span>
                <p className="mt-1 text-slate-800 italic bg-white p-2.5 rounded-lg border border-slate-200">
                  &quot;{data.permit?.reason}&quot;
                </p>
              </div>
              {data.permit?.destination && (
                <div>
                  <span className="text-slate-500">Lokasi / Tujuan:</span>
                  <span className="font-semibold text-slate-800 ml-2">{data.permit.destination}</span>
                </div>
              )}
            </div>
          </div>

          {/* Pejabat Penandatangan Akhir */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Pejabat Penandatangan Elektronik (TTE)
            </h4>
            <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-bapenda-navy-950 text-sm">
                    Dr. Ir. H. Slamet Riadi, M.M.
                  </div>
                  <div className="text-slate-600">
                    Kepala Badan Pendapatan Daerah Provinsi Lampung
                  </div>
                  <div className="font-mono text-slate-500 text-[11px] mt-0.5">
                    NIP. 197205141998031002
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-semibold text-[10px]">
                    Sertifikat Valid
                  </span>
                </div>
              </div>
              <div className="text-[10px] text-blue-900/80 pt-1 font-mono border-t border-blue-200/80">
                Penerbit: Balai Sertifikasi Elektronik (BSrE) - Badan Siber dan Sandi Negara (BSSN)
              </div>
            </div>
          </div>

          {/* Cryptographic Checksum */}
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
            <div className="flex items-center justify-between">
              <span>Keamanan Anti-Manipulasi:</span>
              <span className="font-semibold text-emerald-700">SHA-256 Integritas Cocok (100%)</span>
            </div>
            <div className="font-mono text-[10px] bg-slate-100 p-2 rounded-lg break-all text-slate-600">
              {data.documentHash}
            </div>
            <div className="text-[10px] text-slate-400 text-right pt-1">
              Total pemeriksaan via QR: {data.verifiedCount} kali
            </div>
          </div>

          {/* Download Official Document Button */}
          <div className="pt-2">
            <a
              href={`/api/requests/${data.requestNumber}/pdf`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Salinan Dokumen PDF Resmi</span>
            </a>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-slate-500">
          <Link href="/verifikasi" className="hover:underline text-bapenda-navy-800 font-semibold">
            ← Periksa Dokumen Lainnya
          </Link>
          <p className="mt-2 text-[11px] text-slate-400">
            Sistem Informasi Pengelolaan Perizinan Internal (SIPERIZIN) • BAPENDA Lampung
          </p>
        </div>
      </div>
    </div>
  );
}

