import { db } from "@/lib/db";
import { wibParts } from "@/lib/format";

export async function quotaInfo(user) {
  const tenant = await db.tenant.findUnique({ where: { id: user.tenantId } });
  const p = wibParts();
  const start = new Date(`${p.year}-${p.month}-01T00:00:00+07:00`);
  const used = await db.permit.count({
    where: { studentId: user.id, createdAt: { gte: start }, status: { not: "REJECTED" } },
  });
  const quota = tenant?.monthlyQuota ?? 2;
  return { used, quota, left: Math.max(0, quota - used), tenant };
}
