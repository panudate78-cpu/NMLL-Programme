"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Mail, Plus, Trash2 } from "lucide-react";

export interface RsvpRow {
  id: number;
  email: string;
  createdAt: number;
}

function fmtDate(epoch: number) {
  return new Date(epoch * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Admin RSVP list: sign-ups from the Contact page plus manual (phone/in-person)
 * additions, with one-click CSV export for whenever the date is announced.
 */
export function RsvpList({ initialRows }: { initialRows: RsvpRow[] }) {
  const router = useRouter();
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addManual(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: manual }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not add that email");
      setManual("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add that email");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: RsvpRow) {
    if (!confirm(`Remove ${row.email} from the list?`)) return;
    await fetch(`/api/rsvp/${row.id}`, { method: "DELETE" });
    router.refresh();
  }

  function downloadCsv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      "email,registered",
      ...initialRows.map((r) => `${esc(r.email)},${esc(fmtDate(r.createdAt))}`),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `nmll-50th-rsvp-list-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <form onSubmit={addManual} className="flex flex-wrap items-end gap-2">
          <div>
            <label
              htmlFor="rsvp-manual"
              className="mb-1 block text-xs font-medium text-navy-950/60"
            >
              Add an email manually
            </label>
            <input
              id="rsvp-manual"
              type="email"
              required
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              placeholder="someone@example.co.uk"
              className="h-9 w-64 rounded-md border border-input bg-background px-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-navy-950 px-3.5 text-sm font-medium text-white hover:bg-navy-900 disabled:opacity-60"
          >
            <Plus size={14} /> Add
          </button>
        </form>
        <button
          onClick={downloadCsv}
          disabled={initialRows.length === 0}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3.5 text-sm font-medium hover:bg-accent disabled:opacity-50"
        >
          <Download size={14} /> Download CSV
        </button>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-navy-950/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-navy-950/10 bg-navy-950/5 text-xs uppercase tracking-wide text-navy-950/60">
              <th className="px-4 py-2.5 font-semibold">#</th>
              <th className="px-4 py-2.5 font-semibold">Email</th>
              <th className="px-4 py-2.5 font-semibold">Added</th>
              <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {initialRows.map((r, i) => (
              <tr key={r.id} className="border-b border-navy-950/5 last:border-0">
                <td className="px-4 py-2.5 text-navy-950/50">{i + 1}</td>
                <td className="px-4 py-2.5">
                  <a
                    href={`mailto:${r.email}`}
                    className="font-medium underline decoration-navy-950/20 underline-offset-2 hover:decoration-navy-950/60"
                  >
                    {r.email}
                  </a>
                </td>
                <td className="px-4 py-2.5 text-navy-950/60">{fmtDate(r.createdAt)}</td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    onClick={() => remove(r)}
                    aria-label={`Remove ${r.email}`}
                    className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
            {initialRows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-navy-950/50">
                  <Mail size={20} className="mx-auto mb-2 text-navy-950/30" />
                  No sign-ups yet — the Contact page box will fill this list.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
