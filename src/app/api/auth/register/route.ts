import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      nip,
      username,
      email,
      password,
      gender,
      rank,
      position,
      phone,
      departmentId,
      roomId,
    } = body;

    // 1. Validasi input wajib
    if (!name || !nip || !username || !email || !password) {
      return NextResponse.json(
        { error: 'Nama lengkap, NIP, username, email, dan kata sandi wajib diisi' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Kata sandi minimal 6 karakter' },
        { status: 400 }
      );
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    const cleanNip = nip.trim();

    // 2. Cek apakah username sudah terdaftar
    const existingUsername = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });
    if (existingUsername) {
      return NextResponse.json(
        { error: `Username "${cleanUsername}" sudah digunakan. Silakan pilih username lain.` },
        { status: 400 }
      );
    }

    // 3. Cek apakah email sudah terdaftar
    const existingEmail = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: `Email "${cleanEmail}" sudah terdaftar dalam sistem.` },
        { status: 400 }
      );
    }

    // 4. Cek apakah NIP sudah terdaftar
    const existingNip = await prisma.employee.findUnique({
      where: { nip: cleanNip },
    });
    if (existingNip) {
      return NextResponse.json(
        { error: `NIP "${cleanNip}" sudah terdaftar atas nama pegawai lain.` },
        { status: 400 }
      );
    }

    // 5. Dapatkan role default untuk pendaftar baru: PEGAWAI (Pemohon)
    let role = await prisma.role.findUnique({
      where: { code: 'PEGAWAI' },
    });

    if (!role) {
      role = await prisma.role.findFirst({
        where: { level: 1 },
      });
    }

    if (!role) {
      return NextResponse.json(
        { error: 'Role Pegawai tidak ditemukan dalam sistem' },
        { status: 500 }
      );
    }

    // 6. Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // 7. Simpan User dan Employee dalam transaksi database
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          username: cleanUsername,
          email: cleanEmail,
          passwordHash,
          roleId: role.id,
          isActive: true,
        },
      });

      const employee = await tx.employee.create({
        data: {
          nip: cleanNip,
          name: name.trim(),
          gender: gender || 'L',
          rank: rank || 'Penata Muda (III/a)',
          position: position || 'Pelaksana Administrasi Perpajakan',
          phone: phone || null,
          email: cleanEmail,
          departmentId: departmentId || null,
          roomId: roomId || null,
          userId: user.id,
        },
        include: {
          department: true,
          room: true,
        },
      });

      // Buat notifikasi sambutan
      await tx.notification.create({
        data: {
          userId: user.id,
          title: 'Selamat Datang di SIPERIZIN',
          message: `Akun pegawai Anda (${name.trim()} - NIP ${cleanNip}) telah aktif. Anda kini dapat mengajukan surat izin cuti, dinas, dan izin lainnya secara online.`,
          type: 'INFO',
          link: '/dashboard',
        },
      });

      return { ...user, employee, role };
    });

    // 8. Generate JWT Token
    const token = signToken({
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role.code,
      employeeId: newUser.employee?.id,
      name: newUser.employee?.name,
      nip: newUser.employee?.nip,
    });

    // 9. Log Audit Event
    await logAudit({
      userId: newUser.id,
      employeeId: newUser.employee?.id,
      action: 'REGISTER_EMPLOYEE',
      entity: 'User',
      entityId: newUser.id,
      details: {
        username: cleanUsername,
        name: newUser.employee?.name,
        nip: cleanNip,
        department: newUser.employee?.department?.name || '-',
      },
      req,
    });

    // 10. Siapkan response dan set cookie
    const response = NextResponse.json({
      success: true,
      message: 'Pendaftaran akun pegawai berhasil! Selamat datang di SIPERIZIN BAPENDA.',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role.code,
        roleName: newUser.role.name,
        roleLevel: newUser.role.level,
        employee: newUser.employee,
      },
    });

    response.cookies.set('siperizin_token', token, {
      httpOnly: true,
      secure: false, // Localhost development
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: error.message || 'Terjadi kesalahan server saat mendaftarkan akun' },
      { status: 500 }
    );
  }
}

