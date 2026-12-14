import { Fragment, type ReactNode } from "react";
import { InlineCode } from "@/components/copilot/InlineCode";
import { CodeBlock } from "@/components/copilot/CodeBlock";

/** Renders a markdown-ish solution string: paragraphs plus ``` fenced code. */
export function SolutionBody({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  const parts = text.split(/```(\w*)\n([\s\S]*?)```/g);
  // parts: [text, lang, code, text, lang, code, ...]
  for (let i = 0; i < parts.length; i += 3) {
    const para = parts[i];
    if (para && para.trim()) {
      nodes.push(
        <p key={`p${i}`}>
          <InlineCode text={para.trim()} />
        </p>,
      );
    }
    const lang = parts[i + 1];
    const code = parts[i + 2];
    if (lang !== undefined && code !== undefined) {
      nodes.push(
        <Fragment key={`c${i}`}>
          <CodeBlock code={code.replace(/\n$/, "")} lang={lang || undefined} />
        </Fragment>,
      );
    }
  }
  return <>{nodes}</>;
}