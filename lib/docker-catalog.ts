import { flatLabs, type FlatLab } from "@/lib/labs";

export type DockerLevel = "Basics" | "Advanced";

export const DOCKER_LEVELS: readonly DockerLevel[] = ["Basics", "Advanced"];

/**
 * Labs beyond first-container fundamentals: hardening, CI, the capstone,
 * multi-stage builds, local registries, Compose environments/fragments,
 * runtime internals, security sandboxes, cgroups, Bake, logging and
 * alternative container CLIs. Everything else is Basics.
 *
 * Matching by prefix keeps nested docs (e.g.
 * 14-LocalRegistry/AdvancedLocalRegistry) at the same level as their parent.
 */
const ADVANCED_PREFIXES = [
  "08-Image-Security",
  "09-Docker-in-CI",
  "10-Capstone",
  "13-DockerFile-MultiStage",
  "14-LocalRegistry",
  "16-DockerCompose-env",
  "17-DockerCompose-fragments",
  "18-crictl",
  "19-dive-layers",
  "20-bake",
  "21-Security-Trust",
  "22-gvisor",
  "23-Cgroup",
  "24-DockerDaemon",
  "25-Networking",
  "26-Advanced-Build",
  "27-Logging",
  "28-Dockhand",
  "29-Ctr",
  "30-Crictl",
  "31-Nerdctl",
];

export function dockerLabLevel(slug: string): DockerLevel {
  return ADVANCED_PREFIXES.some((p) => slug === p || slug.startsWith(`${p}/`))
    ? "Advanced"
    : "Basics";
}

/** All Docker lab pages split into Basics and Advanced, ordered by lab number. */
export function dockerCatalogByLevel(): Record<DockerLevel, FlatLab[]> {
  const out: Record<DockerLevel, FlatLab[]> = { Basics: [], Advanced: [] };
  for (const lab of flatLabs("docker-labs")) {
    out[dockerLabLevel(lab.slug)].push(lab);
  }
  return out;
}
