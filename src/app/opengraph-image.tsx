import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * Share card for Facebook / X / iMessage etc. — generated from the real
 * club logo and brand colours (no stock or AI imagery, per club policy).
 * File convention: Next serves this at /opengraph-image and attaches it
 * as og:image on every page automatically.
 */
export const alt = "New Malden Little League: 50th Anniversary Archive";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  // Prefer an embedded copy (works at build time and offline); fall back to
  // the live site's copy if the file isn't bundled into the function.
  let logoSrc = "https://www.nmllarchive.co.uk/nmll-league-logo.png";
  try {
    const buf = await readFile(join(process.cwd(), "public", "nmll-league-logo.png"));
    logoSrc = `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    /* use the live URL */
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0d1f33 0%, #16324f 100%)",
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        {/* Headline row: real club logo + names */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <img
            src={logoSrc}
            alt="New Malden Little League logo"
            width={180}
            height={174}
            style={{ borderRadius: 20, background: "#ffffff", padding: 8 }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                color: "#d9a94a",
                fontSize: 30,
                letterSpacing: 4,
                fontWeight: 600,
              }}
            >
              NEW MALDEN LITTLE LEAGUE
            </div>
            <div
              style={{
                color: "#ffffff",
                fontSize: 68,
                fontWeight: 700,
                lineHeight: 1.1,
                marginTop: 8,
              }}
            >
              50th Anniversary Archive
            </div>
          </div>
        </div>

        {/* Tagline + address */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ color: "#e9e5dd", fontSize: 34, lineHeight: 1.35 }}>
            Half a century of community football — photographs, stories,
            programmes and memories since 1978.
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 70,
                height: 4,
                background: "#b8860b",
                display: "flex",
              }}
            />
            <div style={{ color: "#d9a94a", fontSize: 30, fontWeight: 600 }}>
              nmllarchive.co.uk
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
