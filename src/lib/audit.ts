import prisma from './prisma';
import { NextRequest } from 'next/server';

export interface AuditLogParams {
  userId?: string | null;
  employeeId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Record<string, any> | string;
  req?: NextRequest;
}

export async function logAudit({
  userId,
  employeeId,
  action,
  entity,
  entityId,
  details,
  req,
}: AuditLogParams) {
  try {
    let ipAddress = '127.0.0.1';
    let userAgent = 'System/Local';

    if (req) {
      ipAddress =
        req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
        req.headers.get('x-real-ip') ||
        '127.0.0.1';
      userAgent = req.headers.get('user-agent') || 'Unknown';
    }

    const detailsStr = typeof details === 'object' ? JSON.stringify(details) : details;

    await prisma.auditLog.create({
      data: {
        userId: userId || undefined,
        employeeId: employeeId || undefined,
        action,
        entity,
        entityId: entityId || undefined,
        details: detailsStr,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}

