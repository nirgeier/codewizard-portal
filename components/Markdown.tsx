import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import { common } from "lowlight";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import { hclGrammar } from "@/lib/hcl-language";
import { resolveLink } from "@/lib/links";
import { asset } from "@/lib/asset";
import rehypeSlugify from "@/lib/rehype-slugify";
import { CopyablePre } from "@/components/CopyablePre";
import { MdTabs } from "@/components/MdTabs";
import Mermaid from "@/components/copilot/Mermaid";

/**
 * Languages for rehype-highlight: the lowlight common set plus Dockerfile
 * and HCL, which the content uses via ```dockerfile / ```hcl fences.
 * Registered under both spellings so "dockerfile" and "Dockerfile" fences
 * both highlight.
 */
const highlightLanguages = {
  ...common,
  dockerfile,
  Dockerfile: dockerfile,
  hcl: hclGrammar,
  Hcl: hclGrammar,
  tf: hclGrammar,
  terraform: hclGrammar,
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
          div: ({ className, children, node: _node, ...rest }) => {
            const cls = Array.isArray(className) ? className.join(" ") : className ?? "";
            if (cls.split(/\s+/).includes("md-tabs")) {
              return <MdTabs>{children}</MdTabs>;
            }
            // Admonition card: lib/md.ts already converted the body to
            // HTML (fenced code highlighted with the same palette), so we
            // only need to add the title and pass the HTML through.
            const admTitle =
              typeof (rest as Record<string, unknown>)["data-admonition-title"] === "string"
                ? ((rest as Record<string, unknown>)["data-admonition-title"] as string)
                : undefined;
            if (admTitle !== undefined) {
              const { "data-admonition-title": _t, ...divRest } = rest as Record<string, unknown>;
              return (
                <div className={cls} {...divRest}>
                  <div className="admonition-title">{admTitle}</div>
                  <div className="admonition-body">{children}</div>
                </div>
              );
            }
            return (
              <div className={className} {...rest}>
                {children}
              </div>
            );
          },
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
          a: ({ href, children, node: _node, ...rest }) => {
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
          img: ({ src, node: _node, ...rest }) => {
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