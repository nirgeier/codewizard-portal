"use client";

import { useEffect, useId, useState } from "react";

export default function Mermaid({ code }: { code: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({ startOnLoad: false, theme: "neutral" });
        const rendered = await mermaid.render(`mmd-${id}`, code);
        if (!cancelled) setSvg(rendered.svg);
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, id]);

  if (svg) {
    return (
      <div
        className="mermaid-box"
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