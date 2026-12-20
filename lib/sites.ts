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
  icon?: string;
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
    icon: "/assets/icons/kubernetes.svg",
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
    icon: "/assets/icons/ai.svg",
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
    icon: "/assets/icons/githubcopilot.svg",
    accent: "#DC007B",
  },
  {
    slug: "terraform-labs",
    name: "TerraformLabs",
    title: "Terraform Labs",
    subtitle: "Infrastructure as Code, from HCL basics to the Kubernetes provider",
    description:
      "An in-depth, hands-on Terraform course: the CLI workflow, variables, state, modules and workspaces - with every hands-on lab running against a local kind cluster through the Kubernetes and Helm providers.",
    kicker: "24 labs | hands-on",
    repo: "https://github.com/nirgeier/TerraformLabs",
    path: "/terraform-labs",
    icon: "/assets/icons/terraform.svg",
  },
  {
    slug: "ai-champions",
    name: "AI Champions",
    title: "Copilot Agent Enablement",
    subtitle:
      "3-day enablement for business managers: prompting, Copilot, agents, MCP, ROI and adoption",
    description:
      "Turn AI into a practical capability: advanced prompt engineering, Microsoft 365 Copilot, Enterprise ChatGPT, GitHub Copilot, Copilot Studio agents, MCP connections, business use cases, ROI measurement and responsible AI - with guided labs and an AI Champion capstone.",
    kicker: "14 modules | 3 days | ~60% hands-on",
    repo: "https://github.com/nirgeier/CodeWizard",
    path: "/ai-champions",
    icon: "/assets/icons/githubcopilot.svg",
  },
  {
    slug: "docker-labs",
    name: "DockerLabs",
    title: "Docker Labs",
    subtitle: "Containers from first image to production-ready composition",
    description:
      "A hands-on Docker course: images and containers, writing efficient Dockerfiles, volumes and networks, multi-service composition with Docker Compose, registries, security hardening and a full capstone stack.",
    kicker: "10 labs | hands-on",
    repo: "https://github.com/nirgeier/DockerLabs",
    path: "/docker-labs",
    icon: "/assets/icons/docker.svg",
  },
  {
    slug: "ansible-labs",
    name: "AnsibleLabs",
    title: "Ansible Labs",
    subtitle: "Configuration management and automation, from ad-hoc to roles",
    description:
      "A hands-on Ansible course: inventories, ad-hoc commands, playbooks with variables and loops, templates and handlers, reusable roles, Vault secrets, dynamic inventory and a capstone automation project.",
    kicker: "10 labs | hands-on",
    repo: "https://github.com/nirgeier/AnsibleLabs",
    path: "/ansible-labs",
    icon: "/assets/icons/ansible.svg",
  },
  {
    slug: "claude-labs",
    name: "Claude Labs",
    title: "Claude Labs",
    subtitle: "Working with Claude: prompting, Claude Code, the API and MCP",
    description:
      "A hands-on course on Claude: effective prompting, Projects and knowledge, Claude Code for development, the Anthropic API, building MCP servers, agent tool use and production patterns.",
    kicker: "10 lessons | hands-on",
    repo: "https://github.com/nirgeier/ClaudeCodeLab",
    path: "/claude-labs",
    icon: "/assets/icons/claude.svg",
  },
  {
    slug: "n8n-labs",
    name: "n8n Labs",
    title: "n8n Labs",
    subtitle: "Workflow automation: nodes, webhooks, AI and production patterns",
    description:
      "A hands-on n8n course: installing and running workflows, nodes and triggers, data flow and expressions, HTTP integrations, databases, AI nodes, error handling and deploying automations to production.",
    kicker: "10 workflows | hands-on",
    repo: "https://github.com/nirgeier/n8nLabs",
    path: "/n8n-labs",
    icon: "/assets/icons/n8n.svg",
  },
  {
    slug: "jenkins-labs",
    name: "JenkinsLabs",
    title: "Jenkins Labs",
    subtitle: "CI/CD with Jenkins: from a Docker install to shared libraries",
    description:
      "A hands-on Jenkins course: run Jenkins in Docker, configure it as code, drive it from the CLI, build jobs and pipelines, add SonarQube quality gates and package reusable shared libraries.",
    kicker: "6 labs | hands-on",
    repo: "https://github.com/nirgeier/JenkinsLabs",
    path: "/jenkins-labs",
  },
  {
    slug: "argocd-labs",
    name: "ArgoCDLabs",
    title: "Argo CD Labs",
    subtitle: "GitOps with Argo CD: from installation to progressive delivery",
    description:
      "A hands-on Argo CD course: install on kind, define apps and sync policies, roll back, manage multi-cluster and app-of-apps layouts, Helm and Kustomize, RBAC, SSO, secrets, the image updater, monitoring, disaster recovery, multi-tenancy, ApplicationSets and progressive delivery.",
    kicker: "26 labs | hands-on",
    repo: "https://github.com/nirgeier/ArgoCDLabs",
    path: "/argocd-labs",
  },
  {
    slug: "github-actions-labs",
    name: "GithubActionsLabs",
    title: "GitHub Actions Labs",
    subtitle: "CI/CD on GitHub: workflows, runners, security and releases",
    description:
      "A hands-on GitHub Actions course: workflow syntax, triggers, runners, expressions and matrices, artifacts and caching, services, reusable workflows and custom actions, permissions and OIDC, environments, concurrency, Dependabot, packages, full CI/CD pipelines, branch protection, code scanning, self-hosted runners and advanced patterns.",
    kicker: "31 labs | hands-on",
    repo: "https://github.com/nirgeier/GithubActionsLabs",
    path: "/github-actions-labs",
  },
];

export function getSite(slug: string): Site | undefined {
  return sites.find((s) => s.slug === slug);
}