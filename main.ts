// excuse-blurt-06dec — make.fun "The Excuse You Blurt Out After Wiping Production"
// Writes ONE excuse line (<=140 chars) to absolute /output/entry.txt.
// Node 22 stdlib only, no network, deterministic: the same line every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line: a developer's blurted excuse in the first second after
// wiping the production database. Opens mid-panic ("Wait —"), names the
// migration that ran against prod, the replica that went with it, and the
// 2019 backup, then twists: that ancient backup is now, technically, the
// most recent data. One sentence, no quotes, no explaining the joke.
const ENTRY =
  "Wait \u2014 that migration was pointed at prod? The replica is gone too, so technically the backup from 2019 is now our most recent data.";

// Gate: the sealed scorer accepts UTF-8 text of 1-140 characters, not
// only whitespace, and gives the entry a Valid column of 1 or 0. Count
// code points, not UTF-16 units, so the em dash counts as one character
// (132 chars / 134 bytes) and stays safely under the 140-char cap.
const chars = [...ENTRY];
if (chars.length < 1 || chars.length > 140) {
  console.error(`entry is ${chars.length} characters, must be 1-140`);
  process.exit(1);
}
if (ENTRY.trim().length === 0) {
  console.error("entry must not be only whitespace");
  process.exit(1);
}
if (ENTRY !== ENTRY.trim() || ENTRY.includes("\n") || ENTRY.includes("\r")) {
  console.error("entry must be a single line with no leading/trailing whitespace");
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read-back check: what landed on disk must be byte-identical to ENTRY,
// with no trailing newline added (the gate counts every character).
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  console.error("read-back mismatch: entry.txt does not match the entry line");
  process.exit(1);
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  console.error("read-back mismatch: entry.txt byte length differs");
  process.exit(1);
}
console.log(`wrote ${chars.length} characters to ${outPath}`);
