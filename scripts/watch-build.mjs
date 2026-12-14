// Dev watcher: rebuilds the static export whenever source files change
// (nodemon-style for the Next.js export). Serve out/ separately with
// scripts/serve-out.cjs - it reads from disk per request, so a rebuild is
// picked up immediately without restarting the server.
//
// Usage: npm run watch   (watches content/, app/, components/, lib/, shared/)
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");

const WATCH_DIRS = ["content", "app", "components", "lib", "shared"];
const DEBOUNCE_MS = 400;

let building = false;
let queued = false;
let timer = null;

function log(msg) {
  console.log(`[watch] ${new Date().toLocaleTimeString()} ${msg}`);
}

function runBuild() {
  if (building) {
    queued = true;
    return;
  }
  building = true;
  log("building...");
  const child = spawn("npm", ["run", "build"], {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  child.on("exit", (code) => {
    building = false;
    log(code === 0 ? "build ok" : `build FAILED (exit ${code})`);
    if (queued) {
      queued = false;
      runBuild();
    }
  });
}

function schedule() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(runBuild, DEBOUNCE_MS);
}

// Initial build so out/ is fresh before serving.
runBuild();

let watchers = 0;
for (const dir of WATCH_DIRS) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) continue;
  try {
    fs.watch(abs, { recursive: true }, (_event, filename) => {
      if (filename && String(filename).includes(".next")) return;
      schedule();
    });
    watchers++;
  } catch {
    // recursive watch unsupported -> fall back to polling
  }
}

if (watchers === 0) {
  log("fs.watch unavailable; falling back to 2s polling");
  let snapshot = snapshotFiles();
  setInterval(() => {
    const now = snapshotFiles();
    if (now !== snapshot) {
      snapshot = now;
      schedule();
    }
  }, 2000);
} else {
  log(`watching ${watchers} dirs (${WATCH_DIRS.join(", ")})`);
}

function snapshotFiles() {
  let acc = "";
  for (const dir of WATCH_DIRS) {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, e.name);
        if (e.isDirectory()) walk(full);
        else {
          try {
            acc += `${full}:${fs.statSync(full).mtimeMs};`;
          } catch {
            /* ignore */
          }
        }
      }
    };
    walk(abs);
  }
  return acc;
}