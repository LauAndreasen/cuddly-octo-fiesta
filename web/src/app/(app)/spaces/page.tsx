import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Card, SectionHeading } from "@/components/ui";

export default async function SpacesPage() {
  const member = await requireMember();

  const spaces = await db.space.findMany({
    where: { visibility: { in: ["OPEN", "CLOSED"] } },
    include: {
      _count: { select: { memberships: true, events: true } },
      memberships: { where: { memberId: member.id } },
    },
    orderBy: { name: "asc" },
  });

  const mine = spaces.filter((s) => s.memberships.length > 0);
  const discover = spaces.filter((s) => s.memberships.length === 0);

  return (
    <div className="space-y-10">
      <Link href="/lobby">
        <Card className="flex items-center justify-between p-5 transition hover:border-muted-soft">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Network-wide</p>
            <h3 className="font-display text-xl">The Lobby</h3>
            <p className="text-sm text-muted">Announcements, wins, and cross-network discussion.</p>
          </div>
          <span className="text-muted">→</span>
        </Card>
      </Link>

      <section>
        <SectionHeading title="Your spaces" />
        <div className="grid gap-4 sm:grid-cols-2">
          {mine.map((s) => (
            <SpaceCard key={s.id} space={s} joined />
          ))}
          {mine.length === 0 && <p className="text-sm text-muted">You haven&apos;t joined any spaces yet.</p>}
        </div>
      </section>

      <section>
        <SectionHeading title="Discover more" />
        <div className="grid gap-4 sm:grid-cols-2">
          {discover.map((s) => (
            <SpaceCard key={s.id} space={s} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SpaceCard({
  space,
  joined,
}: {
  space: { slug: string; name: string; description: string | null; coverColor: string; visibility: string; _count: { memberships: number; events: number } };
  joined?: boolean;
}) {
  return (
    <Link href={`/spaces/${space.slug}`}>
      <Card className="h-full overflow-hidden transition hover:border-muted-soft">
        <div className="h-16" style={{ backgroundColor: space.coverColor }} />
        <div className="p-4">
          <div className="mb-1 flex items-center gap-2">
            <h3 className="font-display text-lg">{space.name}</h3>
            {joined && <Badge tone="success">Joined</Badge>}
            {!joined && space.visibility === "CLOSED" && <Badge>Request to join</Badge>}
          </div>
          <p className="text-sm text-muted line-clamp-2">{space.description}</p>
          <p className="mt-2 text-xs text-muted">
            {space._count.memberships} member{space._count.memberships === 1 ? "" : "s"} ·{" "}
            {space._count.events} upcoming event{space._count.events === 1 ? "" : "s"}
          </p>
        </div>
      </Card>
    </Link>
  );
}
