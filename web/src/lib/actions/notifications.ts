"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";

export async function markAllRead() {
  const member = await requireMember();
  await db.notification.updateMany({ where: { memberId: member.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
}
