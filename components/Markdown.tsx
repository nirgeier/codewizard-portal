import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import { common } from "lowlight";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import { resolveLink } from "@/lib/links";
import { asset } from "@/lib/asset";
import rehypeSlugify from "@/lib/rehype-slugify";
import { CopyablePre } from "@/components/CopyablePre";
import Mermaid from "@/components/copilot/Mermaid";

/**
 * Languages for rehype-highlight: the lowlight common set plus Dockerfile,
 * which the content uses via ```dockerfile fences. Registered under both
 * spellings so "dockerfile" and "Dockerfile" fences both highlight.
 */
const highlightLanguages = {
  ...common,
  dockerfile,
  Dockerfile: dockerfile,
};

/** Flatten react children to text (for extracting mermaid source). */
function flattenText(children: React.ReactNode): string {
  if (children == null || typeof children === "boolean") return "";
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) return children.map(flattenText).join("");
  if (React.isValidElement(children)) {
    const props = children.props as { children?: React.ReactNode };
    return flattenText(props.children);
  }
  return "";
}

export function Markdown({
  body,
  coursePrefix,
  currentSlug,
}: {
  body: string;
  coursePrefix: string;
  currentSlug: string;
}) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeRaw,
          rehypeSlugify,
          [rehypeHighlight, { detect: true, languages: highlightLanguages }],
        ]}
        components={{
          pre: ({ node: _node, children, ...rest }) => {
            // ```mermaid fences render as diagrams instead of code blocks
            const code = Array.isArray(children) ? children[0] : children;
            if (React.isValidElement(code)) {
              const props = code.props as {
                className?: string | string[];
                children?: React.ReactNode;
              };
              const cls = Array.isArray(props.className)
                ? props.className.join(" ")
                : props.className ?? "";
              if (/language-mermaid/.test(cls)) {
                return <Mermaid code={flattenText(props.children)} />;
              }
            }
            return <CopyablePre {...rest}>{children}</CopyablePre>;
          },
          a: ({ href, children, ...rest }) => {
            const resolved = href ? resolveLink(href, coursePrefix, currentSlug) : href;
            const external = /^https?:/.test(resolved ?? "");
            return (
              <a
                href={resolved}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener" : undefined}
                {...rest}
              >
                {children}
              </a>
            );
          },
          img: ({ src, ...rest }) => {
            let s = typeof src === "string" ? src : "";
            s = s.replace(/^(\.\.\/)+assets\/images\//, "/assets/images/");
            return <img src={asset(s)} loading="lazy" {...rest} />;
          },
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}