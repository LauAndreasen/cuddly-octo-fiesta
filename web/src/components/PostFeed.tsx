import Link from "next/link";
import { createPost } from "@/lib/actions/spaces";
import { Avatar, Badge, Button, Card } from "@/components/ui";
import { formatRelativeDay } from "@/lib/format";

type Post = {
  id: string;
  body: string;
  pinned: boolean;
  createdAt: Date;
  author: { id: string; name: string; title: string | null };
};

export function PostFeed({
  posts,
  spaceId,
  slug,
}: {
  posts: Post[];
  spaceId?: string;
  slug?: string;
}) {
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <form action={createPost} className="space-y-3">
          {spaceId && <input type="hidden" name="spaceId" value={spaceId} />}
          {slug && <input type="hidden" name="slug" value={slug} />}
          <textarea
            name="body"
            rows={2}
            placeholder="Share something with the network…"
            className="w-full rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:border-accent"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm">Post</Button>
          </div>
        </form>
      </Card>

      {posts.map((post) => (
        <Card key={post.id} className="p-4">
          <div className="flex items-start gap-3">
            <Avatar name={post.author.name} size={36} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Link href={`/profile/${post.author.id}`} className="text-sm font-medium hover:underline">
                  {post.author.name}
                </Link>
                {post.pinned && <Badge tone="accent">Pinned</Badge>}
              </div>
              <p className="text-xs text-muted">{post.author.title} · {formatRelativeDay(post.createdAt)}</p>
              <p className="mt-2 whitespace-pre-line text-sm">{post.body}</p>
            </div>
          </div>
        </Card>
      ))}
      {posts.length === 0 && <p className="text-sm text-muted">No posts yet — be the first to share.</p>}
    </div>
  );
}
