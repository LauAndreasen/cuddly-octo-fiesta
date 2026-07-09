"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";

export async function joinSpace(formData: FormData) {
  const member = await requireMember();
  const spaceId = String(formData.get("spaceId"));
  const slug = String(formData.get("slug"));

  await db.spaceMembership
    .create({ data: { spaceId, memberId: member.id } })
    .catch(() => {});

  revalidatePath(`/spaces/${slug}`);
  revalidatePath("/spaces");
}

export async function createPost(formData: FormData) {
  const member = await requireMember();
  const body = String(formData.get("body") ?? "").trim();
  const spaceId = formData.get("spaceId") ? String(formData.get("spaceId")) : null;
  const slug = formData.get("slug") ? String(formData.get("slug")) : null;
  if (!body) return;

  await db.post.create({ data: { authorId: member.id, spaceId, body } });

  revalidatePath(slug ? `/spaces/${slug}` : "/lobby");
  revalidatePath("/home");
}
