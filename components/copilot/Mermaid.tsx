"use client";

import { useEffect, useId, useState } from "react";

/**
 * Remove mermaid's "neo" look effects from a rendered diagram: the grey
 * node drop-shadow and the gradient node stroke. Both are applied through
 * the SVG's inline <style> (data-look="neo" rules) or a filter attribute,
 * so a plain CSS override is not enough - the rules are stripped here.
 */
export function stripMermaidEffects(svg: string): string {
  return svg
    // attribute filters: filter="url(#mmd-...-drop-shadow)"
    .replace(/ filter="url\(#mmd-[^"]*-drop-shadow[^"]*\)"/g, "")
    .replace(/ filter="url\(#mmd-[^"]*-gradient\)"/g, "")
    // inline <style> rules: the neo-look filter / gradient stroke.
    // drop-shadow(...) contains nested parens (rgba(...)), so match up to
    // the closing paren followed by the rule's semicolon.
    .replace(/filter:\s*drop-shadow\((?:[^()]|\([^()]*\))*\)\s*;/g, "")
    .replace(/stroke:\s*url\(#mmd-[^)]*-gradient\)\s*;/g, "")
    // drop the now-unused filter definitions from <defs>
    .replace(/<filter id="mmd-[^"]*"[^>]*>[\s\S]*?<\/filter>/g, "");
}

export default function Mermaid({
  code,
  theme = "dark",
}: {
  code: string;
  /** "dark" for the dark lab theme, "neutral" for the light copilot course. */
  theme?: "dark" | "neutral";
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        if (theme === "dark") {
          // light text on a transparent background for the dark site theme.
          // Palette tuned against the rendered SVG (scripts/mmd-render.mjs):
          // flowchart nodes use mainBkg/border1, clusters clusterBkg/clusterBorder.
          mermaid.initialize({
            startOnLoad: false,
            theme: "dark",
            themeVariables: {
              background: "transparent",
              // node boxes: slightly lighter than the page bg so they read as cards
              mainBkg: "#262c3a",
              border1: "#6e7681",
              primaryColor: "#262c3a",
              primaryBorderColor: "#6e7681",
              primaryTextColor: "#e6edf3",
              // edges
              lineColor: "#8b949e",
              edgeLabelBackground: "#161b22",
              // subgraph clusters
              clusterBkg: "#161b22",
              clusterBorder: "#3d444d",
              // labels & titles (title in the lab-heading orange)
              textColor: "#e6edf3",
              titleColor: "#f9b233",
              fontFamily: "Mulish, Segoe UI, Arial, sans-serif",
            },
          });
        } else {
          mermaid.initialize({ startOnLoad: false, theme: "neutral" });
        }
        const rendered = await mermaid.render(`mmd-${id}`, code);
        if (!cancelled)
          setSvg(stripMermaidEffects(rendered.svg));
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, id, theme]);

  if (svg) {
    return (
      <div
        className={`mermaid-box${theme === "dark" ? " mermaid-dark" : ""}`}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }
  if (error) {
    return (
      <pre>
        <code>{code}</code>
      </pre>
    );
  }
  return <div className="mermaid-box mermaid-loading">Loading diagram…</div>;
}