import Link from "next/link";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";
import { Avatar, Badge, Card, SectionHeading } from "@/components/ui";
import { SearchBar } from "./SearchBar";

type Filters = { q?: string; fn?: string; region?: string; industry?: string; openTo?: string };

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  const member = await requireMember();
  const filters = await searchParams;

  const [functions, regions, industries] = await Promise.all([
    db.segment.findMany({ where: { kind: "function" }, orderBy: { name: "asc" } }),
    db.segment.findMany({ where: { kind: "region" }, orderBy: { name: "asc" } }),
    db.segment.findMany({ where: { kind: "industry" }, orderBy: { name: "asc" } }),
  ]);

  const openToMap: Record<string, string> = {
    mentoring: "openToMentoring",
    speaking: "openToSpeaking",
    intros: "openToIntros",
    benchmarking: "openToBenchmarking",
  };

  const where: Record<string, unknown> = {
    id: { not: member.id },
  };
  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q } },
      { title: { contains: filters.q } },
      { company: { contains: filters.q } },
      { expertiseTags: { contains: filters.q } },
      { currentChallenges: { contains: filters.q } },
      { industriesKnown: { contains: filters.q } },
    ];
  }
  if (filters.fn) where.functionalArea = filters.fn;
  if (filters.region) where.location = filters.region;
  if (filters.industry) where.industry = filters.industry;
  if (filters.openTo && openToMap[filters.openTo]) where[openToMap[filters.openTo]] = true;

  const members = await db.member.findMany({
    where,
    orderBy: { name: "asc" },
    take: 60,
  });

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow={`${members.length} member${members.length === 1 ? "" : "s"} match`}
        title="Find a peer"
      />
      <SearchBar
        functions={functions.map((f) => f.name)}
        regions={regions.map((r) => r.name)}
        industries={industries.map((i) => i.name)}
        current={filters}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m) => (
          <Link key={m.id} href={`/profile/${m.id}`}>
            <Card className="flex h-full items-start gap-3 p-4 transition hover:border-muted-soft">
              <Avatar name={m.name} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{m.name}</p>
                <p className="truncate text-xs text-muted">{m.title} · {m.company}</p>
                <p className="mt-1 truncate text-xs text-muted">{m.location}</p>
                {m.expertiseTags && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.expertiseTags.split(",").slice(0, 2).map((t) => (
                      <Badge key={t}>{t.trim()}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>
      {members.length === 0 && (
        <p className="text-sm text-muted">No members match those filters — try broadening your search.</p>
      )}
    </div>
  );
}
