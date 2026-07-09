"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar, Button } from "@/components/ui";

type DemoMember = {
  id: string;
  name: string;
  title: string | null;
  role: string;
  isStaged: boolean;
  blurb: string;
};

export function LoginForm({ demoMembers }: { demoMembers: DemoMember[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [firstName, setFirstName] = useState("");
  const [demoBusy, setDemoBusy] = useState<string | null>(null);

  async function requestLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const res = await fetch("/api/auth/request-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus("error");
      setError(data.error ?? "Something went wrong.");
      return;
    }
    setLink(data.link);
    setFirstName(data.name);
    setStatus("sent");
  }

  async function demoLogin(memberId: string) {
    setDemoBusy(memberId);
    const res = await fetch("/api/auth/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId }),
    });
    const data = await res.json();
    if (res.ok) {
      router.push(data.destination);
      router.refresh();
    } else {
      setDemoBusy(null);
    }
  }

  return (
    <div className="grid w-full max-w-5xl gap-8 md:grid-cols-2">
      <div className="flex flex-col justify-center gap-6">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">The Circuit — Beta</p>
          <h1 className="font-display text-4xl leading-tight">
            Your private clubhouse for peer CXOs.
          </h1>
          <p className="mt-3 max-w-sm text-muted">
            Concierge, not cafeteria. Sign in to see what&apos;s relevant to you — nothing to hunt for.
          </p>
        </div>

        <form onSubmit={requestLink} className="space-y-3">
          <label className="block text-sm font-medium" htmlFor="email">
            Work email
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="tap-target w-full min-w-0 rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-accent"
            />
            <Button type="submit" disabled={status === "sending"} className="shrink-0">
              {status === "sending" ? "Sending…" : "Send magic link"}
            </Button>
          </div>
          {status === "error" && <p className="text-sm text-danger">{error}</p>}
        </form>

        {status === "sent" && (
          <div className="rounded-2xl border border-accent-soft bg-accent-soft/60 p-4 text-sm">
            <p className="font-medium">Check your email, {firstName}.</p>
            <p className="mt-1 text-muted">
              We&apos;ve sent a one-tap sign-in link. For this beta, since there&apos;s no real inbox
              connected, you can open it directly:
            </p>
            <a href={link} className="mt-2 inline-block break-all text-accent-strong underline">
              Open magic link →
            </a>
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center">
        <div className="rounded-3xl border border-border bg-surface p-5">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Demo shortcuts</p>
          <p className="mb-4 text-sm text-muted">
            Reviewing the beta? Jump in as one of these seeded members — this replaces clicking a
            real magic link.
          </p>
          <div className="space-y-2">
            {demoMembers.map((m) => (
              <button
                key={m.id}
                onClick={() => demoLogin(m.id)}
                disabled={demoBusy !== null}
                className="tap-target flex w-full items-center gap-3 rounded-2xl border border-border p-3 text-left transition hover:border-muted-soft disabled:opacity-50"
              >
                <Avatar name={m.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="truncate text-xs text-muted">{m.blurb}</p>
                </div>
                <span className="shrink-0 text-xs text-muted">
                  {demoBusy === m.id ? "Signing in…" : "Sign in →"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
