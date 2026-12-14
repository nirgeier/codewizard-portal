"use client";

import { useEffect, useId, useState } from "react";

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
        if (!cancelled) setSvg(rendered.svg);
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