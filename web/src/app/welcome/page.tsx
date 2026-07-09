import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { completeWelcome } from "@/lib/actions/onboarding";
import { Avatar, Button } from "@/components/ui";

export default async function WelcomePage() {
  const member = await requireMember();
  if (!member.isStaged) redirect("/home");

  return (
    <main className="flex min-h-full flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
          60-second welcome
        </p>
        <h1 className="mb-2 font-display text-3xl">Your account is already set up.</h1>
        <p className="mb-8 text-muted">
          We migrated your profile, groups, and upcoming events. Just confirm a few things and
          you&apos;re in.
        </p>

        <form action={completeWelcome} className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar name={member.name} size={56} />
            <div>
              <p className="text-sm font-medium">Confirm your photo</p>
              <p className="text-xs text-muted">You can update this anytime from your profile.</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                defaultValue={member.name}
                className="tap-target w-full rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                defaultValue={member.title ?? ""}
                className="tap-target w-full rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="company">Company</label>
              <input
                id="company"
                name="company"
                defaultValue={member.company ?? ""}
                className="tap-target w-full rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="digestFrequency">
              How often should we email your digest?
            </label>
            <select
              id="digestFrequency"
              name="digestFrequency"
              defaultValue={member.digestFrequency}
              className="tap-target w-full rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-accent"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly (recommended)</option>
              <option value="off">Off — I&apos;ll check the app</option>
            </select>
          </div>

          <label className="flex items-center gap-3 rounded-2xl border border-border p-3 text-sm">
            <input type="checkbox" name="connectCalendar" className="h-4 w-4" />
            <span>
              Connect my calendar <span className="text-muted">(optional, one tap — registrations sync automatically)</span>
            </span>
          </label>

          <Button type="submit" className="w-full">Done — take me in</Button>
        </form>
      </div>
    </main>
  );
}
