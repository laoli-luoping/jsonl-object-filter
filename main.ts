// JSON Lines in, object lines out. A line survives only when it decodes as
// strict UTF-8 and parses as a single JSON value that is an object.
// Survivors keep their exact original bytes; nothing gets reformatted,
// reordered, or re-escaped. Arrays, scalars, null, and broken lines drop.
// The answer file is written even when nothing survives: empty, not missing.
const fs = require("node:fs");
const path = require("node:path");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inName = fs.readdirSync(inDir).find((name) => name.endsWith(".in"));
const bytes = fs.readFileSync(path.join(inDir, inName));
const strictUtf8 = new TextDecoder("utf-8", { fatal: true });
const survivors = [];
let cursor = 0;

while (cursor <= bytes.length) {
  const newlineAt = bytes.indexOf(0x0a, cursor);
  const end = newlineAt === -1 ? bytes.length : newlineAt;
  const slice = bytes.subarray(cursor, end);
  cursor = end + 1;
  if (slice.length > 0) {
    let value;
    try {
      value = JSON.parse(strictUtf8.decode(slice));
    } catch {
      value = undefined;
    }
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      survivors.push(slice, Buffer.from("\n"));
    }
  }
  if (newlineAt === -1) break;
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, inName.replace(/\.in$/, ".out")),
  Buffer.concat(survivors),
);
