"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * Sponsorship enquiry — companies leave their contact details so the league
 * can phone/email them back and arrange payment directly, offline. The form
 * deliberately collects NO payment or account details: they are never
 * requested, transmitted or stored on this website.
 */
export function SponsorForm() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const form = e.currentTarget;
      const fd = new FormData(form);
      fd.set("type", "sponsor-enquiry");
      if (!fd.get("title")) fd.set("title", "Sponsorship enquiry");
      const res = await fetch("/api/submissions", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong — please try again.");
      setDone(true);
      form.reset();
      toast.success("Enquiry sent — we will be in touch to discuss sponsorship.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="py-6 text-center">
        <h2 className="font-display text-xl font-semibold">Enquiry received</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-navy-950/65">
          Thank you — someone from the league will contact you to discuss what you would like to
          give and arrange payment directly with the league.
        </p>
        <Button className="mt-5" variant="outline" onClick={() => setDone(false)}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sponsor-company">Company or organisation *</Label>
          <Input id="sponsor-company" name="title" required placeholder="Your company name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-name">Contact name *</Label>
          <Input id="sponsor-name" name="contributorName" required placeholder="Your name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-email">Email address *</Label>
          <Input
            id="sponsor-email"
            name="email"
            type="email"
            required
            placeholder="you@company.co.uk"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sponsor-phone">Phone (optional)</Label>
          <Input id="sponsor-phone" name="phone" type="tel" placeholder="07…" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="sponsor-message">What would you like to give? *</Label>
        <Textarea
          id="sponsor-message"
          name="description"
          required
          rows={5}
          placeholder="A section in the 50th Anniversary Programme, kits, equipment or another contribution — tell us a little about what you have in mind…"
        />
      </div>
      <p className="rounded-lg bg-navy-950/5 px-4 py-3 text-xs leading-relaxed text-navy-950/70">
        We will only use these details to contact you about sponsorship. No payment or account
        details are collected or stored on this website — payment is arranged directly with the
        league.
      </p>
      <Button type="submit" disabled={submitting} className="w-full md:w-auto">
        {submitting ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}
