"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/home", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/directory", label: "Directory" },
  { href: "/spaces", label: "Spaces" },
  { href: "/notifications", label: "Inbox" },
];

export function MobileNav({ unread, isAdmin }: { unread: number; isAdmin: boolean }) {
  const pathname = usePathname();
  const items = isAdmin ? [...ITEMS.slice(0, 4), { href: "/admin/segments", label: "Admin" }] : ITEMS;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-6xl items-stretch justify-between px-2">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`tap-target relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium ${
                active ? "text-accent-strong" : "text-muted"
              }`}
            >
              {item.label === "Inbox" && unread > 0 && (
                <span className="absolute right-[22%] top-1 h-1.5 w-1.5 rounded-full bg-danger" />
              )}
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
