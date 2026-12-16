"use client";

import React, { useState } from "react";

/**
 * Interactive tabs for markdown `=== "label"` groups.
 *
 * lib/md.ts preprocess emits:
 *   <div class="md-tabs">
 *     <div class="md-tab" aria-label="label 1"> ...markdown... </div>
 *     ...
 *   </div>
 * Markdown.tsx renders the wrapper through this component; each md-tab child
 * carries its label in aria-label and its rendered content as children.
 */
export function MdTabs({ children }: { children?: React.ReactNode }) {
  const tabs = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<{ children?: React.ReactNode; "aria-label"?: string }> =>
      React.isValidElement(child)
  );
  const [active, setActive] = useState(0);
  if (tabs.length === 0) return null;
  const current = tabs[Math.min(active, tabs.length - 1)];
  return (
    <div className="md-tabs">
      <div className="md-tabs-bar" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`md-tab-btn${i === active ? " active" : ""}`}
            onClick={() => setActive(i)}
          >
            {t.props["aria-label"] ?? `Tab ${i + 1}`}
          </button>
        ))}
      </div>
      <div role="tabpanel">{current.props.children}</div>
    </div>
  );
}
