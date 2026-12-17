"use client";

import { useState } from "react";

const CONNECTIONS = [
  "Former player",
  "Current player or parent",
  "Manager or coach",
  "Referee",
  "Committee or volunteer",
  "Supporter",
];

const ERAS = ["1978–1989", "1990–1999", "2000–2009", "2010–2019", "2020–Present"];

/**
 * "Register your interest" for the Summer 2028 anniversary — name, email, how
 * the person connects to NMLL, era involved and an optional group-size guess,
 * plus explicit consent. The copy states that registering helps plan the day
 * (enough of everything). Stores via POST /api/rsvp (honeypotted); success
 * replaces the form with thanks + a friendly photo-upload nudge.
 */
export function RsvpForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [connections, setConnections] = useState<string[]>([]);
  const [era, setEra] = useState("");
  const [groupSize, setGroupSize] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");

  function toggleConnection(value: string) {
    setConnections((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value],
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "busy") return;
    setStatus("busy");
    setError("");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          connections: connections.join(", "),
          era,
          groupSize,
          consent,
          website: honeypot,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Something went wrong — please try again.");
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong — please try again.");
    }
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className="rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-5 py-4 text-sm leading-relaxed text-navy-950"
      >
        <strong className="font-semibold">You&apos;re on the list — thank you.</strong> Your
        details help us plan the day so we have enough of everything, and we&apos;ll email you the
        moment the Summer 2028 date is confirmed. Whenever you&apos;re next up in the loft, old team
        photos are always welcome at nmllarchive.co.uk. If you no longer expect to attend, email{" "}
        <a className="underline" href="mailto:website.nmll@gmail.com?subject=Update%20my%20NMLL%2050th%20attendance%20estimate">
          website.nmll@gmail.com
        </a>{" "}
        to withdraw your attendance estimate; we&apos;ll remove it and the projected headcount will
        go down. Unsubscribing from email updates alone does not change your attendance estimate.
      </div>
    );
  }

  const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none";

  return (
    <form onSubmit={submit} className="rounded-xl border border-navy-950/10 bg-white p-5">
      <h2 className="font-display text-lg font-semibold">Register your interest</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-navy-950/90">
        The 50th Anniversary celebration is planned for summer 2028. Registering your interest
        helps us plan for the day — to make sure we have enough of everything. We&apos;ll email
        you when the date is confirmed, and we&apos;ll only use your details for NMLL 50th
        Anniversary updates.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="rsvp-name" className="mb-1 block text-xs font-medium text-navy-950/90">
            Name
          </label>
          <input
            id="rsvp-name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="rsvp-email" className="mb-1 block text-xs font-medium text-navy-950/90">
            Email address
          </label>
          <input
            id="rsvp-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.co.uk"
            className={inputClass}
          />
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="mb-1.5 text-xs font-medium text-navy-950/90">
          How are you connected to NMLL? <span className="text-navy-950/40">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {CONNECTIONS.map((c) => (
            <label key={c} className="flex cursor-pointer items-center gap-1.5 text-sm text-navy-950/90">
              <input
                type="checkbox"
                checked={connections.includes(c)}
                onChange={() => toggleConnection(c)}
                className="size-4 accent-navy-950"
              />
              {c}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="rsvp-era" className="mb-1 block min-h-10 text-xs font-medium text-navy-950/90">
            Which era were you involved?{" "}
            <span className="text-navy-950/40">(optional)</span>
          </label>
          <select
            id="rsvp-era"
            value={era}
            onChange={(e) => setEra(e.target.value)}
            className={inputClass}
          >
            <option value="">Select an era…</option>
            {ERAS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rsvp-group" className="mb-1 block min-h-10 text-xs font-medium text-navy-950/90">
            Estimated total number in your group, including you{" "}
            <span className="text-navy-950/40">(optional)</span>
          </label>
          <input
            id="rsvp-group"
            type="number"
            min={1}
            max={100}
            step={1}
            inputMode="numeric"
            value={groupSize}
            onChange={(e) => setGroupSize(e.target.value)}
            placeholder="e.g. 3"
            className={inputClass}
          />
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm leading-snug text-navy-950/90">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-navy-950"
        />
        <span>
          I agree to receive occasional email updates about the NMLL 50th Anniversary celebration
        </span>
      </label>

      {/* Honeypot — invisible to people, irresistible to bots. */}
      <input
        type="text"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {status === "error" && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "busy"}
        className="mt-4 h-10 w-full cursor-pointer rounded-md bg-navy-950 px-5 text-sm font-semibold text-white transition hover:bg-navy-900 disabled:opacity-60 sm:w-auto"
      >
        {status === "busy" ? "Registering…" : "Register my interest"}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-navy-950/75">
        You can unsubscribe from email updates using the link in any update. If you no longer expect
        to attend, email{" "}
        <a
          className="underline underline-offset-2"
          href="mailto:website.nmll@gmail.com?subject=Update%20my%20NMLL%2050th%20attendance%20estimate"
        >
          website.nmll@gmail.com
        </a>{" "}
        to withdraw your attendance estimate; we&apos;ll remove it and update the projected headcount.
        Unsubscribing from emails alone does not change that estimate.
      </p>
    </form>
  );
}
