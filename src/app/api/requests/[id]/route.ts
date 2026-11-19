import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { notifyWorkflowTransition } from '@/lib/notifications';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const idOrNumber = params.id;

  try {
    const request = await prisma.letterRequest.findFirst({
      where: {
        OR: [{ id: idOrNumber }, { requestNumber: idOrNumber }],
      },
      include: {
        employee: {
          include: {
            department: true,
            room: true,
            user: {
              include: {
                role: true,
              },
            },
          },
        },
        letterType: {
          include: {
            template: true,
          },
        },
        approvals: {
          include: {
            approver: {
              include: {
                digitalSignature: true,
              },
            },
          },
          orderBy: { stepOrder: 'asc' },
        },
        letterDocument: {
          include: {
            documentVerification: true,
          },
        },
      },
    });

    if (!request) {
      return NextResponse.json({ error: 'Pengajuan surat tidak ditemukan' }, { status: 404 });
    }

    // Role permission check: Pegawai can only see their own requests
    if (user.role.code === 'PEGAWAI' && request.employeeId !== user.employee?.id) {
      return NextResponse.json({ error: 'Anda tidak memiliki akses ke pengajuan ini' }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: request });
  } catch (error: any) {
    console.error('Error fetching request detail:', error);
    return NextResponse.json({ error: 'Gagal memuat detail pengajuan' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const idOrNumber = params.id;

  try {
    const existing = await prisma.letterRequest.findFirst({
      where: {
        OR: [{ id: idOrNumber }, { requestNumber: idOrNumber }],
      },
      include: {
        employee: true,
        letterType: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 });
    }

    // Only owner can resubmit revisions
    if (existing.employeeId !== user.employee?.id && user.role.code !== 'ADMIN') {
      return NextResponse.json({ error: 'Hanya pemohon yang dapat merevisi pengajuan ini' }, { status: 403 });
    }

    if (existing.status !== 'PERLU_REVISI') {
      return NextResponse.json({ error: 'Hanya pengajuan dengan status PERLU_REVISI yang dapat diperbaiki' }, { status: 400 });
    }

    const body = await req.json();
    const { startDate, endDate, reason, destination, activityName, attachmentUrl, attachmentName } = body;

    const start = startDate ? new Date(startDate) : existing.startDate;
    const end = endDate ? new Date(endDate) : existing.endDate;

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // Tentukan tahap atasan langsung pengembalian revisi sesuai jabatan
    const applicantRole = user.role.code;
    const position = (user.employee?.position || '').toLowerCase();
    const hasRoom = !!existing.employee?.roomId;

    let resubmitStatus = 'MENUNGGU_KEPALA_RUANGAN';
    let resubmitStep = 1;
    let nextNotifyRole: 'KEPALA_RUANGAN' | 'KEPALA_BIDANG' | 'KEPALA_BADAN' | 'PEGAWAI' = 'KEPALA_RUANGAN';
    let resubmitMessage = 'Perbaikan pengajuan berhasil dikirim kembali ke Kepala Ruangan';

    const isKaRuangan =
      applicantRole === 'KEPALA_RUANGAN' ||
      position.includes('kepala seksi') ||
      position.includes('kepala ruangan') ||
      position.includes('kasubbag') ||
      position.includes('kepala subbagian');

    const isKaBidang =
      applicantRole === 'KEPALA_BIDANG' ||
      position.includes('kepala bidang') ||
      position.includes('sekretaris badan');

    if (isKaBidang) {
      resubmitStatus = 'MENUNGGU_KEPALA_BADAN';
      resubmitStep = 3;
      nextNotifyRole = 'KEPALA_BADAN';
      resubmitMessage = 'Perbaikan pengajuan berhasil dikirim kembali ke Kepala Badan';
    } else if (isKaRuangan || (!hasRoom && existing.employee?.departmentId)) {
      resubmitStatus = 'MENUNGGU_KEPALA_BIDANG';
      resubmitStep = 2;
      nextNotifyRole = 'KEPALA_BIDANG';
      resubmitMessage = 'Perbaikan pengajuan berhasil dikirim kembali ke Kepala Bidang';
    }

    const updated = await prisma.letterRequest.update({
      where: { id: existing.id },
      data: {
        startDate: start,
        endDate: end,
        durationDays,
        reason: reason || existing.reason,
        destination: destination !== undefined ? destination : existing.destination,
        activityName: activityName !== undefined ? activityName : existing.activityName,
        attachmentUrl: attachmentUrl !== undefined ? attachmentUrl : existing.attachmentUrl,
        attachmentName: attachmentName !== undefined ? attachmentName : existing.attachmentName,
        status: resubmitStatus,
        currentStep: resubmitStep,
        revisionNotes: null,
      },
      include: {
        employee: true,
        letterType: true,
      },
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'RESUBMIT_REVISION',
      entity: 'LetterRequest',
      entityId: existing.id,
      details: { requestNumber: existing.requestNumber, changes: body, resubmitStatus, resubmitStep },
      req,
    });

    await notifyWorkflowTransition({
      nextRoleCode: nextNotifyRole,
      nextDepartmentId: existing.employee.departmentId,
      nextRoomId: existing.employee.roomId,
      requestNumber: existing.requestNumber,
      employeeName: existing.employee.name,
      letterTypeName: existing.letterType.name,
      status: resubmitStatus,
      requesterUserId: user.id,
    });

    return NextResponse.json({
      success: true,
      message: resubmitMessage,
      data: updated,
    });
  } catch (error: any) {
    console.error('Error updating letter request:', error);
    return NextResponse.json({ error: 'Gagal memperbarui pengajuan: ' + error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const idOrNumber = params.id;

  try {
    const existing = await prisma.letterRequest.findFirst({
      where: {
        OR: [{ id: idOrNumber }, { requestNumber: idOrNumber }],
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Pengajuan tidak ditemukan' }, { status: 404 });
    }

    if (existing.employeeId !== user.employee?.id && user.role.code !== 'ADMIN') {
      return NextResponse.json({ error: 'Tidak memiliki izin untuk membatalkan pengajuan ini' }, { status: 403 });
    }

    if (existing.status !== 'MENUNGGU_KEPALA_RUANGAN' && user.role.code !== 'ADMIN') {
      return NextResponse.json({ error: 'Pengajuan yang sedang diproses tidak dapat dibatalkan' }, { status: 400 });
    }

    await prisma.letterRequest.delete({
      where: { id: existing.id },
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'CANCEL_REQUEST',
      entity: 'LetterRequest',
      entityId: existing.id,
      details: { requestNumber: existing.requestNumber },
      req,
    });

    return NextResponse.json({ success: true, message: 'Pengajuan berhasil dibatalkan' });
  } catch (error: any) {
    console.error('Error deleting request:', error);
    return NextResponse.json({ error: 'Gagal membatalkan pengajuan' }, { status: 500 });
  }
}

