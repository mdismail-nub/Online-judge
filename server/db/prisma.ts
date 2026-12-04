import { PrismaClient } from '@prisma/client';

export class DatabaseUnavailableError extends Error {
  public readonly code: string;

  constructor(message: string, code = 'DATABASE_UNAVAILABLE', cause?: unknown) {
    super(message, cause ? { cause } : undefined);
    this.name = 'DatabaseUnavailableError';
    this.code = code;
  }
}

export class ConflictError extends Error {
  public readonly field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = 'ConflictError';
    this.field = field;
  }
}

declare global {
  var __ccPrismaClient: PrismaClient | undefined;
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim().length > 0);
}

export function getPrisma(): PrismaClient {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Set DATABASE_URL and run Prisma migrations before performing database operations.',
      'DATABASE_NOT_CONFIGURED'
    );
  }

  if (!global.__ccPrismaClient) {
    global.__ccPrismaClient = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  }

  return global.__ccPrismaClient;
}

export function isPrismaConnectivityError(error: unknown): boolean {
  if (error instanceof DatabaseUnavailableError) return true;
  if (!error || typeof error !== 'object') return false;
  const err = error as { name?: string; code?: string; message?: string };
  if (
    err.name === 'PrismaClientInitializationError' ||
    err.name === 'PrismaClientRustPanicError'
  ) {
    return true;
  }
  if (
    typeof err.code === 'string' &&
    ['P1000', 'P1001', 'P1002', 'P1003', 'P1008', 'P1017', 'P2021', 'P2022'].includes(err.code)
  ) {
    return true;
  }
  return false;
}

export interface DatabaseHealthStatus {
  configured: boolean;
  connected: boolean;
  message: string;
  latencyMs?: number;
}

export async function checkDatabaseHealth(): Promise<DatabaseHealthStatus> {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      message: 'DATABASE_URL is not configured in environment.',
    };
  }

  const startedAt = Date.now();
  try {
    const prisma = getPrisma();
    await prisma.$queryRaw`SELECT 1`;
    return {
      configured: true,
      connected: true,
      message: 'PostgreSQL connection healthy.',
      latencyMs: Date.now() - startedAt,
    };
  } catch (error) {
    console.error('Database health check failed:', error);
    return {
      configured: true,
      connected: false,
      message: 'Unable to reach PostgreSQL database or schema is not migrated.',
    };
  }
}
