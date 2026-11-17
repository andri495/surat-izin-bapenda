import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN', 'KEPALA_BADAN', 'KEPALA_BIDANG', 'KEPALA_RUANGAN']);
  if (errorResponse) return errorResponse;

  try {
    const employees = await prisma.employee.findMany({
      include: {
        department: true,
        room: true,
        user: {
          include: {
            role: true,
          },
        },
        digitalSignature: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: employees });
  } catch (error: any) {
    console.error('Error fetching employees:', error);
    return NextResponse.json({ error: 'Gagal memuat data pegawai' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const {
      nip,
      name,
      gender,
      rank,
      position,
      phone,
      email,
      departmentId,
      roomId,
      username,
      password,
      roleCode,
    } = body;

    if (!nip || !name || !rank || !position) {
      return NextResponse.json({ error: 'NIP, nama, pangkat, dan jabatan wajib diisi' }, { status: 400 });
    }

    const existingEmp = await prisma.employee.findUnique({ where: { nip } });
    if (existingEmp) {
      return NextResponse.json({ error: 'Pegawai dengan NIP tersebut sudah terdaftar' }, { status: 400 });
    }

    let createdUser = null;
    if (username && password && roleCode) {
      const existingUser = await prisma.user.findFirst({
        where: { OR: [{ username }, { email }] },
      });
      if (existingUser) {
        return NextResponse.json({ error: 'Username atau email akun sudah digunakan' }, { status: 400 });
      }

      const role = await prisma.role.findUnique({ where: { code: roleCode } });
      if (!role) {
        return NextResponse.json({ error: 'Role tidak valid' }, { status: 400 });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      createdUser = await prisma.user.create({
        data: {
          username,
          email: email || `${username}@lampungprov.go.id`,
          passwordHash,
          roleId: role.id,
        },
      });
    }

    const employee = await prisma.employee.create({
      data: {
        nip,
        name,
        gender: gender || 'L',
        rank,
        position,
        phone,
        email,
        departmentId: departmentId || null,
        roomId: roomId || null,
        userId: createdUser?.id || null,
      },
      include: {
        department: true,
        room: true,
        user: { include: { role: true } },
      },
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'CREATE_EMPLOYEE',
      entity: 'Employee',
      entityId: employee.id,
      details: { nip, name, position },
      req,
    });

    return NextResponse.json({
      success: true,
      message: 'Pegawai baru berhasil ditambahkan',
      data: employee,
    });
  } catch (error: any) {
    console.error('Error creating employee:', error);
    return NextResponse.json({ error: 'Gagal menambahkan pegawai: ' + error.message }, { status: 500 });
  }
}

