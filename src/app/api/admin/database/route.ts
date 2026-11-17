import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN', 'KEPALA_BADAN']);
  if (errorResponse) return errorResponse;

  try {
    // 1. Database table counts
    const [
      userCount,
      employeeCount,
      deptCount,
      roomCount,
      typeCount,
      reqCount,
      approvalCount,
      docCount,
      auditCount,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.employee.count(),
      prisma.department.count(),
      prisma.room.count(),
      prisma.letterType.count(),
      prisma.letterRequest.count(),
      prisma.approval.count(),
      prisma.letterDocument.count(),
      prisma.auditLog.count(),
    ]);

    // 2. Database size from PostgreSQL
    let dbSize = '48 MB';
    try {
      const sizeResult: any = await prisma.$queryRaw`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size;
      `;
      if (sizeResult && sizeResult[0]?.size) {
        dbSize = sizeResult[0].size;
      }
    } catch (e) {
      console.error('Error getting db size:', e);
    }

    // 3. Read backup directory
    const backupDir = path.join(process.cwd(), 'backups');
    const backups: any[] = [];

    if (fs.existsSync(backupDir)) {
      const files = fs.readdirSync(backupDir);
      files.forEach((file) => {
        if (file.endsWith('.sql') || file.endsWith('.sql.gz')) {
          const filePath = path.join(backupDir, file);
          const stats = fs.statSync(filePath);
          backups.push({
            name: file,
            size: `${(stats.size / 1024).toFixed(1)} KB`,
            sizeBytes: stats.size,
            createdAt: stats.mtime,
          });
        }
      });
      // Sort newest first
      backups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return NextResponse.json({
      success: true,
      data: {
        databaseName: 'siperizin_bapenda',
        databaseEngine: 'PostgreSQL 16 (Homebrew LaunchAgent)',
        host: 'localhost:5432',
        status: 'CONNECTED',
        dbSize,
        retentionPolicy: '365 Hari (1 Tahun Penuh)',
        counts: {
          users: userCount,
          employees: employeeCount,
          departments: deptCount,
          rooms: roomCount,
          letterTypes: typeCount,
          letterRequests: reqCount,
          approvals: approvalCount,
          documents: docCount,
          auditLogs: auditCount,
        },
        backups,
      },
    });
  } catch (error: any) {
    console.error('Error fetching database status:', error);
    return NextResponse.json({ error: 'Gagal memuat status database' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { action } = await req.json();

    if (action === 'BACKUP') {
      const scriptPath = path.join(process.cwd(), 'scripts', 'backup-db.sh');
      const { stdout } = await execPromise(`bash "${scriptPath}"`);

      await logAudit({
        userId: user.id,
        employeeId: user.employee?.id,
        action: 'DATABASE_BACKUP',
        entity: 'Database',
        details: { triggeredBy: user.username, stdout },
        req,
      });

      return NextResponse.json({
        success: true,
        message: 'Cadangan database berhasil dibuat dengan kebijakan retensi 365 hari.',
        output: stdout,
      });
    }

    if (action === 'CLEAN_TRANSACTIONS') {
      // Clean only transactional data, preserving all master data
      const delApprovals = await prisma.approval.deleteMany({});
      const delVerifs = await prisma.documentVerification.deleteMany({});
      const delDocs = await prisma.letterDocument.deleteMany({});
      const delReqs = await prisma.letterRequest.deleteMany({});
      const delNotifs = await prisma.notification.deleteMany({});
      const delAudits = await prisma.auditLog.deleteMany({
        where: {
          entity: { in: ['LetterRequest', 'Approval', 'LetterDocument'] },
        },
      });

      await logAudit({
        userId: user.id,
        employeeId: user.employee?.id,
        action: 'CLEAN_DATABASE_TRANSACTIONS',
        entity: 'Database',
        details: {
          deletedApprovals: delApprovals.count,
          deletedDocuments: delDocs.count,
          deletedRequests: delReqs.count,
          deletedNotifications: delNotifs.count,
          deletedAuditLogs: delAudits.count,
          message: 'Data transaksi perizinan berhasil dibersihkan. Seluruh data master pegawai dan hak cuti kembali penuh.',
        },
        req,
      });

      return NextResponse.json({
        success: true,
        message: 'Data pengajuan izin berhasil dibersihkan! Seluruh kuota cuti pegawai telah kembali penuh 14 hari.',
        cleanedCounts: {
          approvals: delApprovals.count,
          documents: delDocs.count,
          requests: delReqs.count,
          notifications: delNotifs.count,
        },
      });
    }

    return NextResponse.json({ error: 'Aksi database tidak valid' }, { status: 400 });
  } catch (error: any) {
    console.error('Error processing database action:', error);
    return NextResponse.json({ error: error.message || 'Gagal memproses aksi database' }, { status: 500 });
  }
}
