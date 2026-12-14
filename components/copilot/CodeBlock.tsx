import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import cpp from "highlight.js/lib/languages/cpp";
import css from "highlight.js/lib/languages/css";
import diff from "highlight.js/lib/languages/diff";
import ini from "highlight.js/lib/languages/ini";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import markdown from "highlight.js/lib/languages/markdown";
import powershell from "highlight.js/lib/languages/powershell";
import python from "highlight.js/lib/languages/python";
import shell from "highlight.js/lib/languages/shell";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";
import { CopyablePre } from "@/components/CopyablePre";

const languages = {
  bash,
  cpp,
  css,
  diff,
  ini,
  javascript,
  json,
  markdown,
  powershell,
  python,
  shell,
  typescript,
  xml,
  yaml,
};

for (const [name, definition] of Object.entries(languages)) {
  hljs.registerLanguage(name, definition);
}

const ALIASES: Record<string, string> = {
  sh: "bash",
  zsh: "bash",
  console: "bash",
  ts: "typescript",
  js: "javascript",
  md: "markdown",
  yml: "yaml",
  html: "xml",
  hcl: "ini",
  toml: "ini",
};

export function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const requested = lang ? (ALIASES[lang] ?? lang) : undefined;
  const language =
    requested && hljs.getLanguage(requested) ? requested : undefined;
  const html = language
    ? hljs.highlight(code, { language, ignoreIllegals: true }).value
    : hljs.highlightAuto(code).value;
  return (
    <CopyablePre className="code-block">
      <code
        className={`hljs${language ? ` language-${language}` : ""}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </CopyablePre>
  );
}
