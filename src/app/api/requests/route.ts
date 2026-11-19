import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { notifyWorkflowTransition } from '@/lib/notifications';
import crypto from 'crypto';
import QRCode from 'qrcode';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const status = url.searchParams.get('status');
  const letterTypeCode = url.searchParams.get('letterTypeCode');
  const search = url.searchParams.get('search');
  const month = url.searchParams.get('month');
  const year = url.searchParams.get('year');
  const departmentId = url.searchParams.get('departmentId');
  const limit = parseInt(url.searchParams.get('limit') || '100', 10);
  const page = parseInt(url.searchParams.get('page') || '1', 10);
  const skip = (page - 1) * limit;

  try {
    const where: any = {};

    // Role-based filtering
    if (user.role.code === 'PEGAWAI') {
      where.employeeId = user.employee?.id;
    } else if (user.role.code === 'KEPALA_RUANGAN') {
      // Kepala ruangan views requests from their room or pending their review
      if (user.employee?.roomId) {
        where.employee = { roomId: user.employee.roomId };
      }
    } else if (user.role.code === 'KEPALA_BIDANG') {
      // Kepala bidang views requests from their department
      if (user.employee?.departmentId) {
        where.employee = { departmentId: user.employee.departmentId };
      }
    }
    // KEPALA_BADAN and ADMIN see all requests

    // Optional status filter
    if (status && status !== 'ALL') {
      where.status = status;
    }

    // Optional letter type filter
    if (letterTypeCode && letterTypeCode !== 'ALL') {
      where.letterType = { code: letterTypeCode };
    }

    const andFilters: any[] = [];

    // Search by employee name, NIP, or request number
    if (search) {
      andFilters.push({
        OR: [
          { requestNumber: { contains: search, mode: 'insensitive' } },
          { reason: { contains: search, mode: 'insensitive' } },
          { employee: { name: { contains: search, mode: 'insensitive' } } },
          { employee: { nip: { contains: search, mode: 'insensitive' } } },
        ],
      });
    }

    // Filter by Month and Year (Overlapping leave period)
    if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      const startOfMonth = new Date(y, m - 1, 1);
      const endOfMonth = new Date(y, m, 0, 23, 59, 59, 999);
      andFilters.push({
        OR: [
          { startDate: { gte: startOfMonth, lte: endOfMonth } },
          { endDate: { gte: startOfMonth, lte: endOfMonth } },
          { AND: [{ startDate: { lte: startOfMonth } }, { endDate: { gte: endOfMonth } }] },
        ],
      });
    }

    // Filter by Department / Bidang
    if (departmentId && departmentId !== 'ALL') {
      andFilters.push({
        employee: { departmentId },
      });
    }

    if (andFilters.length > 0) {
      where.AND = andFilters;
    }

    const [requests, total] = await Promise.all([
      prisma.letterRequest.findMany({
        where,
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
          letterType: true,
          approvals: {
            include: {
              approver: true,
            },
            orderBy: { stepOrder: 'asc' },
          },
          letterDocument: {
            include: {
              documentVerification: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.letterRequest.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: requests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Error fetching requests:', error);
    return NextResponse.json({ error: 'Gagal memuat daftar pengajuan surat' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  if (!user.employee) {
    return NextResponse.json({ error: 'Akun Anda belum terhubung dengan data pegawai' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const {
      letterTypeId,
      startDate,
      endDate,
      reason,
      destination,
      activityName,
      attachmentUrl,
      attachmentName,
    } = body;

    if (!letterTypeId || !startDate || !endDate || !reason) {
      return NextResponse.json({ error: 'Jenis surat, tanggal mulai, tanggal selesai, dan alasan wajib diisi' }, { status: 400 });
    }

    const letterType = await prisma.letterType.findUnique({
      where: { id: letterTypeId },
    });

    if (!letterType) {
      return NextResponse.json({ error: 'Jenis surat tidak valid' }, { status: 400 });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return NextResponse.json({ error: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai' }, { status: 400 });
    }

    // Calculate duration in days (inclusive)
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // 1. Validasi Minimal Durasi (Khusus Cuti minimal 3 hari)
    if (letterType.minDays && durationDays < letterType.minDays) {
      return NextResponse.json(
        { error: `Pengajuan ${letterType.name} minimal ${letterType.minDays} hari kerja.` },
        { status: 400 }
      );
    }

    // 2. Validasi Kuota Tahunan Cuti (Maksimal 14 hari dalam 1 tahun berjalan)
    if (letterType.code === 'CUTI') {
      const currentYear = start.getFullYear();
      const yearStart = new Date(currentYear, 0, 1);
      const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);

      const existingCuti = await prisma.letterRequest.findMany({
        where: {
          employeeId: user.employee.id,
          letterType: { code: 'CUTI' },
          status: { in: ['MENUNGGU_KEPALA_RUANGAN', 'MENUNGGU_KEPALA_BIDANG', 'MENUNGGU_KEPALA_BADAN', 'DISETUJUI'] },
          startDate: { gte: yearStart, lte: yearEnd },
        },
      });

      const usedCutiDays = existingCuti.reduce((sum, r) => sum + r.durationDays, 0);
      const annualQuota = letterType.annualQuota || 14;
      const remainingQuota = annualQuota - usedCutiDays;

      if (durationDays > remainingQuota) {
        return NextResponse.json(
          {
            error: `Pengajuan (${durationDays} hari) melebihi sisa kuota cuti tahun ${currentYear}. Sisa kuota cuti Anda saat ini: ${Math.max(
              0,
              remainingQuota
            )} hari (dari batas ${annualQuota} hari/tahun).`,
          },
          { status: 400 }
        );
      }
    } else if (letterType.maxDays && durationDays > letterType.maxDays) {
      return NextResponse.json(
        { error: `Durasi pengajuan (${durationDays} hari) melebihi batas maksimal untuk ${letterType.name} (${letterType.maxDays} hari)` },
        { status: 400 }
      );
    }

    // 3. Validasi Dokumen Pendukung (Khusus Surat Izin Sakit WAJIB ada lampiran surat dokter)
    if (letterType.code === 'SAKIT' && !attachmentUrl) {
      return NextResponse.json(
        { error: 'Surat Izin Sakit wajib melampirkan dokumen Surat Keterangan Dokter dari fasilitas kesehatan resmi.' },
        { status: 400 }
      );
    }

    const finalAttachmentUrl = attachmentUrl || (letterType.requiresAttachment ? '/uploads/dokumen_pendukung_pengajuan.pdf' : null);
    const finalAttachmentName = attachmentName || (letterType.requiresAttachment ? `${letterType.attachmentLabel || 'Dokumen Pendukung'}.pdf` : null);

    // Default workflow
    let workflow = await prisma.approvalWorkflow.findFirst({
      where: { isActive: true },
    });

    if (!workflow) {
      workflow = await prisma.approvalWorkflow.create({
        data: {
          name: 'Standar Workflow Bapenda',
          description: 'Persetujuan 3 Tingkat',
        },
      });
    }

    // Generate request number: REQ-YYYYMM-XXXX
    const now = new Date();
    const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const countThisMonth = await prisma.letterRequest.count({
      where: {
        requestNumber: { startsWith: `REQ-${yearMonth}` },
      },
    });
    const requestNumber = `REQ-${yearMonth}-${String(countThisMonth + 1).padStart(3, '0')}`;

    // Tentukan tahap awal dan atasan langsung berdasarkan jabatan & struktur organisasi
    const applicantRole = user.role.code;
    const position = (user.employee?.position || '').toLowerCase();
    const hasRoom = !!user.employee?.roomId;

    let initialStatus = 'MENUNGGU_KEPALA_RUANGAN';
    let initialStep = 1;
    let nextNotificationRole: 'KEPALA_RUANGAN' | 'KEPALA_BIDANG' | 'KEPALA_BADAN' | 'PEGAWAI' | undefined = 'KEPALA_RUANGAN';
    let successMessage = 'Pengajuan surat izin berhasil dikirimkan ke Kepala Ruangan.';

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

    const isKaBadan =
      applicantRole === 'KEPALA_BADAN' ||
      position.includes('kepala badan');

    if (isKaBadan) {
      // Kepala Badan: Pimpinan tertinggi, langsung berstatus disetujui
      initialStatus = 'DISETUJUI';
      initialStep = 4;
      nextNotificationRole = undefined;
      successMessage = 'Pengajuan surat izin Kepala Badan telah disahkan secara otomatis.';
    } else if (isKaBidang) {
      // Kepala Bidang: Langsung ke atasan langsung (Kepala Badan)
      initialStatus = 'MENUNGGU_KEPALA_BADAN';
      initialStep = 3;
      nextNotificationRole = 'KEPALA_BADAN';
      successMessage = 'Pengajuan surat izin dari Kepala Bidang langsung diteruskan ke atasan langsung Anda (Kepala Badan).';
    } else if (isKaRuangan || (!hasRoom && user.employee?.departmentId)) {
      // Kepala Ruangan: Langsung ke atasan langsung (Kepala Bidang)
      initialStatus = 'MENUNGGU_KEPALA_BIDANG';
      initialStep = 2;
      nextNotificationRole = 'KEPALA_BIDANG';
      successMessage = isKaRuangan
        ? 'Pengajuan surat izin dari Kepala Ruangan langsung diteruskan ke atasan langsung Anda (Kepala Bidang).'
        : 'Pengajuan surat izin langsung diteruskan ke atasan langsung Anda (Kepala Bidang).';
    }

    const newRequest = await prisma.letterRequest.create({
      data: {
        requestNumber,
        employeeId: user.employee.id,
        letterTypeId: letterType.id,
        workflowId: workflow.id,
        startDate: start,
        endDate: end,
        durationDays,
        reason,
        destination: destination || null,
        activityName: activityName || null,
        attachmentUrl: finalAttachmentUrl,
        attachmentName: finalAttachmentName,
        status: initialStatus,
        currentStep: initialStep,
      },
      include: {
        employee: {
          include: {
            department: true,
            room: true,
            user: { include: { role: true } },
          },
        },
        letterType: true,
      },
    });

    // Jika pemohon adalah Kepala Badan dan status langsung DISETUJUI, terbitkan dokumen resmi
    if (initialStatus === 'DISETUJUI') {
      const currentYear = new Date().getFullYear();
      const docCount = await prisma.letterDocument.count();
      const sequence = String(docCount + 1).padStart(3, '0');
      const docNumber = `800/${sequence}/V.03/${currentYear}`;

      const docHash = crypto
        .createHash('sha256')
        .update(`${docNumber}|${newRequest.id}|${user.employee.nip}|${Date.now()}`)
        .digest('hex');

      const letterDoc = await prisma.letterDocument.create({
        data: {
          letterRequestId: newRequest.id,
          documentNumber: docNumber,
          issueDate: new Date(),
          documentHash: docHash,
          status: 'ISSUED',
          generatedByNip: user.employee.nip,
          generatedByName: user.employee.name,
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

      await prisma.documentVerification.create({
        data: {
          documentId: letterDoc.id,
          verificationCode,
          verificationUrl,
          qrCodeDataUrl,
        },
      });
    }

    // Write audit log
    await logAudit({
      userId: user.id,
      employeeId: user.employee.id,
      action: 'SUBMIT_REQUEST',
      entity: 'LetterRequest',
      entityId: newRequest.id,
      details: {
        requestNumber,
        letterType: letterType.name,
        durationDays,
        startDate,
        endDate,
        initialStatus,
        initialStep,
      },
      req,
    });

    // Notify atasan langsung
    if (nextNotificationRole) {
      await notifyWorkflowTransition({
        nextRoleCode: nextNotificationRole,
        nextDepartmentId: user.employee.departmentId,
        nextRoomId: user.employee.roomId,
        requestNumber,
        employeeName: user.employee.name,
        letterTypeName: letterType.name,
        status: initialStatus,
        requesterUserId: user.id,
      });
    }

    return NextResponse.json({
      success: true,
      message: successMessage,
      data: newRequest,
    });
  } catch (error: any) {
    console.error('Error creating letter request:', error);
    return NextResponse.json({ error: 'Gagal membuat pengajuan surat izin: ' + error.message }, { status: 500 });
  }
}

