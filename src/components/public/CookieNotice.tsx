"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "nmll-cookie-notice-dismissed";
const CHANGE_EVENT = "nmll-cookie-notice-changed";

/**
 * Informational cookie notice — shown once per browser until dismissed.
 * The site sets no tracking cookies; the dismissal itself is remembered in
 * localStorage (a strictly-necessary preference, so no consent is needed).
 *
 * Visibility is read through useSyncExternalStore so SSR can render the
 * notice while a returning visitor's dismissal is applied before first paint.
 */
function subscribe(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    /* storage blocked (private mode) — keep the notice visible */
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function CookieNotice() {
  const dismissed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-navy-950/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-3.5 text-sm md:flex-row md:items-center md:justify-between">
        <p className="leading-relaxed text-white/85">
          Cookies: this site uses only essential cookies to work — no tracking or advertising
          cookies. We&apos;ll remember on this device that you&apos;ve seen this message, so we
          won&apos;t show it again.
        </p>
        <button
          type="button"
          onClick={() => {
            try {
              window.localStorage.setItem(STORAGE_KEY, "1");
            } catch {
              /* storage blocked — still hide for this visit */
            }
            window.dispatchEvent(new Event(CHANGE_EVENT));
          }}
          className="shrink-0 self-start rounded-full bg-gold px-5 py-2 text-sm font-semibold text-navy-950 transition hover:bg-gold/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:self-auto"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
