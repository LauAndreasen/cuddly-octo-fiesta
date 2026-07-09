"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";

export async function registerForEvent(formData: FormData) {
  const member = await requireMember();
  const eventId = String(formData.get("eventId"));

  const event = await db.event.findUnique({ where: { id: eventId } });
  if (!event) return;

  const existing = await db.registration.findUnique({
    where: { eventId_memberId: { eventId, memberId: member.id } },
  });
  if (existing && existing.status !== "CANCELLED") {
    revalidatePath(`/events/${eventId}`);
    return;
  }

  const registeredCount = await db.registration.count({
    where: { eventId, status: "REGISTERED" },
  });
  const isFull = event.capacity !== null && registeredCount >= event.capacity;
  const status = isFull ? "WAITLISTED" : "REGISTERED";

  if (existing) {
    await db.registration.update({ where: { id: existing.id }, data: { status } });
  } else {
    await db.registration.create({ data: { eventId, memberId: member.id, status } });
  }

  await db.notification.create({
    data: {
      memberId: member.id,
      type: status === "WAITLISTED" ? "waitlist_promoted" : "registration_confirmed",
      title: status === "WAITLISTED" ? "You're on the waitlist" : "You're registered",
      body:
        status === "WAITLISTED"
          ? `"${event.title}" is full — we'll notify you instantly if a spot opens up.`
          : `You're confirmed for "${event.title}". Add it to your calendar so it's official.`,
      link: `/events/${eventId}`,
    },
  });

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/home");
  revalidatePath("/events");
}

export async function cancelRegistration(formData: FormData) {
  const member = await requireMember();
  const eventId = String(formData.get("eventId"));

  const registration = await db.registration.findUnique({
    where: { eventId_memberId: { eventId, memberId: member.id } },
  });
  if (!registration) return;

  await db.registration.update({ where: { id: registration.id }, data: { status: "CANCELLED" } });

  if (registration.status === "REGISTERED") {
    const nextWaitlisted = await db.registration.findFirst({
      where: { eventId, status: "WAITLISTED" },
      orderBy: { createdAt: "asc" },
    });
    if (nextWaitlisted) {
      await db.registration.update({ where: { id: nextWaitlisted.id }, data: { status: "REGISTERED" } });
      const event = await db.event.findUnique({ where: { id: eventId } });
      await db.notification.create({
        data: {
          memberId: nextWaitlisted.memberId,
          type: "waitlist_promoted",
          title: "You're off the waitlist",
          body: `A spot opened up for "${event?.title}" — you're now registered.`,
          link: `/events/${eventId}`,
        },
      });
    }
  }

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/home");
  revalidatePath("/events");
}

export async function markAddedToCalendar(eventId: string) {
  const member = await requireMember();
  await db.registration
    .update({
      where: { eventId_memberId: { eventId, memberId: member.id } },
      data: { addedToCalendar: true },
    })
    .catch(() => {});
  revalidatePath(`/events/${eventId}`);
}
