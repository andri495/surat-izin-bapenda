import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

type RouteContext = {
  params: { id: string };
};

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  );
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const nip = typeof body.nip === 'string' ? body.nip.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const rank = typeof body.rank === 'string' ? body.rank.trim() : '';
    const position = typeof body.position === 'string' ? body.position.trim() : '';
    const gender = body.gender === 'P' ? 'P' : body.gender === 'L' ? 'L' : null;
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const roleCode = typeof body.roleCode === 'string' ? body.roleCode : '';
    const departmentId = typeof body.departmentId === 'string' && body.departmentId ? body.departmentId : null;
    const roomId = typeof body.roomId === 'string' && body.roomId ? body.roomId : null;
    const phone = typeof body.phone === 'string' && body.phone.trim() ? body.phone.trim() : null;

    if (!nip || !name || !rank || !position || !gender) {
      return NextResponse.json(
        { error: 'NIP, nama, jenis kelamin, pangkat, dan jabatan wajib diisi dengan benar' },
        { status: 400 }
      );
    }

    if (password && password.length < 6) {
      return NextResponse.json({ error: 'Kata sandi minimal 6 karakter' }, { status: 400 });
    }

    const employee = await prisma.employee.findUnique({
      where: { id: params.id },
      include: { user: true },
    });
    if (!employee) {
      return NextResponse.json({ error: 'Data pegawai tidak ditemukan' }, { status: 404 });
    }

    if (employee.userId === user.id) {
      return NextResponse.json(
        { error: 'Akun admin yang sedang digunakan tidak dapat diubah dari menu ini' },
        { status: 400 }
      );
    }

    const duplicateNip = await prisma.employee.findFirst({
      where: { nip, id: { not: employee.id } },
      select: { id: true },
    });
    if (duplicateNip) {
      return NextResponse.json({ error: 'NIP tersebut sudah digunakan pegawai lain' }, { status: 409 });
    }

    if (roomId) {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        select: { departmentId: true },
      });
      if (!room || room.departmentId !== departmentId) {
        return NextResponse.json(
          { error: 'Ruangan harus berasal dari bidang yang dipilih' },
          { status: 400 }
        );
      }
    }

    const accountEmail =
      email || employee.user?.email || (username ? `${username}@lampungprov.go.id` : '');
    const role = roleCode ? await prisma.role.findUnique({ where: { code: roleCode } }) : null;
    if ((username || employee.user) && !role) {
      return NextResponse.json({ error: 'Role akun tidak valid' }, { status: 400 });
    }
    if (!employee.user && username && !password) {
      return NextResponse.json(
        { error: 'Kata sandi wajib diisi untuk membuat akun login baru' },
        { status: 400 }
      );
    }
    if (employee.user && !username) {
      return NextResponse.json({ error: 'Username akun tidak boleh kosong' }, { status: 400 });
    }

    const userDuplicate = employee.user && (username || accountEmail)
      ? await prisma.user.findFirst({
          where: {
            id: { not: employee.user.id },
            OR: [
              ...(username ? [{ username }] : []),
              ...(accountEmail ? [{ email: accountEmail }] : []),
            ],
          },
          select: { id: true },
        })
      : username && accountEmail
        ? await prisma.user.findFirst({
            where: { OR: [{ username }, { email: accountEmail }] },
            select: { id: true },
          })
        : null;
    if (userDuplicate) {
      return NextResponse.json({ error: 'Username atau email akun sudah digunakan' }, { status: 409 });
    }

    const updatedEmployee = await prisma.$transaction(async (tx) => {
      let linkedUserId = employee.userId;
      if (employee.nip !== nip) {
        await tx.department.updateMany({
          where: { headNip: employee.nip },
          data: { headNip: nip },
        });
        await tx.room.updateMany({
          where: { headNip: employee.nip },
          data: { headNip: nip },
        });
      }

      if (employee.user) {
        await tx.user.update({
          where: { id: employee.user.id },
          data: {
            username,
            email: accountEmail || employee.user.email,
            roleId: role!.id,
            ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
          },
        });
      } else if (username && password && role) {
        const newUser = await tx.user.create({
          data: {
            username,
            email: accountEmail,
            passwordHash: await bcrypt.hash(password, 10),
            roleId: role.id,
          },
        });
        linkedUserId = newUser.id;
      }

      return tx.employee.update({
        where: { id: employee.id },
        data: {
          nip,
          name,
          gender,
          rank,
          position,
          phone,
          email: email || null,
          departmentId,
          roomId,
          userId: linkedUserId,
        },
        include: {
          department: true,
          room: true,
          user: { include: { role: true } },
          digitalSignature: true,
        },
      });
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'UPDATE_EMPLOYEE',
      entity: 'Employee',
      entityId: updatedEmployee.id,
      details: { nip: updatedEmployee.nip, name: updatedEmployee.name },
      req,
    });

    return NextResponse.json({
      success: true,
      message: 'Data pegawai berhasil diperbarui',
      data: updatedEmployee,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json({ error: 'NIP, username, atau email sudah digunakan' }, { status: 409 });
    }
    console.error('Error updating employee:', error);
    return NextResponse.json({ error: 'Gagal memperbarui data pegawai' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const employee = await prisma.employee.findUnique({
      where: { id: params.id },
      include: {
        user: true,
        _count: {
          select: {
            letterRequests: true,
            approvals: true,
          },
        },
      },
    });
    if (!employee) {
      return NextResponse.json({ error: 'Data pegawai tidak ditemukan' }, { status: 404 });
    }

    if (employee.userId === user.id) {
      return NextResponse.json({ error: 'Akun admin yang sedang digunakan tidak dapat dihapus' }, { status: 400 });
    }

    if (employee._count.letterRequests || employee._count.approvals) {
      return NextResponse.json(
        {
          error: 'Data pegawai tidak dapat dihapus karena sudah memiliki riwayat pengajuan atau persetujuan. Ubah data pegawai agar riwayat tetap utuh.',
        },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.department.updateMany({
        where: { headNip: employee.nip },
        data: { headNip: null },
      });
      await tx.room.updateMany({
        where: { headNip: employee.nip },
        data: { headNip: null },
      });
      await tx.employee.delete({ where: { id: employee.id } });
      if (employee.userId) {
        await tx.user.delete({ where: { id: employee.userId } });
      }
    });

    await logAudit({
      userId: user.id,
      employeeId: user.employee?.id,
      action: 'DELETE_EMPLOYEE',
      entity: 'Employee',
      entityId: employee.id,
      details: { nip: employee.nip, name: employee.name },
      req,
    });

    return NextResponse.json({ success: true, message: 'Data pegawai berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    return NextResponse.json({ error: 'Gagal menghapus data pegawai' }, { status: 500 });
  }
}
