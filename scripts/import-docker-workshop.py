#!/usr/bin/env python3
"""Import the Docker Workshop labs into this portal's Docker course.

Appends the exact lab catalog of https://docker.codewizard.co.il/ (the
nirgeier/Docker-Workshop repository): the 22 numbered labs in Labs/ plus
the 5 task collections in Labs/Tasks/, numbered 11-37 so the 10 core
DockerLabs (01-10) from https://devops-labs.codewizard.co.il/docker-labs
stay at their original URLs. Only folders listed in the manifest are
replaced on re-run.

Conversions:
  - YAML frontmatter is dropped
  - the H1 "Lab NNN - Title" prefix is removed (the portal numbers labs itself)
  - local image paths become ../assets/images/ (images live in public/assets/images/)
  - in-page anchor links are remapped to the portal heading ids
  - links to non-markdown files point at the Docker-Workshop GitHub repository

Generated folders are recorded in content/docker/.docker-workshop-manifest.json
so a re-run replaces exactly what it created before.

Usage:
  scripts/import-docker-workshop.py                 # apply
  scripts/import-docker-workshop.py --dry-run       # report only
  scripts/import-docker-workshop.py --source <checkout> --dest <repo>
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

START_NUMBER = 11
MANIFEST = ".docker-workshop-manifest.json"
GITHUB_REPO = "https://github.com/nirgeier/Docker-Workshop"
GITHUB_BRANCH = "main"


def strip_frontmatter(lines: list[str]) -> list[str]:
    if not lines or lines[0].strip() != "---":
        return lines
    for i in range(1, min(len(lines), 16)):
        if lines[i].strip() == "---":
            block = lines[1:i]
            if any(re.match(r"^\w[\w-]*\s*:", b) for b in block):
                return lines[i + 1:]
            return lines
    return lines


def is_fence(line: str) -> bool:
    return re.match(r"^\s*(```|~~~)", line) is not None


def strip_html_comments(text: str) -> str:
    return re.sub(r"<!--.*?-->", "", text).strip()


def headings_outside_fences(lines: list[str]) -> list[tuple[int, str]]:
    out: list[tuple[int, str]] = []
    in_fence = False
    for line in lines:
        if is_fence(line):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        m = re.match(r"^(#{1,6})\s+(.*)$", line)
        if m:
            out.append((len(m.group(1)), strip_html_comments(m.group(2)).strip()))
    return out


def github_anchor(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE)
    return re.sub(r"\s+", "-", s)


def portal_anchor(text: str) -> str:
    s = re.sub(r"^\s*\d+[.)]\s*", "", text).strip().lower()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE).replace("_", "")
    return re.sub(r"\s+", "-", s) or "section"


def build_anchor_map(lines: list[str]) -> dict[str, str]:
    mapping: dict[str, str] = {}
    for level, text in headings_outside_fences(lines):
        if level == 2:
            mapping[github_anchor(text)] = portal_anchor(text)
    return mapping


def clean_h1(text: str) -> str:
    text = strip_html_comments(text)
    text = re.sub(r"^Lab\s+\d+\s*[-:]\s*", "", text)
    text = re.sub(r"^\d+\s*[-:]\s*", "", text)
    return text.strip()


LINK_RE = re.compile(r"(!?)\[([^\]]*)\]\(([^)\s]+)\)")


def convert_markdown(raw: str, source_rel_dir: str) -> str:
    lines = strip_frontmatter(raw.splitlines())
    anchor_map = build_anchor_map(lines)

    def repl(m: re.Match[str]) -> str:
        bang, label, target = m.group(1), m.group(2), m.group(3)
        if target.startswith("#"):
            return f"{bang}[{label}](#{anchor_map.get(target[1:], target[1:])})"
        if re.match(r"^[a-z]+:", target):
            return m.group(0)
        if bang:  # image: normalize every local image path to portal assets
            base = re.sub(r"^(?:\.\./|\./|assets/images/|resources/)+", "", target)
            return f"{bang}[{label}](../assets/images/{base})"
        if target.endswith(".md") or target.endswith("/"):
            return m.group(0)
        url = f"{GITHUB_REPO}/blob/{GITHUB_BRANCH}/Labs/{source_rel_dir}/{target}"
        return f"{bang}[{label}]({url})"

    out: list[str] = []
    in_fence = False
    h1_done = False
    for line in lines:
        if is_fence(line):
            in_fence = not in_fence
            out.append(line)
            continue
        if not in_fence:
            if not h1_done:
                m = re.match(r"^#\s+(.*)$", line)
                if m:
                    out.append(f"# {clean_h1(m.group(1))}")
                    h1_done = True
                    continue
            line = LINK_RE.sub(repl, line)
        out.append(line)
    return "\n".join(out).strip("\n") + "\n"


def slug_dir(name: str) -> str:
    name = re.sub(r"^\d+\s*-\s*", "", name)
    name = name.replace("&", "-")
    name = re.sub(r"[^\w-]+", "-", name, flags=re.UNICODE)
    return re.sub(r"-{2,}", "-", name).strip("-") or "lab"


def lab_number(name: str) -> int:
    m = re.match(r"^(\d+)", name)
    return int(m.group(1)) if m else 10**9


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--source", default="/Users/nirg/repositories/CodeWizard/CodeWizard-Academy/vercel/Docker-Workshop")
    ap.add_argument("--dest", default=str(Path(__file__).resolve().parent.parent))
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    src_labs = Path(args.source) / "Labs"
    dest = Path(args.dest) / "content" / "docker"
    if not src_labs.is_dir():
        print(f"error: {src_labs} not found", file=sys.stderr)
        return 1
    if not dest.is_dir():
        print(f"error: {dest} not found", file=sys.stderr)
        return 1

    top = sorted(
        (d for d in src_labs.iterdir() if d.is_dir() and re.match(r"^\d{3}-", d.name)),
        key=lambda d: (lab_number(d.name), d.name),
    )
    tasks = src_labs / "Tasks"
    task_dirs = sorted((d for d in tasks.iterdir() if d.is_dir()), key=lambda d: d.name) if tasks.is_dir() else []

    units: list[tuple[str, Path, list[Path]]] = []
    for d in top:
        units.append((d.name, d, sorted(p.relative_to(d) for p in d.rglob("*.md"))))
    for d in task_dirs:
        units.append((f"Tasks/{d.name}", d, sorted(p.relative_to(d) for p in d.rglob("*.md"))))

    plan: list[tuple[str, Path, list[Path], str]] = []
    num = START_NUMBER
    for name, path, mds in units:
        plan.append((name, path, mds, f"{num:02d}-{slug_dir(name.split('/')[-1])}"))
        num += 1

    print(f"Docker Workshop: {len(plan)} folders, {sum(len(m) for _, _, m, _ in plan)} markdown pages")
    for name, _, mds, folder in plan:
        print(f"  {name:32s} -> {folder}/" + (f"  (+{len(mds) - 1} nested)" if len(mds) > 1 else ""))
    if args.dry_run:
        return 0

    manifest_path = dest / MANIFEST
    old = json.loads(manifest_path.read_text()) if manifest_path.exists() else {"generated": []}
    for folder in old.get("generated", []):
        target = dest / folder
        if target.is_dir() and target.parent == dest:
            shutil.rmtree(target)

    generated: list[str] = []
    for name, path, mds, folder in plan:
        out_dir = dest / folder
        for rel in mds:
            raw = (path / rel).read_text(encoding="utf-8")
            source_rel_dir = str(Path(name) / rel.parent) if str(rel.parent) != "." else name
            converted = convert_markdown(raw, source_rel_dir)
            target = out_dir / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(converted, encoding="utf-8")
        generated.append(folder)

    manifest_path.write_text(json.dumps({"generated": generated}, indent=2) + "\n")
    print(f"done: {len(generated)} folders")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
