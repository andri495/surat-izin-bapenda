import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  let bgClass = 'bg-slate-100 text-slate-700 border-slate-200';
  let dotClass = 'bg-slate-400';
  let label = status;

  switch (status) {
    case 'MENUNGGU_KEPALA_RUANGAN':
      bgClass = 'bg-amber-50 text-amber-800 border-amber-300 ring-1 ring-amber-400/20';
      dotClass = 'bg-amber-500 animate-pulse';
      label = 'Menunggu Ka. Ruangan';
      break;
    case 'MENUNGGU_KEPALA_BIDANG':
      bgClass = 'bg-orange-50 text-orange-800 border-orange-300 ring-1 ring-orange-400/20';
      dotClass = 'bg-orange-500 animate-pulse';
      label = 'Menunggu Ka. Bidang';
      break;
    case 'MENUNGGU_KEPALA_BADAN':
      bgClass = 'bg-indigo-50 text-indigo-800 border-indigo-300 ring-1 ring-indigo-400/20';
      dotClass = 'bg-indigo-500 animate-pulse';
      label = 'Menunggu Ka. Badan';
      break;
    case 'DISETUJUI':
      bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/20';
      dotClass = 'bg-emerald-500';
      label = 'Disetujui & Diterbitkan';
      break;
    case 'PERLU_REVISI':
      bgClass = 'bg-sky-50 text-sky-800 border-sky-300 ring-1 ring-sky-400/20';
      dotClass = 'bg-sky-500';
      label = 'Perlu Revisi';
      break;
    case 'DITOLAK':
      bgClass = 'bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400/20';
      dotClass = 'bg-rose-500';
      label = 'Ditolak';
      break;
    case 'APPROVED':
      bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      dotClass = 'bg-emerald-500';
      label = 'Disetujui';
      break;
    case 'REJECTED':
      bgClass = 'bg-rose-50 text-rose-700 border-rose-200';
      dotClass = 'bg-rose-500';
      label = 'Ditolak';
      break;
    case 'REVISION_REQUESTED':
      bgClass = 'bg-sky-50 text-sky-700 border-sky-200';
      dotClass = 'bg-sky-500';
      label = 'Minta Revisi';
      break;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${sizeClasses[size]} ${bgClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}

export default StatusBadge;

