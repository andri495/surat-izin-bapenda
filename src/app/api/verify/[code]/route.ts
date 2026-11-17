import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { code: string } }) {
  const code = params.code;

  try {
    // Search verification by code, documentId, or requestNumber
    const verification = await prisma.documentVerification.findFirst({
      where: {
        OR: [
          { verificationCode: code },
          { document: { id: code } },
          { document: { documentNumber: code } },
          { document: { letterRequest: { requestNumber: code } } },
        ],
      },
      include: {
        document: {
          include: {
            letterRequest: {
              include: {
                employee: {
                  include: {
                    department: true,
                    room: true,
                  },
                },
                letterType: true,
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
              },
            },
          },
        },
      },
    });

    if (!verification || !verification.document) {
      return NextResponse.json(
        {
          verified: false,
          error: 'Dokumen tidak ditemukan dalam basis data resmi BAPENDA Provinsi Lampung.',
        },
        { status: 404 }
      );
    }

    const doc = verification.document;
    const letterRequest = doc.letterRequest;

    // Update verification stats
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      '127.0.0.1';

    await prisma.documentVerification.update({
      where: { id: verification.id },
      data: {
        verifiedCount: { increment: 1 },
        lastVerifiedAt: new Date(),
        lastVerifierIp: ip,
      },
    });

    return NextResponse.json({
      verified: true,
      message: 'DOKUMEN ASLI TERDAFTAR DI SISTEM SIPERIZIN BAPENDA PROVINSI LAMPUNG',
      data: {
        documentNumber: doc.documentNumber,
        issueDate: doc.issueDate,
        documentHash: doc.documentHash,
        status: doc.status,
        verifiedCount: verification.verifiedCount + 1,
        lastVerifiedAt: new Date(),
        requestNumber: letterRequest.requestNumber,
        letterType: {
          name: letterRequest.letterType.name,
          code: letterRequest.letterType.code,
        },
        employee: {
          name: letterRequest.employee.name,
          nip: letterRequest.employee.nip,
          rank: letterRequest.employee.rank,
          position: letterRequest.employee.position,
          department: letterRequest.employee.department?.name,
          room: letterRequest.employee.room?.name,
        },
        permit: {
          startDate: letterRequest.startDate,
          endDate: letterRequest.endDate,
          durationDays: letterRequest.durationDays,
          reason: letterRequest.reason,
          destination: letterRequest.destination,
          activityName: letterRequest.activityName,
        },
        approvals: letterRequest.approvals.map((a) => ({
          stepOrder: a.stepOrder,
          roleCode: a.roleCode,
          status: a.status,
          signedAt: a.signedAt,
          notes: a.notes,
          signatureHash: a.signatureHash,
          approver: {
            name: a.approver.name,
            nip: a.approver.nip,
            position: a.approver.position,
            certificateNumber: a.approver.digitalSignature?.certificateNumber,
            issuer: a.approver.digitalSignature?.issuer,
          },
        })),
      },
    });
  } catch (error: any) {
    console.error('Error verifying document:', error);
    return NextResponse.json({ verified: false, error: 'Gagal memverifikasi dokumen' }, { status: 500 });
  }
}

