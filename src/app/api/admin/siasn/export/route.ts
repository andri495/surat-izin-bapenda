import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { format } from 'date-fns';
import { BKN_CODE_MAPPING } from '@/lib/bkn';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN', 'KEPALA_BADAN']);
  if (errorResponse) return errorResponse;

  try {
    const requests = await prisma.letterRequest.findMany({
      where: { status: 'DISETUJUI' },
      include: {
        employee: {
          include: { department: true, room: true },
        },
        letterType: true,
        letterDocument: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    const headers = [
      'NO',
      'NIP_BARU_18_DIGIT',
      'NAMA_LENGKAP_PEGAWAI',
      'PANGKAT_GOLONGAN',
      'UNIT_KERJA',
      'JENIS_LAYANAN_BKN',
      'KODE_CUTI_BKN',
      'NOMOR_SK_BAPENDA',
      'TANGGAL_SK_TERBIT',
      'TANGGAL_MULAI_IZIN',
      'TANGGAL_SELESAI_IZIN',
      'JUMLAH_HARI_KERJA',
      'ALASAN_KEPERLUAN',
      'STATUS_INPUT_SIASN',
      'NOMOR_REFERENSI_USULAN_SIASN',
      'TANGGAL_INPUT_SIASN',
    ];

    const rows = requests.map((r, idx) => {
      const mapping = BKN_CODE_MAPPING[r.letterType.code] || {
        bknName: r.letterType.name,
        bknCode: 'BKN-GEN',
      };
      const docNum = r.letterDocument?.documentNumber || '-';
      const issueDate = r.letterDocument?.issueDate
        ? format(new Date(r.letterDocument.issueDate), 'dd/MM/yyyy')
        : '-';
      const startDate = format(new Date(r.startDate), 'dd/MM/yyyy');
      const endDate = format(new Date(r.endDate), 'dd/MM/yyyy');
      const syncedDate = r.siasnSyncedAt ? format(new Date(r.siasnSyncedAt), 'dd/MM/yyyy HH:mm') : '-';
      const cleanReason = (r.reason || '').replace(/"/g, '""');

      return [
        idx + 1,
        `'${r.employee.nip}`,
        `"${r.employee.name}"`,
        `"${r.employee.rank}"`,
        `"${r.employee.department?.name || 'BAPENDA'}"`,
        `"${mapping.bknName}"`,
        `"${mapping.bknCode}"`,
        `"${docNum}"`,
        `"${issueDate}"`,
        `"${startDate}"`,
        `"${endDate}"`,
        r.durationDays,
        `"${cleanReason}"`,
        r.siasnSynced ? 'SUDAH_DIINPUT' : 'BELUM_DIINPUT',
        `"${r.siasnRefNumber || '-'}"`,
        `"${syncedDate}"`,
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const filename = `Data_Izin_Pegawai_Format_SIASN_BKN_${new Date().toISOString().slice(0, 10)}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error('Error exporting SIASN data:', error);
    return NextResponse.json({ error: 'Gagal mengekspor data SIASN' }, { status: 500 });
  }
}
