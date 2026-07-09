import { requireMember } from "@/lib/auth";
import { updateProfile } from "@/lib/actions/profile";
import { Avatar, Button, Card, SectionHeading } from "@/components/ui";

function Field({
  label,
  name,
  defaultValue,
  textarea,
}: {
  label: string;
  name: string;
  defaultValue: string;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium" htmlFor={name}>{label}</label>
      {textarea ? (
        <textarea
          id={name}
          name={name}
          defaultValue={defaultValue}
          rows={2}
          className="w-full rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:border-accent"
        />
      ) : (
        <input
          id={name}
          name={name}
          defaultValue={defaultValue}
          className="tap-target w-full rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-accent"
        />
      )}
    </div>
  );
}

export default async function MyProfilePage() {
  const member = await requireMember();

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={member.name} size={64} />
          <div>
            <h1 className="font-display text-2xl">{member.name}</h1>
            <p className="text-sm text-muted">Profile {member.profileCompletion}% complete</p>
            <div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-border">
              <div className="h-full bg-accent" style={{ width: `${member.profileCompletion}%` }} />
            </div>
          </div>
        </div>
        <form action="/api/auth/logout" method="post">
          <Button type="submit" variant="secondary" size="sm">Sign out</Button>
        </form>
      </div>

      <form action={updateProfile} className="space-y-10">
        <section className="space-y-4">
          <SectionHeading title="Identity" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" name="name" defaultValue={member.name} />
            <Field label="Title" name="title" defaultValue={member.title ?? ""} />
            <Field label="Company" name="company" defaultValue={member.company ?? ""} />
            <Field label="Company size" name="companySize" defaultValue={member.companySize ?? ""} />
            <Field label="Industry" name="industry" defaultValue={member.industry ?? ""} />
            <Field label="Location" name="location" defaultValue={member.location ?? ""} />
            <Field label="Languages" name="languages" defaultValue={member.languages ?? ""} />
            <Field label="Functional area" name="functionalArea" defaultValue={member.functionalArea ?? ""} />
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeading title="Professional" />
          <div className="grid gap-4">
            <Field label="Career highlights" name="careerHighlights" defaultValue={member.careerHighlights ?? ""} textarea />
            <Field label="Board roles" name="boardRoles" defaultValue={member.boardRoles ?? ""} />
            <Field label="Previous companies" name="previousCompanies" defaultValue={member.previousCompanies ?? ""} />
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeading title="Expertise & interests" />
          <div className="grid gap-4">
            <Field label="Expertise tags (comma separated)" name="expertiseTags" defaultValue={member.expertiseTags ?? ""} />
            <Field label="Industries known" name="industriesKnown" defaultValue={member.industriesKnown ?? ""} />
            <Field label="What I want to learn about" name="learningInterests" defaultValue={member.learningInterests ?? ""} />
            <Field label="What I'm wrestling with" name="currentChallenges" defaultValue={member.currentChallenges ?? ""} textarea />
            <Field label="Hobbies" name="hobbies" defaultValue={member.hobbies ?? ""} />
          </div>
        </section>

        <section className="space-y-3">
          <SectionHeading title="Availability" />
          <Card className="grid gap-3 p-5 sm:grid-cols-2">
            {[
              { name: "openToMentoring", label: "Open to mentoring", checked: member.openToMentoring },
              { name: "openToSpeaking", label: "Open to speaking", checked: member.openToSpeaking },
              { name: "openToIntros", label: "Open to intro requests", checked: member.openToIntros },
              { name: "openToBenchmarking", label: "Open to peer benchmarking calls", checked: member.openToBenchmarking },
            ].map((f) => (
              <label key={f.name} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={f.name} defaultChecked={f.checked} className="h-4 w-4" />
                {f.label}
              </label>
            ))}
          </Card>
        </section>

        <Button type="submit" className="w-full sm:w-auto">Save profile</Button>
      </form>
    </div>
  );
}
