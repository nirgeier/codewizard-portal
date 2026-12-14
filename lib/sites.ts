export interface Site {
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  kicker: string;
  repo: string;
  path: string;
  accent?: string;
}

export const sites: Site[] = [
  {
    slug: "kubernetes-labs",
    name: "KubernetesLabs",
    title: "Kubernetes Labs",
    subtitle: "Hands-on labs for learning and practicing Kubernetes skills",
    description:
      "A comprehensive collection of hands-on labs designed to help you learn and master Kubernetes concepts, from basic deployments to advanced topics like Istio, ArgoCD and custom schedulers.",
    kicker: "41 labs + 8 task tracks",
    repo: "https://github.com/nirgeier/KubernetesLabs",
    path: "/kubernetes-labs",
  },
  {
    slug: "ai-course",
    name: "AI-Course-K8",
    title: "AI / MCP on Kubernetes",
    subtitle: "Mastering AI for Kubernetes: Metrics, Automation and More",
    description:
      "A 3-day, 75% hands-on course for Kubernetes developers: build MCP servers with Kagent, collect cloud-native metrics, and wire AI-driven automation into a live cluster.",
    kicker: "3 days | 75% hands-on",
    repo: "https://github.com/nirgeier/AI-Course-K8",
    path: "/ai-course",
  },
  {
    slug: "copilot-course",
    name: "Advanced GitHub Copilot",
    title: "Advanced GitHub Copilot Course",
    subtitle: "29 lessons: context engineering, agents, MCP and governance",
    description:
      "An advanced, hands-on course on GitHub Copilot as an AI engineering platform: custom instructions, prompt files, agent mode, MCP, multi-agent orchestration, hooks, and enterprise governance.",
    kicker: "29 lessons | EN + HE",
    repo: "https://github.com/nirgeier/Advanced-GitHub-Copilot-Course",
    path: "/copilot-course",
    accent: "#DC007B",
  },
];

export function getSite(slug: string): Site | undefined {
  return sites.find((s) => s.slug === slug);
}