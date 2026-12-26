"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  Camera,
  FolderCheck,
  LayoutDashboard,
  Library,
  Mail,
  ScrollText,
  Ticket,
  UserSquare2,
  HeartHandshake,
  FileText,
  PenTool,
  BookOpen,
  Video,
  Inbox,
} from "lucide-react";
import { GlobalSearch } from "./GlobalSearch";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

const ARCHIVE: NavItem[] = [
  { href: "/admin/archive/photos", label: "Photographs", icon: <Camera size={15} /> },
  { href: "/admin/archive/timeline", label: "Timeline", icon: <ScrollText size={15} /> },
  { href: "/admin/archive/stories", label: "Stories", icon: <HeartHandshake size={15} /> },
  { href: "/admin/archive/people", label: "People", icon: <UserSquare2 size={15} /> },
  { href: "/admin/archive/sponsors", label: "Sponsors", icon: <Ticket size={15} /> },
  { href: "/admin/archive/documents", label: "Documents", icon: <FileText size={15} /> },
  { href: "/admin/archive/videos", label: "Videos", icon: <Video size={15} /> },
];

const WEBSITE: NavItem[] = [
  { href: "/admin/gallery", label: "Gallery", icon: <Camera size={15} /> },
];

const PROGRAMME: NavItem[] = [
  { href: "/admin/programme-assets", label: "Programme Assets", icon: <FolderCheck size={15} /> },
  { href: "/admin/programme", label: "Programme Builder", icon: <PenTool size={15} /> },
];

const INTAKE: NavItem[] = [
  { href: "/admin/submissions", label: "Submissions", icon: <Inbox size={15} /> },
  { href: "/admin/rsvps", label: "RSVPs", icon: <Mail size={15} /> },
];

function NavSection({ title, items, pathname }: { title: string; items: NavItem[]; pathname: string }) {
  return (
    <div className="mb-5">
      <div className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.14em] text-white/35 uppercase">
        {title}
      </div>
      <nav className="flex flex-col gap-0.5">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
                active
                  ? "bg-white/10 text-white shadow-[inset_2px_0_0_0_#b8860b] text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white/90",
              )}
            >
              <span className={cn("shrink-0", active ? "text-gold" : "text-white/40")}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f6f8]">
      <aside className="flex w-64 shrink-0 flex-col border-r border-white/10 bg-navy-950 text-white shadow-xl">
        <Link href="/admin" className="flex items-center gap-3 border-b border-white/10 px-3 py-2">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-gold font-display text-lg font-bold text-gold">
            50
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-[13px] leading-tight font-semibold tracking-tight">
              New Malden Little League
            </div>
            <div className="truncate text-[11px] tracking-wider text-white/45 uppercase">
              Anniversary Archive
            </div>
          </div>
        </Link>

        <div className="flex-1 overflow-y-auto px-2.5 pt-4">
          <nav className="mb-5 flex flex-col gap-0.5">
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
                pathname === "/admin"
                  ? "bg-white/10 text-white shadow-[inset_2px_0_0_0_#b8860b]"
                  : "text-white/60 hover:bg-white/5 hover:text-white/90",
              )}
            >
              <span className={pathname === "/admin" ? "text-gold" : "text-white/40"}>
                <LayoutDashboard size={15} />
              </span>
              Dashboard
            </Link>
            <Link
              href="/admin/library"
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
                pathname.startsWith("/admin/library")
                  ? "bg-white/10 text-white shadow-[inset_2px_0_0_0_#b8860b]"
                  : "text-white/60 hover:bg-white/5 hover:text-white/90",
              )}
            >
              <span className={pathname.startsWith("/admin/library") ? "text-gold" : "text-white/40"}>
                <Library size={15} />
              </span>
              Search &amp; Library
            </Link>
          </nav>

          <NavSection title="Intake" items={INTAKE} pathname={pathname} />
          <NavSection title="Archive" items={ARCHIVE} pathname={pathname} />
          <NavSection title="Programme" items={PROGRAMME} pathname={pathname} />
          <NavSection title="Website" items={WEBSITE} pathname={pathname} />
        </div>

        <div className="border-t border-white/10 px-4 py-3 text-[10px] leading-relaxed text-white/35">
          <div className="flex items-center gap-1.5 font-medium text-white/55">
            <BookOpen size={11} /> Single source of truth
          </div>
          <div className="mt-1">Postgres · since 1978</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-card/80 px-6 backdrop-blur">
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            <span className="hidden md:inline">50th Anniversary Project</span>
            <span className="rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-gold-foreground uppercase">
              Est. 1978
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
