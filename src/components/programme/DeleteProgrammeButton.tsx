"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function DeleteProgrammeButton({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function removeProgramme() {
    if (!window.confirm(`Permanently delete “${title}” and all of its pages? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/programmes/${id}`, { method: "DELETE" });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? "Could not delete programme.");
      toast.success("Programme deleted");
      router.refresh();
    } catch (error) {
      toast.error("Could not delete programme", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => void removeProgramme()} disabled={deleting}>
      {deleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
      {deleting ? "Deleting…" : "Delete"}
    </Button>
  );
}
