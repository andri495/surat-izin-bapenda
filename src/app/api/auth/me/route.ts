import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  let cutiQuota = { total: 14, used: 0, remaining: 14 };

  if (user.employee?.id) {
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1);
    const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);

    const existingCuti = await prisma.letterRequest.findMany({
      where: {
        employeeId: user.employee.id,
        letterType: { code: 'CUTI' },
        status: { in: ['MENUNGGU_KEPALA_RUANGAN', 'MENUNGGU_KEPALA_BIDANG', 'MENUNGGU_KEPALA_BADAN', 'DISETUJUI'] },
        startDate: { gte: yearStart, lte: yearEnd },
      },
    });

    const cutiType = await prisma.letterType.findUnique({ where: { code: 'CUTI' } });
    const annualQuota = cutiType?.annualQuota || 14;
    const usedDays = existingCuti.reduce((sum, r) => sum + r.durationDays, 0);

    cutiQuota = {
      total: annualQuota,
      used: usedDays,
      remaining: Math.max(0, annualQuota - usedDays),
    };
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role.code,
      roleName: user.role.name,
      roleLevel: user.role.level,
      employee: user.employee,
      cutiQuota,
    },
  });
}

