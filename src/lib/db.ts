// src/lib/db.ts
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';
import { getDatabaseUrl } from '@/lib/databaseUrl';

// Reuse one client while developing, so hot reloads don't open a new connection each time.
// Only import this file from server code (server components, route handlers, actions).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const adapter = new PrismaPg({ connectionString: getDatabaseUrl(process.env.DATABASE_URL), max: 1 });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;