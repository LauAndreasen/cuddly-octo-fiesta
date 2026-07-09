import { NextRequest, NextResponse } from "next/server";
import { markAddedToCalendar } from "@/lib/actions/events";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await markAddedToCalendar(id);
  return NextResponse.json({ ok: true });
}
