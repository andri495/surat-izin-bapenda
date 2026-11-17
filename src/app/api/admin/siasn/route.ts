import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { BKN_CODE_MAPPING } from '@/lib/bkn';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN', 'KEPALA_BADAN']);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const syncStatus = url.searchParams.get('syncStatus'); // ALL, UNSYNCED, SYNCED
  const search = url.searchParams.get('search');

  try {
    const where: any = {
      status: 'DISETUJUI', // Hanya yang sudah disetujui penuh oleh Kepala Badan
    };

    if (syncStatus === 'UNSYNCED') {
      where.siasnSynced = false;
    } else if (syncStatus === 'SYNCED') {
      where.siasnSynced = true;
    }

    if (search) {
      where.OR = [
        { requestNumber: { contains: search, mode: 'insensitive' } },
        { employee: { name: { contains: search, mode: 'insensitive' } } },
        { employee: { nip: { contains: search, mode: 'insensitive' } } },
        { letterDocument: { documentNumber: { contains: search, mode: 'insensitive' } } },
        { siasnRefNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const requests = await prisma.letterRequest.findMany({
      where,
      include: {
        employee: {
          include: {
            department: true,
            room: true,
          },
        },
        letterType: true,
        letterDocument: true,
        approvals: {
          where: { roleCode: 'KEPALA_BADAN' },
          include: { approver: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Add BKN mapping
    const enriched = requests.map((r) => {
      const mapping = BKN_CODE_MAPPING[r.letterType.code] || {
        bknName: r.letterType.name,
        bknCode: 'BKN-GEN',
      };
      return {
        ...r,
        bknMapping: mapping,
      };
    });

    const totalApproved = await prisma.letterRequest.count({ where: { status: 'DISETUJUI' } });
    const unsyncedCount = await prisma.letterRequest.count({ where: { status: 'DISETUJUI', siasnSynced: false } });
    const syncedCount = await prisma.letterRequest.count({ where: { status: 'DISETUJUI', siasnSynced: true } });

    return NextResponse.json({
      success: true,
      data: enriched,
      metrics: {
        totalApproved,
        unsyncedCount,
        syncedCount,
        complianceRate: totalApproved > 0 ? ((syncedCount / totalApproved) * 100).toFixed(1) : '100',
      },
    });
  } catch (error: any) {
    console.error('Error fetching SIASN requests:', error);
    return NextResponse.json({ error: 'Gagal memuat data persetujuan untuk SIASN' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { requestId, siasnRefNumber, siasnNotes, synced } = await req.json();

    if (!requestId) {
      return NextResponse.json({ error: 'ID permohonan wajib disertakan' }, { status: 400 });
    }

    const targetRequest = await prisma.letterRequest.findUnique({
      where: { id: requestId },
      include: { employee: true, letterDocument: true },
    });

    if (!targetRequest) {
      return NextResponse.json({ error: 'Permohonan tidak ditemukan' }, { status: 404 });
    }

    if (targetRequest.status !== 'DISETUJUI') {
      return NextResponse.json(
        { error: 'Hanya permohonan yang telah disetujui Kepala Badan yang dapat diinput ke SIASN' },
        { status: 400 }
      );
    }

    const isSynced = synced !== undefined ? Boolean(synced) : true;

    const updated = await prisma.letterRequest.update({
      where: { id: requestId },
      data: {
        siasnSynced: isSynced,
        siasnRefNumber: isSynced ? (siasnRefNumber?.trim() || `USUL-BKN-${new Date().getFullYear()}-${targetRequest.requestNumber.replace('REQ-', '')}`) : null,
        siasnSyncedAt: isSynced ? new Date() : null,
        siasnOperatorNip: isSynced ? (user.employee?.nip || user.username) : null,
        siasnNotes: isSynced ? (siasnNotes?.trim() || null) : null,
      },
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: isSynced ? 'SYNC_TO_SIASN' : 'UNSYNC_FROM_SIASN',
      entity: 'LetterRequest',
      entityId: targetRequest.id,
      details: {
        requestNumber: targetRequest.requestNumber,
        employeeName: targetRequest.employee.name,
        nip: targetRequest.employee.nip,
        documentNumber: targetRequest.letterDocument?.documentNumber,
        siasnRefNumber: updated.siasnRefNumber,
        status: isSynced ? 'TERINPUT_SIASN' : 'BATAL_INPUT',
      },
      req,
    });

    return NextResponse.json({
      success: true,
      message: isSynced
        ? `Surat izin atas nama ${targetRequest.employee.name} berhasil ditandai telah diinput ke SIASN BKN!`
        : `Status input SIASN untuk ${targetRequest.employee.name} berhasil dibatalkan.`,
      data: updated,
    });
  } catch (error: any) {
    console.error('Error updating SIASN sync:', error);
    return NextResponse.json({ error: 'Gagal memperbarui status input SIASN' }, { status: 500 });
  }
}
