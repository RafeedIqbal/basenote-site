"use client";

import { statusPages } from "@/data/status-pages";

// Last resort when a root layout itself fails, so it supplies the whole document.
// Next.js loads this boundary with every page: it deliberately uses inline styles,
// system fonts and a plain link instead of importing the site's components.
export default function GlobalError({ retry, reset }: { error: Error & { digest?: string }; retry?: () => void; reset?: () => void }) {
  const { eyebrow, title, description, retry: retryLabel, links } = statusPages.error;
  const button = { padding: "17px 30px", border: 0, borderRadius: 2, background: "#fff", color: "#000", font: "inherit", fontSize: 14, cursor: "pointer" } as const;
  return (
    <html lang="en-GB">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", alignItems: "center", background: "#010101", color: "#fff", fontFamily: "system-ui, sans-serif", lineHeight: 1.5 }}>
        <title>{title}</title>
        <meta name="robots" content="noindex" />
        <main style={{ maxWidth: 720, padding: "48px 24px", margin: "0 auto" }}>
          <p style={{ margin: 0, color: "#979797", fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase" }}>{eyebrow}</p>
          <h1 style={{ margin: "22px 0 0", fontFamily: "Georgia, serif", fontSize: "clamp(34px, 5.6vw, 64px)", lineHeight: 1 }}>{title}</h1>
          <p style={{ margin: "22px 0 34px", color: "#c3bbb2", fontSize: 18 }}>{description}</p>
          <button type="button" style={button} onClick={() => (retry ?? reset)?.()}>{retryLabel}</button>
          {/* A full page load is the point here: the app shell has failed. */}
          <a href={links[0].href} style={{ marginLeft: 24, color: "#fff" }}>{links[0].label}</a>
        </main>
      </body>
    </html>
  );
}
