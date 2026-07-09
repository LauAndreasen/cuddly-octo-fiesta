import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, setSessionCookie } from "@/lib/auth";

// Demo-only convenience endpoint that simulates a member having already
// tapped their magic link, so reviewers can jump straight into any seeded
// persona without a real inbox. Not part of the production auth flow.
export async function POST(req: NextRequest) {
  const { memberId } = await req.json();
  const member = await db.member.findUnique({ where: { id: memberId } });
  if (!member) {
    return NextResponse.json({ error: "Unknown demo member" }, { status: 404 });
  }

  const token = await createSession(member.id);
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, destination: member.isStaged ? "/welcome" : "/home" });
}
