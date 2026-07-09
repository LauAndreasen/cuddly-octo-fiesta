import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { formatRelativeDay } from "@/lib/format";

const MEDIA_ICON: Record<string, string> = {
  video: "▶",
  audio: "🎧",
  pdf: "📄",
  article: "📰",
};

export default async function LibraryPage() {
  await requireMember();
  const collections = await db.collection.findMany({
    orderBy: { order: "asc" },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: { author: true, relatedEvent: true },
      },
    },
  });

  return (
    <div className="space-y-10">
      <SectionHeading eyebrow="Curated by the community team" title="The Library" />
      {collections.map((collection) => (
        <section key={collection.id}>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: collection.coverColor }} />
            <h3 className="font-display text-lg">{collection.name}</h3>
          </div>
          {collection.description && <p className="mb-3 text-sm text-muted">{collection.description}</p>}
          <div className="flex gap-4 overflow-x-auto pb-2">
            {collection.items.map((item) => (
              <Card key={item.id} className="w-64 shrink-0 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <Badge tone="accent">{MEDIA_ICON[item.mediaType] ?? "📄"} {item.mediaType}</Badge>
                  {item.downloadable && <Badge>Downloadable</Badge>}
                </div>
                <p className="font-medium leading-snug">{item.title}</p>
                {item.description && <p className="mt-1 text-xs text-muted line-clamp-3">{item.description}</p>}
                <div className="mt-3 flex items-center justify-between text-xs text-muted">
                  <span>{item.author?.name ?? "The Circuit team"}</span>
                  <span>{formatRelativeDay(item.createdAt)}</span>
                </div>
                {item.relatedEvent && (
                  <Link href={`/events/${item.relatedEvent.id}`} className="mt-2 block text-xs text-accent-strong underline">
                    Related event →
                  </Link>
                )}
              </Card>
            ))}
            {collection.items.length === 0 && <p className="text-sm text-muted">Nothing here yet.</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
