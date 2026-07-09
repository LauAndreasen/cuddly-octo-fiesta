import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { createSegment, deleteSegment } from "@/lib/actions/admin";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { AdminTabs } from "../AdminTabs";

const KINDS = ["function", "industry", "region", "tier"];

export default async function AdminSegmentsPage() {
  await requireAdmin();

  const segments = await db.segment.findMany({
    include: { _count: { select: { members: true, events: true } } },
    orderBy: [{ kind: "asc" }, { name: "asc" }],
  });

  const grouped = KINDS.map((kind) => ({ kind, segments: segments.filter((s) => s.kind === kind) }));

  return (
    <div className="space-y-8">
      <AdminTabs />
      <SectionHeading
        eyebrow="The segmentation backbone"
        title="Segments"
      />
      <p className="max-w-2xl text-sm text-muted">
        Every member belongs to one or more segments. Events, posts, and notifications can target
        segments — this is what powers &quot;the right thing in front of the right person.&quot;
      </p>

      <Card className="p-5">
        <h3 className="mb-3 font-display text-lg">New segment</h3>
        <form action={createSegment} className="grid gap-3 sm:grid-cols-[1fr_auto_2fr_auto]">
          <input
            name="name"
            placeholder="Name (e.g. CISO)"
            required
            className="tap-target rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
          <select name="kind" className="tap-target rounded-full border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {KINDS.map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
          <input
            name="description"
            placeholder="Description (optional)"
            className="tap-target rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent"
          />
          <Button type="submit">Add</Button>
        </form>
      </Card>

      {grouped.map(({ kind, segments }) => (
        <section key={kind}>
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">{kind}</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {segments.map((s) => {
              const max = Math.max(...segments.map((x) => x._count.members), 1);
              const pct = Math.round((s._count.members / max) * 100);
              return (
                <Card key={s.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{s.name}</p>
                    <form action={deleteSegment}>
                      <input type="hidden" name="id" value={s.id} />
                      <button className="text-xs text-muted hover:text-danger">Remove</button>
                    </form>
                  </div>
                  {s.description && <p className="mt-1 text-xs text-muted">{s.description}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-muted">{s._count.members} members</span>
                  </div>
                  <Badge tone="accent">{s._count.events} events targeted</Badge>
                </Card>
              );
            })}
            {segments.length === 0 && <p className="text-sm text-muted">No segments of this kind yet.</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
