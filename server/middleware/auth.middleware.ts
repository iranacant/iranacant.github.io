import type { Request, Response, NextFunction } from 'express';
import { prisma } from './client.js';

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

const ADMIN_ROLES = new Set([
  'ADMIN',
  'Super Admin',
  'Admin',
  'Specialist',
  'Support',
  'Moderator',
  'Finance',
  'MANAGER',
]);

export function isAdminRole(role?: string | null): boolean {
  if (!role) return false;
  return ADMIN_ROLES.has(role);
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const email = (req.headers['x-user-email'] as string)?.trim().toLowerCase();
  if (!email) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  if (process.env.DATABASE_URL) {
    const user = await prisma.user.findFirst({
      where: { email, deletedAt: null },
      select: { id: true, email: true, legacyRole: true, isBanned: true },
    });
    if (!user || user.isBanned) {
      return res.status(401).json({ error: 'Invalid or banned user.' });
    }
    req.authUser = { id: user.id, email: user.email, role: user.legacyRole };
    return next();
  }

  req.authUser = { id: email, email, role: (req.headers['x-user-role'] as string) || 'USER' };
  return next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  await requireAuth(req, res, () => {
    if (!req.authUser || !isAdminRole(req.authUser.role)) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    next();
  });
}
