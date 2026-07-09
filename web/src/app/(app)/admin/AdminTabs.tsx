"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin/segments", label: "Segmentation" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/analytics", label: "Analytics" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 rounded-full border border-border bg-surface p-1 w-fit">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            pathname.startsWith(tab.href) ? "bg-foreground text-background" : "text-muted hover:bg-background"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
