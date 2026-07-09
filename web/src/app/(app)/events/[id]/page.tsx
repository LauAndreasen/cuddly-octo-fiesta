import { notFound } from "next/navigation";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { registerForEvent, cancelRegistration } from "@/lib/actions/events";
import { googleCalendarUrl, outlookCalendarUrl } from "@/lib/calendar";
import { Avatar, Badge, Button, Card, SectionHeading } from "@/components/ui";
import { formatEventWhen } from "@/lib/format";
import { AddToCalendar } from "./AddToCalendar";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;

  const event = await db.event.findUnique({
    where: { id },
    include: {
      space: true,
      segments: true,
      registrations: {
        where: { status: "REGISTERED" },
        include: { member: { include: { segments: true } } },
        take: 24,
      },
      _count: { select: { registrations: { where: { status: "REGISTERED" } } } },
    },
  });
  if (!event) notFound();

  const myRegistration = await db.registration.findUnique({
    where: { eventId_memberId: { eventId: id, memberId: member.id } },
  });

  const registeredCount = event._count.registrations;
  const isFull = event.capacity !== null && registeredCount >= event.capacity;
  const isPast = event.endsAt < new Date();
  const isLive = event.startsAt <= new Date() && event.endsAt >= new Date();

  const mySegmentIds = new Set(member.segments.map((s) => s.id));
  const attendees = event.registrations
    .filter((r) => r.memberId !== member.id)
    .map((r) => ({
      ...r.member,
      matches: r.member.segments.some((s) => mySegmentIds.has(s.id)),
    }));
  const matchingAttendees = attendees.filter((a) => a.matches);

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Link href="/events" className="text-xs text-muted hover:underline">← All events</Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone="accent">{event.format.replace("_", " ").toLowerCase()}</Badge>
          {event.space && <Badge>{event.space.name}</Badge>}
          {isLive && <Badge tone="danger">Live now</Badge>}
          {isPast && <Badge>Concluded</Badge>}
        </div>
        <h1 className="mt-3 font-display text-3xl">{event.title}</h1>
        <p className="mt-2 text-muted">{formatEventWhen(event.startsAt, event.endsAt)}</p>
        {event.location && <p className="text-sm text-muted">{event.location}</p>}
        <p className="mt-1 text-sm text-muted">
          {registeredCount} attending{event.capacity ? ` of ${event.capacity} capacity` : ""}
        </p>
      </div>

      <Card className="p-5">
        {!isPast && (
          <div className="flex flex-wrap items-center gap-3">
            {!myRegistration || myRegistration.status === "CANCELLED" ? (
              <form action={registerForEvent}>
                <input type="hidden" name="eventId" value={event.id} />
                <Button type="submit" size="md">
                  {isFull ? "Join waitlist" : "Register"}
                </Button>
              </form>
            ) : (
              <form action={cancelRegistration}>
                <input type="hidden" name="eventId" value={event.id} />
                <Button type="submit" variant="secondary">Cancel registration</Button>
              </form>
            )}
            {myRegistration?.status === "REGISTERED" && isLive && event.joinLink && (
              <a href={event.joinLink} target="_blank" rel="noreferrer">
                <Button variant="primary">Join now →</Button>
              </a>
            )}
          </div>
        )}

        {myRegistration?.status === "WAITLISTED" && (
          <p className="mt-3 text-sm text-muted">
            You&apos;re on the waitlist — we&apos;ll notify you instantly if a spot opens up.
          </p>
        )}

        {myRegistration?.status === "REGISTERED" && !isPast && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-2 text-sm font-medium">Add to calendar</p>
            <AddToCalendar
              eventId={event.id}
              googleUrl={googleCalendarUrl(event)}
              outlookUrl={outlookCalendarUrl(event)}
            />
          </div>
        )}

        {isPast && (
          <p className="text-sm text-muted">
            This event has concluded. The recording and slides are available in the{" "}
            <Link href="/library" className="underline">Library</Link>.
          </p>
        )}
      </Card>

      {event.description && (
        <section>
          <SectionHeading title="About" />
          <p className="text-sm text-muted">{event.description}</p>
        </section>
      )}

      {event.agenda && (
        <section>
          <SectionHeading title="Agenda" />
          <Card className="p-5 text-sm whitespace-pre-line text-muted">{event.agenda}</Card>
        </section>
      )}

      <section>
        <SectionHeading
          title="Who's coming"
          action={matchingAttendees.length > 0 && <Badge tone="accent">{matchingAttendees.length} match your interests</Badge>}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          {attendees.slice(0, 12).map((a) => (
            <Link key={a.id} href={`/profile/${a.id}`}>
              <div className="flex items-center gap-3 rounded-2xl border border-border p-3 hover:border-muted-soft">
                <Avatar name={a.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.name}</p>
                  <p className="truncate text-xs text-muted">{a.title}</p>
                </div>
                {a.matches && <Badge tone="accent">match</Badge>}
              </div>
            </Link>
          ))}
          {attendees.length === 0 && <p className="text-sm text-muted">Be the first to register.</p>}
        </div>
      </section>
    </div>
  );
}
