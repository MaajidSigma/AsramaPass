import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export async function createSession(user, remember = false) {
  const token = await new SignJWT({ uid: user.id, role: user.role, tid: user.tenantId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(remember ? "7d" : "12h")
    .sign(secret());
  cookies().set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 7 : 60 * 60 * 12,
  });
}

export function destroySession() {
  cookies().delete("session");
}

export async function getSession() {
  const token = cookies().get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload;
  } catch {
    return null;
  }
}

// Dipakai di setiap halaman/aksi: pastikan login dan perannya benar.
export async function requireUser(role) {
  const s = await getSession();
  if (!s) redirect("/login");
  const user = await db.user.findUnique({ where: { id: s.uid } });
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect("/");
  return user;
}
