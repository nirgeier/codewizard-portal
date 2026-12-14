import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { CodeBlock } from "./CodeBlock";
import Mermaid from "./Mermaid";

/**
 * Renders a markdown string with the shared design system.
 * Fenced code goes through the shared CodeBlock (highlight.js + site palette),
 * mermaid fences render as diagrams, tables get the .tbl style and links can
 * be rewritten per site with resolveHref.
 */
export function MarkdownBlock({
  children,
  resolveHref,
  imageBase = "/assets/images/",
}: {
  children: string;
  resolveHref?: (href: string) => string;
  imageBase?: string;
}) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          a: ({ href, children: linkChildren, ...rest }) => {
            const resolved = href && resolveHref ? resolveHref(href) : href;
            const external = /^https?:/.test(resolved ?? "");
            return (
              <a
                href={resolved}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener" : undefined}
                {...rest}
              >
                {linkChildren}
              </a>
            );
          },
          img: ({ src, alt, ...rest }) => {
            let s = typeof src === "string" ? src : "";
            s = s
              .replace(/^(\.\.\/)+assets\/images\//, imageBase)
              .replace(/^assets\/images\//, imageBase);
            return <img src={s} alt={alt ?? ""} loading="lazy" {...rest} />;
          },
          table: ({ children: rows }) => (
            <div className="table-wrap">
              <table className="tbl">{rows}</table>
            </div>
          ),
          pre: ({ children: preChildren }) => {
            const child = Array.isArray(preChildren) ? preChildren[0] : preChildren;
            const props =
              (child as { props?: { className?: string; children?: unknown } })?.props ?? {};
            const className: string = props.className ?? "";
            const lang = /language-([\w-]+)/.exec(className)?.[1];
            const code = String(props.children ?? "").replace(/\n$/, "");
            if (!lang) {
              return (
                <pre>
                  {preChildren}
                </pre>
              );
            }
            if (lang === "mermaid") return <Mermaid code={code} />;
            return <CodeBlock code={code} lang={lang} />;
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
