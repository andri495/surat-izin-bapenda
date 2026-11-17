import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Username dan kata sandi wajib diisi' }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: username },
          { email: username },
          { employee: { nip: username } },
        ],
      },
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
      return NextResponse.json({ error: 'Username atau kata sandi tidak sesuai' }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Username atau kata sandi tidak sesuai' }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: 'Akun ini dinonaktifkan. Hubungi Administrator.' }, { status: 403 });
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
      action: 'LOGIN',
      entity: 'User',
      entityId: user.id,
      details: { username: user.username, role: user.role.code },
      req,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil',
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
      secure: false, // Allow HTTP localhost development
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server saat login' }, { status: 500 });
  }
}

