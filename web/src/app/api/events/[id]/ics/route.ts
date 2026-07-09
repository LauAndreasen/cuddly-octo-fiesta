import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { buildICS } from "@/lib/calendar";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await db.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ics = buildICS(event, req.nextUrl.origin);
  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.title.replace(/[^a-z0-9]+/gi, "-")}.ics"`,
    },
  });
}
