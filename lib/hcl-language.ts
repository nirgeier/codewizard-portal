/**
 * Minimal HCL language definition for highlight.js / lowlight.
 *
 * The installed highlight.js build does not ship an HCL language module,
 * and the Terraform course is full of ```hcl fences. This compact grammar
 * covers the constructs the content actually uses: comments, strings,
 * numbers, keywords, block/argument headers and interpolation markers.
 *
 * Registered in both lib/md.ts (admonition bodies) and
 * components/Markdown.tsx (the main pipeline) under the names
 * hcl/Hcl/tf/terraform. The function form is what lowlight's
 * createLowlight expects from a language definition (it binds the hljs
 * instance as the first argument, which this grammar ignores).
 */
export const hclGrammar = () => ({
  name: "HCL",
  aliases: ["hcl", "tf", "terraform"],
  case_insensitive: false,
  contains: [
    {
      className: "comment",
      begin: "#.*$",
    },
    {
      className: "comment",
      begin: "//.*$",
    },
    {
      className: "comment",
      begin: "/\\*",
      end: "\\*/",
    },
    {
      className: "string",
      begin: '"',
      end: '"',
      contains: [
        {
          className: "template-variable",
          begin: "\\$\\{",
          end: "\\}",
        },
      ],
    },
    {
      className: "number",
      begin: "\\b[0-9]+(\\.[0-9]+)?\\b",
    },
    {
      className: "keyword",
      begin:
        "\\b(terraform|resource|variable|output|locals|provider|module|data|provisioner|connection|backend|required_providers|required_version|for_each|count|depends_on|lifecycle|dynamic|content|each|true|false|null)\\b",
    },
    {
      className: "attr",
      begin: "\\b[a-z_][a-z0-9_]*(?=\\s*=)",
    },
  ],
});