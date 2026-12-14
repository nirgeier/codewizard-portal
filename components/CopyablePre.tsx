"use client";

import { useRef, useState } from "react";

/**
 * <pre> with a copy-to-clipboard button in the corner. Reads the rendered
 * text from the DOM, so it works with highlighted (rehype-highlight /
 * highlight.js) code blocks.
 */
export function CopyablePre({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLPreElement>) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = () => {
    const text = ref.current?.innerText ?? "";
    if (!text) return;
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {
        /* clipboard unavailable (e.g. non-secure context) */
      });
  };

  return (
    <div className="code-wrap">
      <button
        type="button"
        className={`copy-btn copy-btn-left${copied ? " is-copied" : ""}`}
        onClick={copy}
        aria-label={copied ? "Code copied" : "Copy code to clipboard"}
      >
        {copied ? "✓ Copied" : "Copy"}
      </button>
      <button
        type="button"
        className={`copy-btn copy-btn-right${copied ? " is-copied" : ""}`}
        onClick={copy}
        aria-label={copied ? "Code copied" : "Copy code to clipboard"}
      >
        {copied ? "✓ Copied" : "Copy"}
      </button>
      <pre ref={ref} className={className} {...rest}>
        {children}
      </pre>
    </div>
  );
}