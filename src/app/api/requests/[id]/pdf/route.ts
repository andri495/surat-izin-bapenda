import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { generateLetterPDF } from '@/lib/pdf';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  // Public or authenticated download? Document can be viewed with auth or if verification token passed
  const { user } = await requireAuth(req);

  const idOrNumber = params.id;
  const url = new URL(req.url);
  const isAttachment = url.searchParams.get('download') === 'true';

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
          },
        },
        letterType: {
          include: {
            template: true,
          },
        },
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
    });

    if (!request) {
      return NextResponse.json({ error: 'Pengajuan surat tidak ditemukan' }, { status: 404 });
    }

    if (request.status !== 'DISETUJUI' || !request.letterDocument) {
      return NextResponse.json(
        { error: 'Dokumen surat resmi belum diterbitkan karena belum disetujui penuh oleh Kepala Badan.' },
        { status: 400 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verifyUrl =
      request.letterDocument.documentVerification?.verificationUrl ||
      `${appUrl}/verifikasi/${request.letterDocument.documentVerification?.verificationCode || request.id}`;

    const pdfBuffer = await generateLetterPDF({
      documentNumber: request.letterDocument.documentNumber,
      issueDate: request.letterDocument.issueDate,
      requestNumber: request.requestNumber,
      letterTypeName: request.letterType.name,
      employee: {
        name: request.employee.name,
        nip: request.employee.nip,
        rank: request.employee.rank,
        position: request.employee.position,
        departmentName: request.employee.department?.name,
        roomName: request.employee.room?.name,
      },
      startDate: request.startDate,
      endDate: request.endDate,
      durationDays: request.durationDays,
      reason: request.reason,
      destination: request.destination,
      activityName: request.activityName,
      approvals: request.approvals.map((a) => ({
        stepOrder: a.stepOrder,
        roleCode: a.roleCode,
        status: a.status,
        signedAt: a.signedAt,
        approverName: a.approver.name,
        approverNip: a.approver.nip,
        approverPosition: a.approver.position,
      })),
      verificationUrl: verifyUrl,
      documentHash: request.letterDocument.documentHash,
      template: {
        institutionName: request.letterType.template?.institutionName,
        agencyName: request.letterType.template?.agencyName,
        agencyAddress: request.letterType.template?.agencyAddress,
        agencyContact: request.letterType.template?.agencyContact,
        headerTitle: request.letterType.template?.headerTitle,
      },
    });

    // Update download stats
    await prisma.letterDocument.update({
      where: { id: request.letterDocument.id },
      data: {
        downloadCount: { increment: 1 },
        lastDownloadedAt: new Date(),
      },
    });

    // Log audit
    if (user) {
      await logAudit({
        userId: user.id,
        employeeId: user.employee?.id,
        action: 'DOWNLOAD_DOCUMENT',
        entity: 'LetterDocument',
        entityId: request.letterDocument.id,
        details: { documentNumber: request.letterDocument.documentNumber },
        req,
      });
    }

    const safeFilename = `Surat_Izin_${request.letterDocument.documentNumber.replace(/\//g, '_')}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${isAttachment ? 'attachment' : 'inline'}; filename="${safeFilename}"`,
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error: any) {
    console.error('Error generating PDF:', error);
    return NextResponse.json({ error: 'Gagal menghasilkan dokumen PDF: ' + error.message }, { status: 500 });
  }
}
