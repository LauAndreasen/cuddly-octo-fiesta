import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { formatEventWhen } from "@/lib/format";
import { FilterBar } from "./FilterBar";

type Filters = { format?: string; topic?: string; region?: string; scope?: string };

export default async function EventsPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const member = await requireMember();
  const filters = await searchParams;
  const segmentIds = member.segments.map((s) => s.id);
  const showAll = filters.scope === "all";

  const topics = await db.event.findMany({ distinct: ["topic"], select: { topic: true } });

  const where: Record<string, unknown> = {};
  if (!showAll) {
    where.OR = [{ segments: { some: { id: { in: segmentIds } } } }, { segments: { none: {} } }];
  }
  if (filters.format) where.format = filters.format;
  if (filters.topic) where.topic = filters.topic;
  if (filters.region) where.region = filters.region;

  const [upcoming, past, registrations] = await Promise.all([
    db.event.findMany({
      where: { ...where, startsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
      include: { _count: { select: { registrations: true } }, space: true },
    }),
    db.event.findMany({
      where: { ...where, startsAt: { lt: new Date() } },
      orderBy: { startsAt: "desc" },
      take: 10,
      include: { _count: { select: { registrations: true } }, space: true },
    }),
    db.registration.findMany({
      where: { memberId: member.id, status: { in: ["REGISTERED", "WAITLISTED"] } },
      select: { eventId: true, status: true },
    }),
  ]);

  const regByEvent = new Map(registrations.map((r) => [r.eventId, r.status]));

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow={showAll ? "All open events" : "Curated for your segments"}
        title="Events"
      />
      <FilterBar
        topics={topics.map((t) => t.topic).filter(Boolean) as string[]}
        current={filters}
      />

      <section className="space-y-3">
        <h3 className="text-sm font-medium text-muted">Upcoming</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} status={regByEvent.get(event.id)} />
          ))}
          {upcoming.length === 0 && <p className="text-sm text-muted">Nothing upcoming matches these filters.</p>}
        </div>
      </section>

      {past.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-medium text-muted">Past</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {past.map((event) => (
              <EventCard key={event.id} event={event} status={regByEvent.get(event.id)} past />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function EventCard({
  event,
  status,
  past,
}: {
  event: {
    id: string;
    title: string;
    format: string;
    startsAt: Date;
    endsAt: Date;
    capacity: number | null;
    space: { name: string } | null;
    _count: { registrations: number };
  };
  status?: string;
  past?: boolean;
}) {
  return (
    <Link href={`/events/${event.id}`}>
      <Card className={`h-full p-5 transition hover:border-muted-soft ${past ? "opacity-70" : ""}`}>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge tone="accent">{event.format.replace("_", " ").toLowerCase()}</Badge>
          {event.space && <Badge>{event.space.name}</Badge>}
          {status === "REGISTERED" && <Badge tone="success">Registered</Badge>}
          {status === "WAITLISTED" && <Badge tone="danger">Waitlisted</Badge>}
        </div>
        <h3 className="font-display text-lg leading-snug">{event.title}</h3>
        <p className="mt-1 text-sm text-muted">{formatEventWhen(event.startsAt, event.endsAt)}</p>
        <p className="mt-3 text-xs text-muted">
          {event._count.registrations} attending{event.capacity ? ` · ${event.capacity} capacity` : ""}
        </p>
      </Card>
    </Link>
  );
}
