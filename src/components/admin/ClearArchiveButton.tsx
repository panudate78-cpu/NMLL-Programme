"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/**
 * Dashboard danger-zone button: full archive reset behind a typed CLEAR
 * confirmation (window.prompt — no accidental single click).
 */
export function ClearArchiveButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function clear() {
    const typed = window.prompt(
      "This permanently deletes EVERYTHING in the archive:\n\n" +
        "• all photographs, documents, stories, people, sponsors, videos\n" +
        "• all timeline entries\n" +
        "• all programmes (pages and content)\n" +
        "• all submissions in the queue\n\n" +
        "The activity log is kept. Stored files are removed too.\n\n" +
        "Type CLEAR to confirm:",
    );
    if (typed === null) return; // cancelled
    if (typed.trim() !== "CLEAR") {
      toast.error("Confirmation didn't match — nothing was deleted");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "CLEAR" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(String(data.error ?? "Request failed"));
      toast.success(`Archive cleared — ${data.total} records removed`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not clear the archive");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="destructive" size="sm" onClick={clear} disabled={busy}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
      {busy ? "Clearing…" : "Clear all test data"}
    </Button>
  );
}
