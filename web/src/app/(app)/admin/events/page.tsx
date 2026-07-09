import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { createEvent, deleteEvent } from "@/lib/actions/admin";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { formatEventWhen } from "@/lib/format";
import { AdminTabs } from "../AdminTabs";

export default async function AdminEventsPage() {
  await requireAdmin();

  const [events, segments, spaces] = await Promise.all([
    db.event.findMany({
      orderBy: { startsAt: "desc" },
      include: { _count: { select: { registrations: { where: { status: "REGISTERED" } } } }, space: true },
    }),
    db.segment.findMany({ orderBy: [{ kind: "asc" }, { name: "asc" }] }),
    db.space.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-8">
      <AdminTabs />
      <SectionHeading eyebrow="Event manager" title="Events" />

      <Card className="p-5">
        <h3 className="mb-3 font-display text-lg">New event</h3>
        <form action={createEvent} className="grid gap-3 sm:grid-cols-2">
          <input name="title" placeholder="Title" required className="tap-target col-span-2 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent" />
          <textarea name="description" placeholder="Description" rows={2} className="col-span-2 rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:border-accent" />
          <select name="format" className="tap-target rounded-full border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            <option value="VIRTUAL">Virtual</option>
            <option value="IN_PERSON">In person</option>
            <option value="HYBRID">Hybrid</option>
          </select>
          <input name="topic" placeholder="Topic" className="tap-target rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent" />
          <input name="region" placeholder="Region" className="tap-target rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent" />
          <input name="location" placeholder="Location / venue" className="tap-target rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent" />
          <input name="joinLink" placeholder="Join link (virtual/hybrid)" className="tap-target rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent" />
          <input name="capacity" type="number" placeholder="Capacity" className="tap-target rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent" />
          <label className="flex flex-col gap-1 text-xs text-muted">
            Starts at
            <input name="startsAt" type="datetime-local" required className="tap-target rounded-full border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-accent" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Duration (minutes)
            <input name="durationMinutes" type="number" defaultValue={90} className="tap-target rounded-full border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-accent" />
          </label>
          <select name="spaceId" className="tap-target rounded-full border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            <option value="">No space (network-wide)</option>
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <textarea name="agenda" placeholder="Agenda" rows={2} className="col-span-2 rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:border-accent" />

          <div className="col-span-2">
            <p className="mb-1 text-xs font-medium text-muted">Target segments (leave blank = open to everyone)</p>
            <div className="flex flex-wrap gap-2">
              {segments.map((s) => (
                <label key={s.id} className="flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs">
                  <input type="checkbox" name="segmentIds" value={s.id} className="h-3 w-3" />
                  {s.name}
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" className="col-span-2 sm:w-fit">Create event</Button>
        </form>
      </Card>

      <div className="space-y-2">
        {events.map((event) => {
          const fillRate = event.capacity ? Math.min(100, Math.round((event._count.registrations / event.capacity) * 100)) : null;
          return (
            <Card key={event.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link href={`/events/${event.id}`} className="font-medium hover:underline">{event.title}</Link>
                  {event.space && <Badge>{event.space.name}</Badge>}
                </div>
                <p className="text-xs text-muted">{formatEventWhen(event.startsAt, event.endsAt)}</p>
              </div>
              <div className="w-40">
                <p className="text-xs text-muted">
                  {event._count.registrations}{event.capacity ? ` / ${event.capacity}` : ""} registered
                </p>
                {fillRate !== null && (
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${fillRate}%`, backgroundColor: fillRate >= 90 ? "var(--danger)" : "var(--accent)" }}
                    />
                  </div>
                )}
              </div>
              <form action={deleteEvent}>
                <input type="hidden" name="id" value={event.id} />
                <button className="text-xs text-muted hover:text-danger">Delete</button>
              </form>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
