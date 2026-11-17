import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET() {
  try {
    const letterTypes = await prisma.letterType.findMany({
      include: {
        template: true,
        _count: {
          select: { letterRequests: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: letterTypes });
  } catch (error: any) {
    console.error('Error fetching letter types:', error);
    return NextResponse.json({ error: 'Gagal memuat jenis surat' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { code, name, description, maxDays, requiresAttachment, attachmentLabel } = body;

    if (!code || !name) {
      return NextResponse.json({ error: 'Kode dan nama jenis surat wajib diisi' }, { status: 400 });
    }

    const defaultTemplate = await prisma.letterTemplate.findFirst();

    const letterType = await prisma.letterType.create({
      data: {
        code,
        name,
        description,
        maxDays: maxDays ? parseInt(maxDays, 10) : 14,
        requiresAttachment: !!requiresAttachment,
        attachmentLabel: attachmentLabel || null,
        templateId: defaultTemplate?.id || null,
      },
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'CREATE_LETTER_TYPE',
      entity: 'LetterType',
      entityId: letterType.id,
      details: { code, name },
      req,
    });

    return NextResponse.json({
      success: true,
      message: 'Jenis surat izin berhasil ditambahkan',
      data: letterType,
    });
  } catch (error: any) {
    console.error('Error creating letter type:', error);
    return NextResponse.json({ error: 'Gagal menambahkan jenis surat: ' + error.message }, { status: 500 });
  }
}

