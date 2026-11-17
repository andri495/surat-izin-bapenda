import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    const departments = await prisma.department.findMany({
      include: {
        rooms: {
          include: {
            _count: {
              select: { employees: true },
            },
          },
        },
        _count: {
          select: { employees: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: departments });
  } catch (error: any) {
    console.error('Error fetching departments:', error);
    return NextResponse.json({ error: 'Gagal memuat data bidang dan ruangan' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { type, code, name, description, departmentId, headNip } = body;

    if (type === 'ROOM') {
      if (!code || !name || !departmentId) {
        return NextResponse.json({ error: 'Kode, nama ruangan, dan bidang induk wajib diisi' }, { status: 400 });
      }

      const room = await prisma.room.create({
        data: {
          code,
          name,
          description,
          departmentId,
          headNip: headNip || null,
        },
      });

      await logAudit({
        userId: user.id,
        employeeId: user.employee?.id,
        action: 'CREATE_ROOM',
        entity: 'Room',
        entityId: room.id,
        details: { code, name },
        req,
      });

      return NextResponse.json({ success: true, message: 'Ruangan berhasil ditambahkan', data: room });
    } else {
      if (!code || !name) {
        return NextResponse.json({ error: 'Kode dan nama bidang wajib diisi' }, { status: 400 });
      }

      const dept = await prisma.department.create({
        data: {
          code,
          name,
          description,
          headNip: headNip || null,
        },
      });

      await logAudit({
        userId: user.id,
        employeeId: user.employee?.id,
        action: 'CREATE_DEPARTMENT',
        entity: 'Department',
        entityId: dept.id,
        details: { code, name },
        req,
      });

      return NextResponse.json({ success: true, message: 'Bidang berhasil ditambahkan', data: dept });
    }
  } catch (error: any) {
    console.error('Error creating department/room:', error);
    return NextResponse.json({ error: 'Gagal membuat bidang/ruangan: ' + error.message }, { status: 500 });
  }
}

