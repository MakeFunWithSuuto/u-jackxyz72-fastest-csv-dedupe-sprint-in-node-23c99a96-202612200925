import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY_PROGRAM = [
  'import fs from "node:fs";',
  'fs.mkdirSync("/output", { recursive: true });',
  'for (const f of fs.readdirSync("/input")) if (f.endsWith(".in")) {',
  '  const buf = fs.readFileSync("/input/" + f), len = buf.length;',
  '  const fd = fs.openSync(`/output/${f.slice(0, -3)}.out`, "w");',
  '  try {',
  '    if (!len) continue;',
  '    const seen = new Set(), out = [];',
  '    let end = buf.indexOf(10), run = 0, n = 0;',
  '    // latin1: 1:1 raw-byte key',
  '    for (let pos = end < 0 ? len : end + 1; pos < len; pos = end + 1) {',
  '      end = buf.indexOf(10, pos); if (end < 0) end = len;',
  '      if (seen.add(buf.toString("latin1", pos, end)).size > n) {',
  '        n++; if (run < 0) run = pos;',
  '      } else if (run >= 0) {',
  '        out.push(buf.subarray(run, pos)); run = -1;',
  '        if (out.length > 511) fs.writevSync(fd, out.splice(0));',
  '      }',
  '    }',
  '    if (run >= 0) { out.push(buf.subarray(run, len)); if (buf.at(-1) !== 10) out.push(Buffer.from("\\n")); }',
  '    if (out.length) fs.writevSync(fd, out);',
  '  } finally { fs.closeSync(fd); }',
  '}',
  '',
].join("\n");

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), ENTRY_PROGRAM, "utf8");
