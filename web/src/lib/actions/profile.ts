"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";

const TEXT_FIELDS = [
  "title",
  "company",
  "companySize",
  "industry",
  "location",
  "languages",
  "functionalArea",
  "careerHighlights",
  "boardRoles",
  "previousCompanies",
  "expertiseTags",
  "industriesKnown",
  "learningInterests",
  "currentChallenges",
  "hobbies",
] as const;

const FLAG_FIELDS = ["openToMentoring", "openToSpeaking", "openToIntros", "openToBenchmarking"] as const;

function computeCompletion(data: Record<string, unknown>) {
  const trackedFields = [...TEXT_FIELDS, "name", "photoUrl"];
  const filled = trackedFields.filter((f) => {
    const v = data[f];
    return typeof v === "string" && v.trim().length > 0;
  }).length;
  return Math.round((filled / trackedFields.length) * 100);
}

export async function updateProfile(formData: FormData) {
  const member = await requireMember();

  const data: Record<string, string> = { name: String(formData.get("name") ?? member.name) };
  for (const field of TEXT_FIELDS) {
    data[field] = String(formData.get(field) ?? "");
  }

  const flags: Record<string, boolean> = {};
  for (const field of FLAG_FIELDS) {
    flags[field] = formData.get(field) === "on";
  }

  const merged = { ...member, ...data };
  const profileCompletion = Math.max(member.profileCompletion, computeCompletion(merged));

  await db.member.update({
    where: { id: member.id },
    data: { ...data, ...flags, profileCompletion },
  });

  revalidatePath("/profile/me");
  revalidatePath(`/profile/${member.id}`);
}

export async function requestMeeting(formData: FormData) {
  const member = await requireMember();
  const targetId = String(formData.get("targetId"));
  const message = String(formData.get("message") ?? "");

  if (targetId === member.id) return;

  const target = await db.member.findUnique({ where: { id: targetId } });
  if (!target) return;

  await db.meetingRequest.create({
    data: { requestedById: member.id, requestedOfId: targetId, message: message || null },
  });

  await db.notification.create({
    data: {
      memberId: targetId,
      type: "meeting_request",
      title: "New meeting request",
      body: `${member.name} would like to schedule a 1:1 with you.`,
      link: `/profile/${member.id}`,
    },
  });

  revalidatePath(`/profile/${targetId}`);
  redirect(`/profile/${targetId}?requested=1`);
}
