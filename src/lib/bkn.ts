// BKN Leave Type Code Mapping (Standar Layanan Cuti SIASN BKN)
export const BKN_CODE_MAPPING: Record<string, { bknName: string; bknCode: string }> = {
  CUTI: { bknName: 'Cuti Tahunan', bknCode: 'CLT-01' },
  SAKIT: { bknName: 'Cuti Sakit', bknCode: 'CSK-02' },
  TIDAK_MASUK: { bknName: 'Cuti Alasan Penting', bknCode: 'CAP-03' },
  KELUAR_KANTOR: { bknName: 'Izin Keluar Kantor Sementara', bknCode: 'IKK-04' },
  PERJALANAN_DINAS: { bknName: 'Surat Tugas / Perjalanan Dinas', bknCode: 'SPD-05' },
  MENGIKUTI_KEGIATAN: { bknName: 'Izin Pengembangan Kompetensi / Bimtek', bknCode: 'IPK-06' },
  KEPERLUAN_PRIBADI: { bknName: 'Cuti Alasan Penting', bknCode: 'CAP-03' },
  KETERANGAN_LAIN: { bknName: 'Cuti Lainnya / Keterangan Dinas', bknCode: 'CLN-07' },
};

