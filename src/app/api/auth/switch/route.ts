import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { signToken } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    const { username } = await req.json();

    if (!username) {
      return NextResponse.json({ error: 'Username target wajib ditentukan' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        role: true,
        employee: {
          include: {
            department: true,
            room: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Pengguna target tidak ditemukan' }, { status: 404 });
    }

    const token = signToken({
      userId: user.id,
      username: user.username,
      role: user.role.code,
      employeeId: user.employee?.id,
      name: user.employee?.name,
      nip: user.employee?.nip,
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'ROLE_SWITCH_DEMO',
      entity: 'User',
      entityId: user.id,
      details: { switchedTo: username, role: user.role.code },
      req,
    });

    const response = NextResponse.json({
      success: true,
      message: `Beralih ke akun ${user.employee?.name || user.username} (${user.role.name})`,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role.code,
        roleName: user.role.name,
        roleLevel: user.role.level,
        employee: user.employee,
      },
    });

    response.cookies.set('siperizin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('Error switching account:', error);
    return NextResponse.json({ error: 'Gagal beralih akun' }, { status: 500 });
  }
}
