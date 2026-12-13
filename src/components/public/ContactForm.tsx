"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const form = e.currentTarget;
      const fd = new FormData(form);
      fd.set("type", "contact");
      if (!fd.get("title")) fd.set("title", "Contact message");
      const res = await fetch("/api/submissions", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong — please try again.");
      setDone(true);
      form.reset();
      toast.success("Message sent — we will get back to you soon.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="py-6 text-center">
        <h2 className="font-display text-xl font-semibold">Message sent</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-navy-950/65">
          Thanks for getting in touch. A member of the archive team will reply by email.
        </p>
        <Button className="mt-5" variant="outline" onClick={() => setDone(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Your name</Label>
          <Input id="contact-name" name="contributorName" required placeholder="Name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email address *</Label>
          <Input id="contact-email" name="email" type="email" required placeholder="you@example.co.uk" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-subject">Subject</Label>
        <Input id="contact-subject" name="title" placeholder="What is your message about?" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message *</Label>
        <Textarea id="contact-message" name="description" required rows={6} placeholder="Your message…" />
      </div>
      <Button type="submit" disabled={submitting} className="w-full md:w-auto">
        {submitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
