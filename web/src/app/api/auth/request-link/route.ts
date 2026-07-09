import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email || typeof email !== "string") {
    return NextResponse.json({ error: "Enter your email address." }, { status: 400 });
  }

  const member = await db.member.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!member) {
    return NextResponse.json(
      { error: "We couldn't find an account for that email. Accounts are set up in advance by your community team." },
      { status: 404 }
    );
  }

  const token = await createSession(member.id);
  const origin = req.nextUrl.origin;
  const link = `${origin}/api/auth/verify?token=${token}`;

  // In production this link is delivered by email/SMS, never shown in-app.
  return NextResponse.json({ ok: true, link, name: member.name.split(" ")[0] });
}
