"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";

export async function completeWelcome(formData: FormData) {
  const member = await requireMember();

  const name = String(formData.get("name") ?? member.name);
  const title = String(formData.get("title") ?? member.title ?? "");
  const company = String(formData.get("company") ?? member.company ?? "");
  const digestFrequency = String(formData.get("digestFrequency") ?? member.digestFrequency);
  const connectCalendar = formData.get("connectCalendar") === "on";

  await db.member.update({
    where: { id: member.id },
    data: {
      name,
      title,
      company,
      digestFrequency,
      isStaged: false,
      activatedAt: new Date(),
      profileCompletion: Math.max(member.profileCompletion, connectCalendar ? 95 : 88),
    },
  });

  await db.notification.create({
    data: {
      memberId: member.id,
      type: "admin_announcement",
      title: "Welcome to the network",
      body: "Your profile is set up. Explore upcoming events curated for your segments.",
      link: "/home",
    },
  });

  redirect("/home");
}
