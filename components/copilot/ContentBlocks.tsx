import type { ContentBlock } from "@/lib/copilot-course";
import Mermaid from "@/components/copilot/Mermaid";
import { CodeBlock } from "@/components/copilot/CodeBlock";
import { CodeTabs } from "@/components/copilot/CodeTabs";
import { InlineCode } from "@/components/copilot/InlineCode";

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "text":
            return (
              <p key={i}>
                <InlineCode text={b.text ?? ""} />
              </p>
            );
          case "list":
            return (
              <ul key={i}>
                {b.items!.map((it, j) => (
                  <li key={j}>
                    <InlineCode text={it} />
                  </li>
                ))}
              </ul>
            );
          case "ordered":
            return (
              <ol key={i}>
                {b.items!.map((it, j) => (
                  <li key={j}>
                    <InlineCode text={it} />
                  </li>
                ))}
              </ol>
            );
          case "code":
            return (
              <CodeBlock key={i} code={b.code ?? ""} lang={b.lang} />
            );
          case "callout":
            return (
              <div className={`callout ${b.calloutKind ?? "info"}`} key={i}>
                <InlineCode text={b.text ?? ""} />
              </div>
            );
          case "mermaid":
            return <Mermaid key={i} code={b.code!} theme="neutral" />;
          case "tabs":
            return <CodeTabs key={i} tabs={b.tabs!} />;
          case "table":
            return (
              <table className="tbl" key={i}>
                <thead>
                  <tr>
                    {b.headers!.map((h, j) => (
                      <th key={j}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows!.map((row, j) => (
                    <tr key={j}>
                      {row.map((cell, k) => (
                        <td key={k}>
                        <InlineCode text={cell} />
                      </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          default:
            return null;
        }
      })}
    </>
  );
}