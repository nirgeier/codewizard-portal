/** Shared content model used by every CodeWizard course site. */

export interface Task {
  id: string;
  title: string;
  description: string;
  steps: string[];
  outcome: string;
  solution?: string;
}

export interface ContentBlock {
  type: "text" | "list" | "ordered" | "code" | "callout" | "table" | "mermaid" | "tabs";
  text?: string;
  items?: string[];
  code?: string;
  lang?: string;
  calloutKind?: "info" | "warn" | "success";
  headers?: string[];
  rows?: string[][];
  tabs?: { label: string; code: string; lang?: string }[];
}

export interface Lesson {
  slug: string;
  num: number;
  title: string;
  summary: string;
  goals: string[];
  level: "Beginner" | "Intermediate" | "Advanced" | "מתחילים" | "בינוני" | "מתקדם";
  tools: string;
  sections: { title: string; blocks: ContentBlock[] }[];
  tasks: Task[];
}

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}
