import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const HOME = { SISWA: "/siswa", WALI: "/wali", SATPAM: "/satpam" };

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  let session = null;
  const token = req.cookies.get("session")?.value;
  if (token) {
    try {
      const res = await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET));
      session = res.payload;
    } catch {}
  }
  if (!session) return NextResponse.redirect(new URL("/login", req.url));

  const area = ["siswa", "wali", "satpam"].find((a) => pathname === `/${a}` || pathname.startsWith(`/${a}/`));
  if (area && session.role.toLowerCase() !== area) {
    return NextResponse.redirect(new URL(HOME[session.role] ?? "/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/siswa/:path*", "/wali/:path*", "/satpam/:path*"] };
