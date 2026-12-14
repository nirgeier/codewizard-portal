import { visit } from "unist-util-visit";

/**
 * rehype plugin: numbers the h2 headings and adds id attributes (slugified
 * text) so the table of contents can link to them. The rendered heading
 * becomes <h2 id="..."><span class="heading-num">01</span> Title</h2>,
 * styled like the TOC entries.
 */
function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-") || "section"
  );
}

export default function rehypeSlugify() {
  let count = 0;
  return (tree: unknown) => {
    count = 0;
    visit(tree as any, "element", (node: any) => {
      if (node.tagName !== "h2") return;
      count++;
      if (!node.properties) node.properties = {};
      // drop any leading numbering in the text ("01. Title" -> "Title"),
      // the heading-num badge provides the section number instead
      stripLeadingNumber(node);
      if (!node.properties.id) {
        node.properties.id = slugify(collectText(node));
      }
      // prepend the section number, like the TOC
      node.children.unshift({
        type: "element",
        tagName: "span",
        properties: { class: ["heading-num"] },
        children: [{ type: "text", value: String(count).padStart(2, "0") }],
      });
    });
  };
}

/** Remove a leading "NN." / "NN)" numbering from the heading's text nodes. */
function stripLeadingNumber(node: any) {
  for (const child of node.children ?? []) {
    if (child.type === "text" && /^\s*\d+[.)]\s*/.test(child.value)) {
      child.value = child.value.replace(/^\s*\d+[.)]\s*/, "");
      return;
    }
    if (child.type === "text") break;
  }
}

function collectText(node: any): string {
  if (node.type === "text") return node.value;
  if (Array.isArray(node.children)) return node.children.map(collectText).join("");
  return "";
}