import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Card, LinkButton, SectionHeading } from "@/components/ui";
import { formatEventWhen } from "@/lib/format";

export default async function HomePage() {
  const member = await requireMember();
  const segmentIds = member.segments.map((s) => s.id);

  const [events, registrations, pinnedPosts, unreadCount] = await Promise.all([
    db.event.findMany({
      where: {
        startsAt: { gte: new Date() },
        OR: [{ segments: { some: { id: { in: segmentIds } } } }, { segments: { none: {} } }],
      },
      orderBy: { startsAt: "asc" },
      take: 4,
      include: { _count: { select: { registrations: true } }, space: true },
    }),
    db.registration.findMany({
      where: { memberId: member.id, status: { in: ["REGISTERED", "WAITLISTED"] } },
      select: { eventId: true, status: true },
    }),
    db.post.findMany({
      where: { spaceId: null, pinned: true },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { author: true },
    }),
    db.notification.count({ where: { memberId: member.id, read: false } }),
  ]);

  const registrationByEvent = new Map(registrations.map((r) => [r.eventId, r.status]));

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          {greeting()}, {member.name.split(" ")[0]}
        </p>
        <h1 className="mt-1 font-display text-3xl">Here&apos;s what&apos;s relevant to you.</h1>
        {member.profileCompletion < 100 && (
          <Link
            href="/profile/me"
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted hover:border-accent"
          >
            Profile {member.profileCompletion}% complete — finish it →
          </Link>
        )}
      </div>

      <section>
        <SectionHeading
          eyebrow="Curated for you"
          title="Upcoming events"
          action={<LinkButton href="/events" variant="ghost" size="sm">See all →</LinkButton>}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <Link key={event.id} href={`/events/${event.id}`}>
              <Card className="h-full p-5 transition hover:border-muted-soft">
                <div className="mb-2 flex items-center gap-2">
                  <Badge tone="accent">{event.format.replace("_", " ").toLowerCase()}</Badge>
                  {event.space && <Badge>{event.space.name}</Badge>}
                  {registrationByEvent.get(event.id) === "REGISTERED" && <Badge tone="success">Registered</Badge>}
                  {registrationByEvent.get(event.id) === "WAITLISTED" && <Badge tone="danger">Waitlisted</Badge>}
                </div>
                <h3 className="font-display text-lg leading-snug">{event.title}</h3>
                <p className="mt-1 text-sm text-muted">{formatEventWhen(event.startsAt, event.endsAt)}</p>
                <p className="mt-3 text-xs text-muted">{event._count.registrations} attending{event.capacity ? ` · ${event.capacity} capacity` : ""}</p>
              </Card>
            </Link>
          ))}
          {events.length === 0 && (
            <p className="text-sm text-muted">No upcoming events target your segments right now — check &quot;all events&quot;.</p>
          )}
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="The Lobby"
          title="Network highlights"
          action={<LinkButton href="/spaces" variant="ghost" size="sm">All spaces →</LinkButton>}
        />
        <div className="space-y-3">
          {pinnedPosts.map((post) => (
            <Card key={post.id} className="p-4">
              <p className="text-sm">{post.body}</p>
              <p className="mt-2 text-xs text-muted">{post.author.name} · {post.author.title}</p>
            </Card>
          ))}
        </div>
      </section>

      {unreadCount > 0 && (
        <Link href="/notifications" className="block rounded-2xl border border-accent-soft bg-accent-soft/50 p-4 text-sm">
          You have {unreadCount} unread notification{unreadCount === 1 ? "" : "s"} →
        </Link>
      )}
    </div>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
