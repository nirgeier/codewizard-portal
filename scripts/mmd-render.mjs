// Render the DataStore "Problem" mermaid diagram with jsdom and dump the SVG,
// so we can inspect the actual fill/text colors produced by the current theme.
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  pretendToBeVisual: true,
  url: "http://localhost",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
try {
  globalThis.navigator = dom.window.navigator;
} catch {
  /* navigator is read-only in newer Node */
}
// mermaid references the global CSSStyleSheet (constructable stylesheets)
if (typeof globalThis.CSSStyleSheet === "undefined") {
  globalThis.CSSStyleSheet = dom.window.CSSStyleSheet ?? class CSSStyleSheet {};
}
// jsdom has no SVG layout engine; stub the measurement APIs mermaid calls
const svgProto = dom.window.SVGElement.prototype;
svgProto.getBBox = function () {
  return { x: 0, y: 0, width: 120, height: 20 };
};
svgProto.getComputedTextLength = function () {
  return 120;
};

const mermaid = (await import("mermaid")).default;

const md = readFileSync("content/k8s/06-DataStore/README.md", "utf8");
const block = md.match(/```mermaid\n([\s\S]*?)```/)[1];

mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  themeVariables: {
    background: "transparent",
    // node boxes: slightly lighter than the page bg so they read as cards
    // (flowchart nodes use mainBkg/border1, not primaryColor)
    mainBkg: "#262c3a",
    border1: "#6e7681",
    primaryColor: "#262c3a",
    primaryBorderColor: "#6e7681",
    primaryTextColor: "#e6edf3",
    // edges
    lineColor: "#8b949e",
    edgeLabelBackground: "#161b22",
    // subgraph clusters
    clusterBkg: "#161b22",
    clusterBorder: "#3d444d",
    // labels & titles (title in the lab-heading orange)
    textColor: "#e6edf3",
    titleColor: "#f9b233",
    fontFamily: "Mulish, Segoe UI, Arial, sans-serif",
  },
});

try {
  const rendered = await mermaid.render("mmd-test", block);
  console.log(rendered.svg);
} catch (e) {
  console.error("RENDER FAILED:", e.message);
}