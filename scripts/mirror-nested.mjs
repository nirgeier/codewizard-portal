// Mirror %2F-encoded export files to decoded nested paths so plain static
// servers (next start alternative, `serve`, etc.) resolve nested course pages.
// Vercel already decodes these, but mirroring is harmless and makes local
// testing match production URLs.
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");

let count = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.includes("%2F")) {
      const decoded = path.join(dir, decodeURIComponent(entry.name));
      fs.mkdirSync(path.dirname(decoded), { recursive: true });
      fs.copyFileSync(full, decoded);
      count++;
    }
  }
}

if (fs.existsSync(OUT)) {
  walk(OUT);
}
console.log(`mirrored ${count} nested pages`);