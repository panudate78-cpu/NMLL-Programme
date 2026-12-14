"use client";

import { useState } from "react";

/**
 * "Notify me when the Summer 2028 date is announced" — purpose-limited email
 * capture for the anniversary event. Stores via POST /api/rsvp (honeypotted);
 * success replaces the form so the visitor knows they're on the list.
 */
export function RsvpForm() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "busy") return;
    setStatus("busy");
    setError("");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website: honeypot }),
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
        <strong className="font-semibold">You&apos;re on the list.</strong> We&apos;ll email you the
        moment the Summer 2028 date is confirmed — nothing else.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-navy-950/10 bg-white p-5">
      <h2 className="font-display text-lg font-semibold">Be first to know the date</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-navy-950/70">
        The 50th Anniversary celebration is planned for summer 2028. Leave your email and
        we&apos;ll let you know as soon as the date is confirmed — we&apos;ll only use it for
        NMLL 50th Anniversary updates, never anything else.
      </p>
      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="rsvp-email" className="sr-only">
          Email address
        </label>
        <input
          id="rsvp-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.co.uk"
          className="h-10 w-full flex-1 rounded-md border border-input bg-background px-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "busy"}
          className="h-10 shrink-0 cursor-pointer rounded-md bg-navy-950 px-5 text-sm font-semibold text-white transition hover:bg-navy-900 disabled:opacity-60"
        >
          {status === "busy" ? "Adding…" : "Notify me"}
        </button>
      </div>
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
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
