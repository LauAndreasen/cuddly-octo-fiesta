"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { EventFormat } from "@/generated/prisma/enums";

export async function createSegment(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const kind = String(formData.get("kind") ?? "function");
  const description = String(formData.get("description") ?? "");
  if (!name) return;

  await db.segment.create({ data: { name, kind, description: description || null } }).catch(() => {});
  revalidatePath("/admin/segments");
}

export async function deleteSegment(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await db.segment.delete({ where: { id } }).catch(() => {});
  revalidatePath("/admin/segments");
}

export async function createEvent(formData: FormData) {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const startsAt = new Date(String(formData.get("startsAt")));
  const durationMinutes = Number(formData.get("durationMinutes") ?? 90);
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60 * 1000);
  const segmentIds = formData.getAll("segmentIds").map(String);
  const spaceId = String(formData.get("spaceId") ?? "");
  const capacityRaw = String(formData.get("capacity") ?? "");

  const event = await db.event.create({
    data: {
      title,
      description: String(formData.get("description") ?? "") || null,
      format: String(formData.get("format") ?? "VIRTUAL") as EventFormat,
      topic: String(formData.get("topic") ?? "") || null,
      region: String(formData.get("region") ?? "") || null,
      location: String(formData.get("location") ?? "") || null,
      joinLink: String(formData.get("joinLink") ?? "") || null,
      agenda: String(formData.get("agenda") ?? "") || null,
      startsAt,
      endsAt,
      capacity: capacityRaw ? Number(capacityRaw) : null,
      spaceId: spaceId || null,
      segments: segmentIds.length ? { connect: segmentIds.map((id) => ({ id })) } : undefined,
    },
  });

  revalidatePath("/admin/events");
  redirect(`/events/${event.id}`);
}

export async function deleteEvent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await db.registration.deleteMany({ where: { eventId: id } });
  await db.meetingRequest.deleteMany({ where: { eventId: id } });
  await db.event.delete({ where: { id } }).catch(() => {});
  revalidatePath("/admin/events");
}
