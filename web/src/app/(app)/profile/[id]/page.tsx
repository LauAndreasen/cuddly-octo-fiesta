import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";
import { requestMeeting } from "@/lib/actions/profile";
import { Avatar, Badge, Button, Card, SectionHeading } from "@/components/ui";

export default async function ProfilePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ requested?: string }> }) {
  const viewer = await requireMember();
  const { id } = await params;
  const { requested } = await searchParams;
  if (id === viewer.id) redirect("/profile/me");

  const member = await db.member.findUnique({ where: { id }, include: { segments: true } });
  if (!member) notFound();

  const openTo = [
    member.openToMentoring && "Mentoring",
    member.openToSpeaking && "Speaking",
    member.openToIntros && "Intro requests",
    member.openToBenchmarking && "Peer benchmarking",
  ].filter(Boolean) as string[];

  return (
    <div className="max-w-3xl space-y-8">
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <Avatar name={member.name} size={64} />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl">{member.name}</h1>
            <p className="text-muted">{member.title} · {member.company}</p>
            <p className="text-sm text-muted">{member.location}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {member.segments.map((s) => (
                <Badge key={s.id} tone="accent">{s.name}</Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {requested === "1" && (
        <div className="rounded-2xl border border-success/30 bg-success/10 p-4 text-sm text-success">
          Meeting request sent — {member.name.split(" ")[0]} will get a notification.
        </div>
      )}

      <section>
        <SectionHeading title="Professional" />
        <Card className="space-y-2 p-5 text-sm">
          <Row label="Functional area" value={member.functionalArea} />
          <Row label="Career highlights" value={member.careerHighlights} />
          <Row label="Board roles" value={member.boardRoles} />
          <Row label="Previous companies" value={member.previousCompanies} />
        </Card>
      </section>

      <section>
        <SectionHeading title="Expertise & interests" />
        <Card className="space-y-2 p-5 text-sm">
          <Row label="Expertise" value={member.expertiseTags} tags />
          <Row label="Industries known" value={member.industriesKnown} tags />
          <Row label="Wants to learn about" value={member.learningInterests} tags />
          <Row label="Currently wrestling with" value={member.currentChallenges} />
          <Row label="Hobbies" value={member.hobbies} />
        </Card>
      </section>

      {openTo.length > 0 && (
        <section>
          <SectionHeading title="Open to" />
          <div className="flex flex-wrap gap-2">
            {openTo.map((o) => (
              <Badge key={o} tone="success">{o}</Badge>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHeading title="Request a meeting" />
        <Card className="p-5">
          <form action={requestMeeting} className="space-y-3">
            <input type="hidden" name="targetId" value={member.id} />
            <textarea
              name="message"
              rows={3}
              placeholder={`Tell ${member.name.split(" ")[0]} what you'd like to discuss…`}
              className="w-full rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:border-accent"
            />
            <Button type="submit">Request a meeting</Button>
          </form>
        </Card>
      </section>
    </div>
  );
}

function Row({ label, value, tags }: { label: string; value: string | null; tags?: boolean }) {
  if (!value) return null;
  if (tags) {
    return (
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {value.split(",").map((t) => (
            <Badge key={t}>{t.trim()}</Badge>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p>{value}</p>
    </div>
  );
}
