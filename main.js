#!/usr/bin/env node
// JSON Lines in, object lines out. A line survives only when it decodes as
// strict UTF-8 and parses as a single JSON value that is an object.
// Survivors keep their exact original bytes; nothing gets reformatted,
// reordered, or re-escaped. Arrays, scalars, null, and broken lines drop.
const fs = require("node:fs");

const bytes = fs.readFileSync(process.argv[2]);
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

process.stdout.write(Buffer.concat(survivors));
