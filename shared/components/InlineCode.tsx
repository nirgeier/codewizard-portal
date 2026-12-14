import { Fragment, type ReactNode } from "react";

const CODE_PATTERN = new RegExp(
  [
    "(?:\\.[\\w-]+|[\\w@-]+)(?:\\/[\\w.*-]+)+",
    "[\\w-]+\\.(?:md|tsx?|jsx?|json|ya?ml|sh|py|cpp|hpp|h|css|html?|toml|ini|xml|txt)",
    "\\/[a-z][a-z-]*\\b",
    "--[\\w-]+",
    "@[\\w-]+",
    "[A-Z][A-Z0-9]*_[A-Z0-9_]+",
  ].join("|"),
  "g",
);

const TRAILING_PUNCTUATION = /[.,;:!?)]$/;

function highlightSegment(segment: string, segmentIndex: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of segment.matchAll(CODE_PATTERN)) {
    const index = match.index ?? 0;
    let token = match[0];
    while (TRAILING_PUNCTUATION.test(token)) token = token.slice(0, -1);
    if (token.length === 0) continue;
    if (index > last) nodes.push(segment.slice(last, index));
    nodes.push(<code key={`${segmentIndex}-${index}`}>{token}</code>);
    last = index + token.length;
  }
  if (last < segment.length) nodes.push(segment.slice(last));
  return nodes;
}

function renderPlain(segment: string, segmentIndex: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  segment.split("==").forEach((part, i) => {
    if (part.length === 0) return;
    if (i % 2 === 1) {
      nodes.push(
        <mark key={`${segmentIndex}-h${i}`} className="hl">
          {highlightSegment(part, i)}
        </mark>,
      );
    } else {
      nodes.push(
        <Fragment key={`${segmentIndex}-t${i}`}>
          {highlightSegment(part, i)}
        </Fragment>,
      );
    }
  });
  return nodes;
}

export function InlineCode({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i}>{part}</code>
        ) : (
          <Fragment key={i}>{renderPlain(part, i)}</Fragment>
        ),
      )}
    </>
  );
}
