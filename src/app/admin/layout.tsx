import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";

export const metadata = {
  title: "Admin — NMLL 50th Anniversary Archive",
  robots: { index: false, follow: false },
};

/**
 * Everything under /admin is the archive management system: collections,
 * submissions moderation, programme assets and the Programme Builder.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
