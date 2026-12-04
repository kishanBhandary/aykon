import { Prisma } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export const AUDIT_RETENTION_HOURS = 48;

let lastPruneAt = 0;
const PRUNE_INTERVAL_MS = 15 * 60 * 1000;

export function getAuditCutoffDate(): Date {
  return new Date(Date.now() - AUDIT_RETENTION_HOURS * 60 * 60 * 1000);
}

/**
 * Deletes audit logs older than 48 hours.
 * Throttled by default so frequent writes don't run redundant DELETE queries.
 */
export async function pruneExpiredAuditLogs(force = false): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const now = Date.now();
  if (!force && now - lastPruneAt < PRUNE_INTERVAL_MS) return;
  lastPruneAt = now;

  try {
    await prisma.auditLog.deleteMany({
      where: {
        createdAt: { lt: getAuditCutoffDate() },
      },
    });
  } catch (err) {
    console.error("Failed to prune expired audit logs:", err);
  }
}

export async function logAudit(params: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  if (!isDatabaseConfigured()) return;

  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        metadata: (params.metadata as Prisma.InputJsonValue) ?? undefined,
        ipAddress: params.ipAddress ?? null,
      },
    });
    void pruneExpiredAuditLogs();
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
