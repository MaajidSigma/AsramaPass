import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { checkLate } from "@/lib/notify";

export const dynamic = "force-dynamic";

function scope(s) {
  return {
    tenantId: s.tid,
    OR: [{ toUserId: s.uid }, { toRole: s.role, toUserId: null }],
  };
}

export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ items: [], unread: 0 });
  await checkLate(s.tid);
  const where = scope(s);
  const items = await db.notification.findMany({ where, orderBy: { createdAt: "desc" }, take: 15 });
  const unread = await db.notification.count({ where: { ...where, read: false } });
  return NextResponse.json({ items, unread });
}

export async function POST() {
  const s = await getSession();
  if (!s) return NextResponse.json({ ok: false }, { status: 401 });
  await db.notification.updateMany({ where: { ...scope(s), read: false }, data: { read: true } });
  return NextResponse.json({ ok: true });
}
