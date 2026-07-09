import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/login?error=missing_token", req.url));
  }

  const session = await db.session.findUnique({ where: { token }, include: { member: true } });
  if (!session || session.expiresAt < new Date()) {
    return NextResponse.redirect(new URL("/login?error=expired", req.url));
  }

  await setSessionCookie(token);

  const destination = session.member.isStaged ? "/welcome" : "/home";
  return NextResponse.redirect(new URL(destination, req.url));
}
