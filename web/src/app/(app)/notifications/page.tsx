import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { markAllRead } from "@/lib/actions/notifications";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { formatRelativeDay } from "@/lib/format";

const ICONS: Record<string, string> = {
  event_reminder: "🗓️",
  registration_confirmed: "✅",
  waitlist_promoted: "⏳",
  mention: "💬",
  new_content: "📚",
  meeting_request: "🤝",
  admin_announcement: "📣",
};

export default async function NotificationsPage() {
  const member = await requireMember();
  const notifications = await db.notification.findMany({
    where: { memberId: member.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeading
        eyebrow={`${unreadCount} unread`}
        title="Notifications"
        action={
          unreadCount > 0 && (
            <form action={markAllRead}>
              <Button type="submit" variant="ghost" size="sm">Mark all read</Button>
            </form>
          )
        }
      />
      <div className="space-y-2">
        {notifications.map((n) => (
          <Link key={n.id} href={n.link ?? "#"}>
            <Card className={`flex items-start gap-3 p-4 transition hover:border-muted-soft ${!n.read ? "border-accent-soft bg-accent-soft/30" : ""}`}>
              <span className="text-lg">{ICONS[n.type] ?? "🔔"}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{n.title}</p>
                  {!n.read && <Badge tone="accent">New</Badge>}
                </div>
                {n.body && <p className="mt-0.5 text-sm text-muted">{n.body}</p>}
                <p className="mt-1 text-xs text-muted">{formatRelativeDay(n.createdAt)}</p>
              </div>
            </Card>
          </Link>
        ))}
        {notifications.length === 0 && <p className="text-sm text-muted">You&apos;re all caught up.</p>}
      </div>

      <Card className="p-4 text-sm text-muted">
        Quiet hours: {member.quietHoursStart}–{member.quietHoursEnd} local · Digest: {member.digestFrequency}.
        Change these anytime from your{" "}
        <Link href="/profile/me" className="underline">profile</Link>.
      </Card>
    </div>
  );
}
