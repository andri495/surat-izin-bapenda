import prisma from './prisma';

export interface NotificationParams {
  userId: string;
  title: string;
  message: string;
  type?: 'INFO' | 'APPROVAL_REQUIRED' | 'APPROVED' | 'REJECTED' | 'REVISION';
  link?: string;
  notifyExternal?: boolean; // WA / Email simulated delivery
  phone?: string | null;
  email?: string | null;
}

export async function createNotification({
  userId,
  title,
  message,
  type = 'INFO',
  link,
  notifyExternal = true,
  phone,
  email,
}: NotificationParams) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        link,
      },
    });

    // Simulated external notification dispatch (WhatsApp & Email Gateway)
    if (notifyExternal) {
      console.log(`[EXTERNAL NOTIFICATION DISPATCH]
      Recipient UserID: ${userId}
      Recipient Phone: ${phone || 'N/A (SMS/WA)'}
      Recipient Email: ${email || 'N/A'}
      Title: ${title}
      Message: ${message}
      Link: ${link || '-'}
      Timestamp: ${new Date().toISOString()}`);
    }

    return notification;
  } catch (error) {
    console.error('Failed to create in-app notification:', error);
    return null;
  }
}

export async function notifyWorkflowTransition({
  nextRoleCode,
  nextDepartmentId,
  nextRoomId,
  requestNumber,
  employeeName,
  letterTypeName,
  status,
  reason,
  requesterUserId,
  requesterPhone,
  requesterEmail,
}: {
  nextRoleCode?: 'KEPALA_RUANGAN' | 'KEPALA_BIDANG' | 'KEPALA_BADAN' | 'PEGAWAI';
  nextDepartmentId?: string | null;
  nextRoomId?: string | null;
  requestNumber: string;
  employeeName: string;
  letterTypeName: string;
  status: string;
  reason?: string;
  requesterUserId?: string | null;
  requesterPhone?: string | null;
  requesterEmail?: string | null;
}) {
  try {
    if (status === 'DISETUJUI' && requesterUserId) {
      await createNotification({
        userId: requesterUserId,
        title: 'Surat Izin Resmi Telah Diterbitkan',
        message: `Pengajuan ${letterTypeName} (${requestNumber}) telah disetujui penuh oleh Kepala Badan. Dokumen resmi dapat diunduh.`,
        type: 'APPROVED',
        link: `/pengajuan/${requestNumber}`,
        phone: requesterPhone,
        email: requesterEmail,
      });
      return;
    }

    if (status === 'DITOLAK' && requesterUserId) {
      await createNotification({
        userId: requesterUserId,
        title: 'Pengajuan Surat Izin Ditolak',
        message: `Pengajuan ${letterTypeName} (${requestNumber}) ditolak. Alasan: ${reason || 'Tidak memenuhi kualifikasi.'}`,
        type: 'REVISION',
        link: `/pengajuan/${requestNumber}`,
        phone: requesterPhone,
        email: requesterEmail,
      });
      return;
    }

    if (status === 'PERLU_REVISI' && requesterUserId) {
      await createNotification({
        userId: requesterUserId,
        title: 'Permintaan Revisi Pengajuan',
        message: `Pengajuan ${letterTypeName} (${requestNumber}) dikembalikan untuk revisi. Catatan: ${reason || 'Lengkapi dokumen.'}`,
        type: 'REVISION',
        link: `/pengajuan/${requestNumber}/edit`,
        phone: requesterPhone,
        email: requesterEmail,
      });
      return;
    }

    // Target Approver notifications
    if (nextRoleCode === 'KEPALA_RUANGAN') {
      // Find Kepala Ruangan for the requester's room
      const room = nextRoomId ? await prisma.room.findUnique({ where: { id: nextRoomId } }) : null;
      let approverUser = null;

      if (room?.headNip) {
        approverUser = await prisma.user.findFirst({
          where: { employee: { nip: room.headNip } },
        });
      }

      if (!approverUser) {
        // Fallback: any active user with KEPALA_RUANGAN role
        approverUser = await prisma.user.findFirst({
          where: { role: { code: 'KEPALA_RUANGAN' } },
        });
      }

      if (approverUser) {
        await createNotification({
          userId: approverUser.id,
          title: 'Pengajuan Baru Masuk',
          message: `${employeeName} mengajukan ${letterTypeName} (${requestNumber}). Menunggu pemeriksaan Anda.`,
          type: 'APPROVAL_REQUIRED',
          link: '/persetujuan/ruangan',
        });
      }
    } else if (nextRoleCode === 'KEPALA_BIDANG') {
      // Find Kepala Bidang
      const dept = nextDepartmentId ? await prisma.department.findUnique({ where: { id: nextDepartmentId } }) : null;
      let approverUser = null;

      if (dept?.headNip) {
        approverUser = await prisma.user.findFirst({
          where: { employee: { nip: dept.headNip } },
        });
      }

      if (!approverUser) {
        approverUser = await prisma.user.findFirst({
          where: { role: { code: 'KEPALA_BIDANG' } },
        });
      }

      if (approverUser) {
        await createNotification({
          userId: approverUser.id,
          title: 'Telaah Pengajuan Izin Menunggu',
          message: `Pengajuan ${letterTypeName} (${requestNumber}) atas nama ${employeeName} telah disetujui Kepala Ruangan. Mohon telaah persetujuan.`,
          type: 'APPROVAL_REQUIRED',
          link: '/persetujuan/bidang',
        });
      }
    } else if (nextRoleCode === 'KEPALA_BADAN') {
      // Find Kepala Badan
      const kabanUser = await prisma.user.findFirst({
        where: { role: { code: 'KEPALA_BADAN' } },
      });

      if (kabanUser) {
        await createNotification({
          userId: kabanUser.id,
          title: 'Persetujuan Akhir & Pengesahan Surat',
          message: `Pengajuan ${letterTypeName} (${requestNumber}) oleh ${employeeName} telah disetujui Kepala Bidang. Menunggu pengesahan akhir & TTE Anda.`,
          type: 'APPROVAL_REQUIRED',
          link: '/persetujuan/kaban',
        });
      }
    }
  } catch (err) {
    console.error('Failed in notifyWorkflowTransition:', err);
  }
}

