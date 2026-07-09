import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentMember } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const current = await getCurrentMember();
  if (current) redirect("/home");

  const admin = await db.member.findFirst({ where: { role: "ADMIN" } });
  const you = await db.member.findUnique({ where: { email: "alex.reyes@example-cxo.net" } });
  const host = await db.member.findFirst({ where: { role: "HOST" } });
  const staged = await db.member.findFirst({ where: { isStaged: true } });

  const demoMembers = [
    you && { id: you.id, name: you.name, title: you.title, role: you.role, isStaged: you.isStaged, blurb: `${you.title} · full member` },
    admin && { id: admin.id, name: admin.name, title: admin.title, role: admin.role, isStaged: admin.isStaged, blurb: "Admin — segmentation, events, analytics" },
    host && { id: host.id, name: host.name, title: host.title, role: host.role, isStaged: host.isStaged, blurb: `${host.title} · Space Host` },
    staged && { id: staged.id, name: staged.name, title: staged.title, role: staged.role, isStaged: staged.isStaged, blurb: "Just migrated — hasn't completed welcome yet" },
  ].filter(Boolean) as { id: string; name: string; title: string | null; role: string; isStaged: boolean; blurb: string }[];

  return (
    <main className="flex min-h-full flex-1 items-center justify-center px-6 py-16">
      <LoginForm demoMembers={demoMembers} />
    </main>
  );
}
