"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";

type Filters = { q?: string; fn?: string; region?: string; industry?: string; openTo?: string };

const OPEN_TO = [
  { key: "mentoring", label: "Open to mentoring" },
  { key: "speaking", label: "Open to speaking" },
  { key: "intros", label: "Open to intros" },
  { key: "benchmarking", label: "Open to benchmarking" },
];

export function SearchBar({
  functions,
  regions,
  industries,
  current,
}: {
  functions: string[];
  regions: string[];
  industries: string[];
  current: Filters;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(current.q ?? "");
  const [, startTransition] = useTransition();

  function apply(next: Partial<Filters>) {
    const params = new URLSearchParams(searchParams.toString());
    const merged = { ...current, ...next };
    (["q", "fn", "region", "industry", "openTo"] as const).forEach((key) => {
      const value = merged[key];
      if (value) params.set(key, value);
      else params.delete(key);
    });
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  function toggle(key: keyof Filters, value: string) {
    apply({ [key]: current[key] === value ? undefined : value });
  }

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply({ q });
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder='Try "CFOs in retail interested in AI, Nordics"'
          className="tap-target w-full rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-accent"
        />
      </form>

      <div className="flex flex-wrap gap-2">
        {functions.map((f) => (
          <Chip key={f} active={current.fn === f} onClick={() => toggle("fn", f)}>
            {f}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {regions.map((r) => (
          <Chip key={r} active={current.region === r} onClick={() => toggle("region", r)}>
            {r}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {industries.map((i) => (
          <Chip key={i} active={current.industry === i} onClick={() => toggle("industry", i)}>
            {i}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {OPEN_TO.map((o) => (
          <Chip key={o.key} active={current.openTo === o.key} onClick={() => toggle("openTo", o.key)}>
            {o.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "border-transparent bg-foreground text-background"
          : "border-border bg-surface text-muted hover:border-muted-soft"
      }`}
    >
      {children}
    </button>
  );
}
