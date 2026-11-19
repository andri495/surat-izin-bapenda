import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import prisma from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'siperizin-bapenda-provinsi-lampung-secret-key-2026';

export interface TokenPayload {
  userId: string;
  username: string;
  role: string;
  employeeId?: string;
  name?: string;
  nip?: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser(req: NextRequest) {
  // Check cookie or authorization header
  let token = req.cookies.get('siperizin_token')?.value;

  if (!token) {
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        role: true,
        employee: {
          include: {
            department: true,
            room: true,
            digitalSignature: true,
          },
        },
      },
    });

    if (!user || !user.isActive) return null;
    return user;
  } catch (err) {
    console.error('Error fetching current user:', err);
    return null;
  }
}

export async function requireAuth(req: NextRequest, allowedRoles?: string[]) {
  const user = await getCurrentUser(req);
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json({ error: 'Unauthorized: Harap login terlebih dahulu' }, { status: 401 }),
    };
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role.code)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: 'Forbidden: Anda tidak memiliki wewenang untuk tindakan ini' },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}

 