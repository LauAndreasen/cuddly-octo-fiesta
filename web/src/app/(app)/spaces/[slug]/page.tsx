import { notFound } from "next/navigation";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { joinSpace } from "@/lib/actions/spaces";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { formatEventWhen } from "@/lib/format";
import { PostFeed } from "@/components/PostFeed";

export default async function SpacePage({ params }: { params: Promise<{ slug: string }> }) {
  const member = await requireMember();
  const { slug } = await params;

  const space = await db.space.findUnique({
    where: { slug },
    include: {
      _count: { select: { memberships: true } },
      memberships: { where: { memberId: member.id } },
      events: { where: { startsAt: { gte: new Date() } }, orderBy: { startsAt: "asc" }, take: 5 },
    },
  });
  if (!space) notFound();

  const isMember = space.memberships.length > 0;
  const posts = isMember
    ? await db.post.findMany({
        where: { spaceId: space.id },
        orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
        include: { author: true },
        take: 30,
      })
    : [];

  return (
    <div className="max-w-3xl space-y-8">
      <div className="-mx-4 -mt-6 h-24 sm:-mx-6" style={{ backgroundColor: space.coverColor }} />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-3xl">{space.name}</h1>
          <Badge>{space.visibility.toLowerCase()}</Badge>
        </div>
        <p className="mt-1 text-muted">{space.description}</p>
        <p className="mt-1 text-sm text-muted">{space._count.memberships} members</p>
        {!isMember && (
          <form action={joinSpace} className="mt-3">
            <input type="hidden" name="spaceId" value={space.id} />
            <input type="hidden" name="slug" value={space.slug} />
            <Button type="submit">{space.visibility === "OPEN" ? "Join space" : "Request to join"}</Button>
          </form>
        )}
      </div>

      {space.events.length > 0 && (
        <section>
          <SectionHeading title="Upcoming in this space" />
          <div className="space-y-2">
            {space.events.map((e) => (
              <Link key={e.id} href={`/events/${e.id}`}>
                <Card className="p-4 transition hover:border-muted-soft">
                  <p className="font-medium">{e.title}</p>
                  <p className="text-sm text-muted">{formatEventWhen(e.startsAt, e.endsAt)}</p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHeading title="Feed" />
        {isMember ? (
          <PostFeed posts={posts} spaceId={space.id} slug={space.slug} />
        ) : (
          <p className="text-sm text-muted">Join this space to see and contribute to its feed.</p>
        )}
      </section>
    </div>
  );
}
