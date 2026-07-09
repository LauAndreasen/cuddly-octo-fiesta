import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/db";
import { Avatar } from "@/components/ui";
import { MobileNav } from "@/components/MobileNav";

const NAV = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "events" },
  { href: "/directory", label: "Directory", icon: "directory" },
  { href: "/spaces", label: "Spaces", icon: "spaces" },
  { href: "/library", label: "Library", icon: "library" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  const unread = await db.notification.count({ where: { memberId: member.id, read: false } });
  const isAdmin = member.role === "ADMIN" || member.role === "MODERATOR";

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/home" className="font-display text-lg tracking-tight">
            The Circuit
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm font-medium text-muted transition hover:bg-background hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin/segments"
                className="rounded-full px-3 py-2 text-sm font-medium text-muted transition hover:bg-background hover:text-foreground"
              >
                Admin
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/notifications" className="relative rounded-full p-2 hover:bg-background" aria-label="Notifications">
              <BellIcon />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] font-medium text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <Link href="/profile/me" className="flex items-center gap-2">
              <Avatar name={member.name} size={32} />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10">
        {children}
      </main>

      <MobileNav unread={unread} isAdmin={isAdmin} />
    </div>
  );
}

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
