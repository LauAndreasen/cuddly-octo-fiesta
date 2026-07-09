"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Filters = { format?: string; topic?: string; region?: string; scope?: string };

const FORMATS = ["IN_PERSON", "VIRTUAL", "HYBRID"];

export function FilterBar({ topics, current }: { topics: string[]; current: Filters }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function apply(next: Partial<Filters>) {
    const params = new URLSearchParams(searchParams.toString());
    const merged = { ...current, ...next };
    (["format", "topic", "region", "scope"] as const).forEach((key) => {
      const value = merged[key];
      if (value) params.set(key, value);
      else params.delete(key);
    });
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Chip active={current.scope !== "all"} onClick={() => apply({ scope: undefined })}>
          For you
        </Chip>
        <Chip active={current.scope === "all"} onClick={() => apply({ scope: "all" })}>
          Show all open events
        </Chip>
      </div>
      <div className="flex flex-wrap gap-2">
        {FORMATS.map((f) => (
          <Chip key={f} active={current.format === f} onClick={() => apply({ format: current.format === f ? undefined : f })}>
            {f.replace("_", " ").toLowerCase()}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {topics.map((t) => (
          <Chip key={t} active={current.topic === t} onClick={() => apply({ topic: current.topic === t ? undefined : t })}>
            {t}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function Chip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active ? "border-transparent bg-foreground text-background" : "border-border bg-surface text-muted hover:border-muted-soft"
      }`}
    >
      {children}
    </button>
  );
}
