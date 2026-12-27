#!/usr/bin/env node
// JSONL object filter: keep only lines that parse (RFC 8259) as a single
// JSON value whose top level is an object. Original bytes out, unchanged.
const { readFileSync } = require("node:fs");

const data = readFileSync(process.argv[2]);
const decoder = new TextDecoder("utf-8", { fatal: true });
const out = [];
let start = 0;
for (let i = 0; i <= data.length; i++) {
  if (i !== data.length && data[i] !== 0x0a) continue;
  const line = data.subarray(start, i);
  start = i + 1;
  if (line.length === 0) continue;
  let text;
  try {
    text = decoder.decode(line);
  } catch {
    continue; // invalid UTF-8 is not valid JSON text
  }
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    continue;
  }
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    out.push(line, Buffer.from("\n"));
  }
}
process.stdout.write(Buffer.concat(out));
