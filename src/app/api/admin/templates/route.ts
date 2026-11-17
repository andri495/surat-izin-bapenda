import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET() {
  try {
    const templates = await prisma.letterTemplate.findMany({
      include: {
        letterTypes: true,
      },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json({ success: true, data: templates });
  } catch (error: any) {
    console.error('Error fetching templates:', error);
    return NextResponse.json({ error: 'Gagal memuat template surat' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const {
      name,
      code,
      institutionName,
      agencyName,
      agencyAddress,
      agencyContact,
      headerTitle,
      numberingFormat,
      bodyTemplate,
      footerNote,
    } = body;

    if (!name || !code || !bodyTemplate) {
      return NextResponse.json({ error: 'Nama, kode, dan isi redaksi template wajib diisi' }, { status: 400 });
    }

    const template = await prisma.letterTemplate.create({
      data: {
        name,
        code,
        institutionName: institutionName || 'PEMERINTAH PROVINSI LAMPUNG',
        agencyName: agencyName || 'BADAN PENDAPATAN DAERAH',
        agencyAddress: agencyAddress || 'Jl. Beringin No. 4, Teluk Betung, Bandar Lampung',
        agencyContact: agencyContact || 'Telepon: (0721) 481234',
        headerTitle: headerTitle || 'SURAT IZIN',
        numberingFormat: numberingFormat || '800/{SEQ}/V.03/{YEAR}',
        bodyTemplate,
        footerNote: footerNote || null,
      },
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'CREATE_TEMPLATE',
      entity: 'LetterTemplate',
      entityId: template.id,
      details: { code, name },
      req,
    });

    return NextResponse.json({ success: true, message: 'Template surat dinas berhasil ditambahkan', data: template });
  } catch (error: any) {
    console.error('Error creating template:', error);
    return NextResponse.json({ error: 'Gagal membuat template: ' + error.message }, { status: 500 });
  }
}

