import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { SectionHeading } from "@/components/ui";
import { PostFeed } from "@/components/PostFeed";

export default async function LobbyPage() {
  await requireMember();
  const posts = await db.post.findMany({
    where: { spaceId: null },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    include: { author: true },
    take: 30,
  });

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeading eyebrow="Network-wide" title="The Lobby" />
      <PostFeed posts={posts} />
    </div>
  );
}
