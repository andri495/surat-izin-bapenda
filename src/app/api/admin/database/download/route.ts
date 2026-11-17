import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, ['ADMIN', 'KEPALA_BADAN']);
  if (errorResponse) return errorResponse;

  try {
    const filename = `siperizin_bapenda_dump_${new Date().toISOString().slice(0, 10)}.sql`;

    // Generate fresh dump
    const { stdout } = await execPromise(
      `/opt/homebrew/bin/pg_dump -h localhost -p 5432 -U muhammadandriansyah -d siperizin_bapenda -F p`
    );

    return new NextResponse(stdout, {
      status: 200,
      headers: {
        'Content-Type': 'application/sql',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error('Error generating database download dump:', error);
    return NextResponse.json({ error: 'Gagal mengunduh cadangan database' }, { status: 500 });
  }
}

