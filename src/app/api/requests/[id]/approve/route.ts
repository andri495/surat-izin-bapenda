import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { processApproval } from '@/lib/workflow';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  // Hanya pejabat struktural berwenang yang dapat memberikan persetujuan
  // Administrator hanya bertugas mengontrol dan memantau, tidak boleh menyetujui izin
  const { user, errorResponse } = await requireAuth(req, [
    'KEPALA_RUANGAN',
    'KEPALA_BIDANG',
    'KEPALA_BADAN',
  ]);
  if (errorResponse) {
    return NextResponse.json(
      { error: 'Administrator hanya bertugas memantau alur. Persetujuan izin merupakan kewenangan resmi Kepala Ruangan, Kepala Bidang, dan Kepala Badan.' },
      { status: 403 }
    );
  }

  if (!user.employee) {
    return NextResponse.json({ error: 'Akun Anda tidak terhubung dengan profil pegawai pejabat' }, { status: 400 });
  }

  const idOrNumber = params.id;

  try {
    const request = await prisma.letterRequest.findFirst({
      where: {
        OR: [{ id: idOrNumber }, { requestNumber: idOrNumber }],
      },
    });

    if (!request) {
      return NextResponse.json({ error: 'Pengajuan surat tidak ditemukan' }, { status: 404 });
    }

    const body = await req.json();
    const { decision, notes } = body;

    if (!decision || !['APPROVE', 'REJECT', 'REVISION'].includes(decision)) {
      return NextResponse.json(
        { error: 'Keputusan tidak valid (harus APPROVE, REJECT, atau REVISION)' },
        { status: 400 }
      );
    }

    if ((decision === 'REJECT' || decision === 'REVISION') && (!notes || notes.trim() === '')) {
      return NextResponse.json(
        { error: 'Wajib memberikan alasan atau catatan untuk penolakan / permintaan revisi' },
        { status: 400 }
      );
    }

    const ipAddress =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      '127.0.0.1';

    const result = await processApproval({
      requestId: request.id,
      approverEmployeeId: user.employee.id,
      roleCode: user.role.code as any,
      decision,
      notes,
      ipAddress,
      req,
    });

    let message = 'Persetujuan berhasil diproses.';
    if (decision === 'APPROVE') {
      if (result.updatedRequest.status === 'DISETUJUI') {
        message = `Pengesahan akhir selesai! Surat resmi ${result.letterDoc?.documentNumber} telah diterbitkan.`;
      } else {
        message = 'Pengajuan telah disetujui dan diteruskan ke tahap persetujuan berikutnya.';
      }
    } else if (decision === 'REVISION') {
      message = 'Pengajuan telah dikembalikan kepada pemohon untuk revisi.';
    } else if (decision === 'REJECT') {
      message = 'Pengajuan telah ditolak.';
    }

    return NextResponse.json({
      success: true,
      message,
      data: result,
    });
  } catch (error: any) {
    console.error('Approval execution error:', error);
    return NextResponse.json({ error: error.message || 'Gagal memproses persetujuan' }, { status: 400 });
  }
}

