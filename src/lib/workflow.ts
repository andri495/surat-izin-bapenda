import prisma from './prisma';
import crypto from 'crypto';
import QRCode from 'qrcode';
import { logAudit } from './audit';
import { notifyWorkflowTransition } from './notifications';
import { NextRequest } from 'next/server';

export interface ProcessApprovalInput {
  requestId: string;
  approverEmployeeId: string;
  roleCode: 'KEPALA_RUANGAN' | 'KEPALA_BIDANG' | 'KEPALA_BADAN' | 'ADMIN';
  decision: 'APPROVE' | 'REJECT' | 'REVISION';
  notes?: string;
  ipAddress?: string;
  req?: NextRequest;
}

export async function processApproval({
  requestId,
  approverEmployeeId,
  roleCode,
  decision,
  notes,
  ipAddress = '127.0.0.1',
  req,
}: ProcessApprovalInput) {
  // 1. Fetch current request state with relations
  const request = await prisma.letterRequest.findUnique({
    where: { id: requestId },
    include: {
      employee: {
        include: {
          user: true,
          department: true,
          room: true,
        },
      },
      letterType: true,
      approvals: true,
    },
  });

  if (!request) {
    throw new Error('Pengajuan surat tidak ditemukan');
  }

  // Check if terminal
  if (request.status === 'DISETUJUI' || request.status === 'DITOLAK') {
    throw new Error(`Pengajuan sudah berstatus final (${request.status}) dan tidak dapat diubah lagi.`);
  }

  const approver = await prisma.employee.findUnique({
    where: { id: approverEmployeeId },
    include: { user: true, digitalSignature: true },
  });

  if (!approver) {
    throw new Error('Data pejabat persetujuan tidak ditemukan');
  }

  // Administrator hanya bertugas memantau/mengontrol, tidak boleh menyetujui izin
  if (roleCode === 'ADMIN') {
    throw new Error('Administrator tidak memiliki kewenangan persetujuan izin. Persetujuan harus melalui alur berjenjang: Kepala Ruangan, Kepala Bidang, dan Kepala Badan.');
  }

  // Prevent self-approval if employee is approving their own request
  if (request.employeeId === approver.id) {
    throw new Error('Pemohon tidak dapat menyetujui pengajuannya sendiri.');
  }

  // Determine current expected step & validate authorization
  let stepOrder = 1;
  let nextStatus = '';
  let nextStep = request.currentStep;
  let auditAction = '';

  if (request.status === 'MENUNGGU_KEPALA_RUANGAN') {
    if (roleCode !== 'KEPALA_RUANGAN') {
      throw new Error('Tahap ini hanya dapat diperiksa oleh Kepala Ruangan.');
    }
    stepOrder = 1;

    if (decision === 'APPROVE') {
      nextStatus = 'MENUNGGU_KEPALA_BIDANG';
      nextStep = 2;
      auditAction = 'APPROVE_LEVEL_1';
    } else if (decision === 'REVISION') {
      nextStatus = 'PERLU_REVISI';
      auditAction = 'REQUEST_REVISION_LEVEL_1';
    } else {
      nextStatus = 'DITOLAK';
      auditAction = 'REJECT_LEVEL_1';
    }
  } else if (request.status === 'MENUNGGU_KEPALA_BIDANG') {
    if (roleCode !== 'KEPALA_BIDANG') {
      throw new Error('Tahap ini hanya dapat disetujui oleh Kepala Bidang.');
    }
    stepOrder = 2;

    if (decision === 'APPROVE') {
      nextStatus = 'MENUNGGU_KEPALA_BADAN';
      nextStep = 3;
      auditAction = 'APPROVE_LEVEL_2';
    } else if (decision === 'REVISION') {
      nextStatus = 'PERLU_REVISI';
      auditAction = 'REQUEST_REVISION_LEVEL_2';
    } else {
      nextStatus = 'DITOLAK';
      auditAction = 'REJECT_LEVEL_2';
    }
  } else if (request.status === 'MENUNGGU_KEPALA_BADAN') {
    if (roleCode !== 'KEPALA_BADAN') {
      throw new Error('Tahap persetujuan akhir hanya dapat disahkan oleh Kepala Badan.');
    }
    stepOrder = 3;

    if (decision === 'APPROVE') {
      nextStatus = 'DISETUJUI';
      nextStep = 4;
      auditAction = 'APPROVE_FINAL_AND_ISSUE';
    } else if (decision === 'REVISION') {
      nextStatus = 'PERLU_REVISI';
      auditAction = 'REQUEST_REVISION_FINAL';
    } else {
      nextStatus = 'DITOLAK';
      auditAction = 'REJECT_FINAL';
    }
  } else {
    throw new Error(`Status pengajuan saat ini (${request.status}) tidak siap untuk persetujuan.`);
  }

  // Signature Hash (cryptographic representation)
  const signatureRaw = `${request.id}|${approver.id}|${stepOrder}|${decision}|${Date.now()}`;
  const signatureHash = crypto.createHash('sha256').update(signatureRaw).digest('hex');

  // Perform database transaction
  const result = await prisma.$transaction(async (tx) => {
    // 1. Record or update approval decision
    const approval = await tx.approval.upsert({
      where: {
        letterRequestId_stepOrder: {
          letterRequestId: request.id,
          stepOrder,
        },
      },
      update: {
        approverId: approver.id,
        roleCode,
        status: decision === 'APPROVE' ? 'APPROVED' : decision === 'REVISION' ? 'REVISION_REQUESTED' : 'REJECTED',
        notes: notes || null,
        signatureHash,
        ipAddress,
        signedAt: new Date(),
      },
      create: {
        letterRequestId: request.id,
        approverId: approver.id,
        stepOrder,
        roleCode,
        status: decision === 'APPROVE' ? 'APPROVED' : decision === 'REVISION' ? 'REVISION_REQUESTED' : 'REJECTED',
        notes: notes || null,
        signatureHash,
        ipAddress,
        signedAt: new Date(),
      },
    });

    // 2. If final approval (DISETUJUI), issue official document and verification
    let letterDoc = null;
    let docVerification = null;

    if (nextStatus === 'DISETUJUI') {
      // Generate official sequence number
      const currentYear = new Date().getFullYear();
      const docCount = await tx.letterDocument.count();
      const sequence = String(docCount + 1).padStart(3, '0');
      const docNumber = `800/${sequence}/V.03/${currentYear}`;

      const docHash = crypto
        .createHash('sha256')
        .update(`${docNumber}|${request.id}|${approver.nip}|${Date.now()}`)
        .digest('hex');

      letterDoc = await tx.letterDocument.create({
        data: {
          letterRequestId: request.id,
          documentNumber: docNumber,
          issueDate: new Date(),
          documentHash: docHash,
          status: 'ISSUED',
          generatedByNip: approver.nip,
          generatedByName: approver.name,
        },
      });

      const verificationCode = crypto.randomBytes(16).toString('hex');
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const verificationUrl = `${appUrl}/verifikasi/${verificationCode}`;

      const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
        margin: 1,
        width: 200,
        color: { dark: '#0F2744', light: '#FFFFFF' },
      });

      docVerification = await tx.documentVerification.create({
        data: {
          documentId: letterDoc.id,
          verificationCode,
          verificationUrl,
          qrCodeDataUrl,
        },
      });
    }

    // 3. Update Request status
    const updatedRequest = await tx.letterRequest.update({
      where: { id: request.id },
      data: {
        status: nextStatus,
        currentStep: nextStep,
        rejectionReason: decision === 'REJECT' ? notes : null,
        revisionNotes: decision === 'REVISION' ? notes : null,
      },
      include: {
        letterType: true,
        letterDocument: {
          include: {
            documentVerification: true,
          },
        },
      },
    });

    return {
      updatedRequest,
      approval,
      letterDoc,
      docVerification,
    };
  });

  // 4. Log Audit
  await logAudit({
    userId: approver.userId,
    employeeId: approver.id,
    action: auditAction,
    entity: 'LetterRequest',
    entityId: request.id,
    details: {
      stepOrder,
      roleCode,
      decision,
      notes,
      signatureHash,
      newStatus: nextStatus,
      documentNumber: result.letterDoc?.documentNumber || null,
    },
    req,
  });

  // 5. Trigger notifications for next step
  let nextRoleCode: any = null;
  if (nextStatus === 'MENUNGGU_KEPALA_BIDANG') nextRoleCode = 'KEPALA_BIDANG';
  else if (nextStatus === 'MENUNGGU_KEPALA_BADAN') nextRoleCode = 'KEPALA_BADAN';

  await notifyWorkflowTransition({
    nextRoleCode,
    nextDepartmentId: request.employee.departmentId,
    nextRoomId: request.employee.roomId,
    requestNumber: request.requestNumber,
    employeeName: request.employee.name,
    letterTypeName: request.letterType.name,
    status: nextStatus,
    reason: notes,
    requesterUserId: request.employee.userId,
    requesterPhone: request.employee.phone,
    requesterEmail: request.employee.email,
  });

  return result;
}

