"use client";

import { useState } from "react";
import { CodeBlock } from "@/components/copilot/CodeBlock";

export function CodeTabs({
  tabs,
}: {
  tabs: { label: string; code: string; lang?: string }[];
}) {
  const [active, setActive] = useState(0);
  const current = tabs[active];
  if (!current) return null;
  return (
    <div className="code-tabs">
      <div className="code-tabs-bar" role="tablist" aria-label="Code tabs">
        {tabs.map((t, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`code-tab${i === active ? " active" : ""}`}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        <CodeBlock code={current.code} lang={current.lang} />
      </div>
    </div>
  );
}