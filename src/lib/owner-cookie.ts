/**
 * Shared name of the cookie that marks the site owner's browser.
 *
 * Set by src/proxy.ts whenever HTTP Basic auth succeeds (i.e. the owner has
 * logged into /admin), read by trackPageView() so the owner's own visits are
 * excluded from the public page-view counter.
 */
export const OWNER_COOKIE = "nmll-owner";
