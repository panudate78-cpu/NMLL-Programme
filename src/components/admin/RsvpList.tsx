"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Mail, Plus, Trash2 } from "lucide-react";

export interface RsvpRow {
  id: number;
  email: string;
  name: string;
  connections: string;
  era: string;
  groupSize: string;
  consent: number;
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
 * Admin interest list: registrations from the Contact page plus manual
 * (phone/in-person) additions, with one-click CSV export covering every
 * field for the milestone-update sends over the next 18 months.
 */
export function RsvpList({ initialRows }: { initialRows: RsvpRow[] }) {
  const router = useRouter();
  const [manualName, setManualName] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualGroupSize, setManualGroupSize] = useState("");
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
        // consent: true — the admin attests the person agreed (e.g. by phone).
        body: JSON.stringify({
          name: manualName,
          email: manualEmail,
          groupSize: manualGroupSize,
          consent: true,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not add that registration");
      setManualName("");
      setManualEmail("");
      setManualGroupSize("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add that registration");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: RsvpRow) {
    if (!confirm(`Remove ${row.name || row.email} from the list?`)) return;
    await fetch(`/api/rsvp/${row.id}`, { method: "DELETE" });
    router.refresh();
  }

  function downloadCsv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      "name,email,connection,era,estimated_attendees,registered",
      ...initialRows.map((r) =>
        [
          esc(r.name),
          esc(r.email),
          esc(r.connections),
          esc(r.era),
          esc(r.groupSize),
          esc(fmtDate(r.createdAt)),
        ].join(","),
      ),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `nmll-50th-interest-list-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const th = "px-4 py-2.5 font-semibold";
  const td = "px-4 py-2.5";
  const estimates = initialRows
    .map((row) => Number(row.groupSize))
    .filter((value) => Number.isInteger(value) && value >= 1 && value <= 100);
  const estimatedAttendance = estimates.reduce((sum, value) => sum + value, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <form onSubmit={addManual} className="flex flex-wrap items-end gap-2">
          <div>
            <label
              htmlFor="rsvp-manual-name"
              className="mb-1 block text-xs font-medium text-navy-950/60"
            >
              Add manually
            </label>
            <input
              id="rsvp-manual-name"
              type="text"
              required
              maxLength={100}
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="Name"
              className="h-9 w-40 rounded-md border border-input bg-background px-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="rsvp-manual-email"
              className="mb-1 block text-xs font-medium text-navy-950/60"
            >
              Email
            </label>
            <input
              id="rsvp-manual-email"
              type="email"
              required
              value={manualEmail}
              onChange={(e) => setManualEmail(e.target.value)}
              placeholder="someone@example.co.uk"
              className="h-9 w-56 rounded-md border border-input bg-background px-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="rsvp-manual-group"
              className="mb-1 block text-xs font-medium text-navy-950/60"
            >
              Est. people
            </label>
            <input
              id="rsvp-manual-group"
              type="number"
              min={1}
              max={100}
              step={1}
              value={manualGroupSize}
              onChange={(e) => setManualGroupSize(e.target.value)}
              placeholder="e.g. 3"
              className="h-9 w-28 rounded-md border border-input bg-background px-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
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

      <p className="rounded-lg border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-navy-950/75">
        Estimated attendance from numeric responses: <strong>{estimatedAttendance}</strong> people
        {estimates.length > 0 ? ` across ${estimates.length} registrations` : " — no numeric estimates yet"}.
        Earlier category-only answers aren&apos;t included in this total.
      </p>

      <div className="overflow-x-auto rounded-xl border border-navy-950/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-navy-950/10 bg-navy-950/5 text-xs uppercase tracking-wide text-navy-950/60">
              <th className={th}>#</th>
              <th className={th}>Name</th>
              <th className={th}>Email</th>
              <th className={th}>Connection</th>
              <th className={th}>Era</th>
              <th className={th}>Estimated people</th>
              <th className={th}>Added</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {initialRows.map((r, i) => (
              <tr key={r.id} className="border-b border-navy-950/5 last:border-0">
                <td className={`${td} text-navy-950/50`}>{i + 1}</td>
                <td className={`${td} font-medium`}>{r.name || "—"}</td>
                <td className={td}>
                  <a
                    href={`mailto:${r.email}`}
                    className="underline decoration-navy-950/20 underline-offset-2 hover:decoration-navy-950/60"
                  >
                    {r.email}
                  </a>
                </td>
                <td className={`${td} text-navy-950/70`}>{r.connections || "—"}</td>
                <td className={`${td} text-navy-950/70`}>{r.era || "—"}</td>
                <td className={`${td} text-navy-950/70`}>{r.groupSize || "—"}</td>
                <td className={`${td} whitespace-nowrap text-navy-950/60`}>{fmtDate(r.createdAt)}</td>
                <td className={`${td} text-right`}>
                  <button
                    onClick={() => remove(r)}
                    aria-label={`Remove ${r.name || r.email}`}
                    className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
            {initialRows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-navy-950/50">
                  <Mail size={20} className="mx-auto mb-2 text-navy-950/30" />
                  No registrations yet — the Register your interest page will fill this list.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
