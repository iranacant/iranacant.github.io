import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

export const prisma = new PrismaClient();

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 12);
}

export function verifyPasswordHash(plain: string, hash: string): boolean {
  if (!hash.startsWith('$2')) return plain === hash;
  return bcrypt.compareSync(plain, hash);
}

export function isPrismaEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
