import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAuth(req, ['ADMIN', 'KEPALA_BADAN']);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const action = url.searchParams.get('action');
  const entity = url.searchParams.get('entity');
  const search = url.searchParams.get('search');
  const limit = parseInt(url.searchParams.get('limit') || '100', 10);

  try {
    const where: any = {};

    if (action && action !== 'ALL') {
      where.action = action;
    }
    if (entity && entity !== 'ALL') {
      where.entity = entity;
    }

    if (search) {
      where.OR = [
        { action: { contains: search, mode: 'insensitive' } },
        { details: { contains: search, mode: 'insensitive' } },
        { user: { username: { contains: search, mode: 'insensitive' } } },
        { employee: { name: { contains: search, mode: 'insensitive' } } },
        { employee: { nip: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            username: true,
            email: true,
            role: { select: { code: true, name: true } },
          },
        },
        employee: {
          select: {
            nip: true,
            name: true,
            position: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    const total = await prisma.auditLog.count({ where });

    return NextResponse.json({
      success: true,
      data: logs,
      total,
    });
  } catch (error: any) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json({ error: 'Gagal memuat jejak audit log' }, { status: 500 });
  }
}

