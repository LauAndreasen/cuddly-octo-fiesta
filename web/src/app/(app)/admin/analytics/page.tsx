import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { Avatar, Badge, Card, SectionHeading } from "@/components/ui";
import { AdminTabs } from "../AdminTabs";

export default async function AdminAnalyticsPage() {
  await requireAdmin();

  const [totalMembers, activatedMembers, events, registrations, calendarAdds, meetingMembers, functionSegments, atRisk] =
    await Promise.all([
      db.member.count(),
      db.member.count({ where: { isStaged: false } }),
      db.event.findMany({ select: { capacity: true, _count: { select: { registrations: { where: { status: "REGISTERED" } } } } } }),
      db.registration.count({ where: { status: "REGISTERED" } }),
      db.registration.count({ where: { addedToCalendar: true } }),
      db.member.count({
        where: { OR: [{ meetingRequestsSent: { some: {} } }, { meetingRequestsReceived: { some: {} } }] },
      }),
      db.segment.findMany({ where: { kind: "function" }, include: { _count: { select: { members: true } } }, orderBy: { name: "asc" } }),
      db.member.findMany({ where: { isStaged: true }, orderBy: { createdAt: "asc" }, take: 10 }),
    ]);

  const activationRate = Math.round((activatedMembers / Math.max(totalMembers, 1)) * 100);
  const withCapacity = events.filter((e) => e.capacity);
  const avgFillRate = withCapacity.length
    ? Math.round(
        withCapacity.reduce((sum, e) => sum + e._count.registrations / (e.capacity as number), 0) / withCapacity.length * 100
      )
    : 0;
  const calendarRate = Math.round((calendarAdds / Math.max(registrations, 1)) * 100);
  const connectionRate = Math.round((meetingMembers / Math.max(totalMembers, 1)) * 100);
  const maxSegmentCount = Math.max(...functionSegments.map((s) => s._count.members), 1);

  return (
    <div className="space-y-8">
      <AdminTabs />
      <SectionHeading eyebrow="For the community team" title="Analytics" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Members activated" value={`${activationRate}%`} sub={`${activatedMembers} / ${totalMembers}`} />
        <StatTile label="Avg. event fill rate" value={`${avgFillRate}%`} sub="capacity utilization" />
        <StatTile label="Add-to-calendar rate" value={`${calendarRate}%`} sub="of registrations" />
        <StatTile label="Members with a 1:1" value={`${connectionRate}%`} sub="proves network value" />
      </div>

      <section>
        <h3 className="mb-3 font-display text-lg">Engagement by function</h3>
        <Card className="space-y-3 p-5">
          {functionSegments.map((s) => (
            <div key={s.id} className="flex items-center gap-3">
              <span className="w-14 shrink-0 text-xs text-muted">{s.name}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.round((s._count.members / maxSegmentCount) * 100)}%` }}
                />
              </div>
              <span className="w-8 shrink-0 text-right text-xs text-muted">{s._count.members}</span>
            </div>
          ))}
        </Card>
      </section>

      <section>
        <h3 className="mb-3 font-display text-lg">At-risk: not yet activated</h3>
        <Card className="divide-y divide-border p-0">
          {atRisk.map((m) => (
            <div key={m.id} className="flex items-center gap-3 p-4">
              <Avatar name={m.name} size={32} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{m.name}</p>
                <p className="text-xs text-muted">{m.email}</p>
              </div>
              <Badge tone="danger">Staged — hasn&apos;t onboarded</Badge>
            </div>
          ))}
          {atRisk.length === 0 && <p className="p-4 text-sm text-muted">Everyone has activated. Nothing at risk.</p>}
        </Card>
      </section>
    </div>
  );
}

function StatTile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl">{value}</p>
      <p className="text-xs text-muted">{sub}</p>
    </Card>
  );
}
