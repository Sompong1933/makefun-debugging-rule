// The One-Sentence Debugging Rule — make.fun text entry.
// Writes a single validated debugging rule (<=200 chars) to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "If it works locally but dies in prod, diff the lockfile before the code: the dependency that silently upgraded between your laptop and the server is the bug \u2014 pin it, redeploy, move on.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output/entry.txt".replace(/\/entry\.txt$/, "");
const outFile = join(outDir, "entry.txt");

// UTF-8 round-trip guard: encode/decode must be lossless, and the
// entry must contain no replacement characters or lone surrogates.
const roundTrip = Buffer.from(ENTRY, "utf8").toString("utf8");
if (roundTrip !== ENTRY) throw new Error("entry is not valid UTF-8 round-trip");
if (ENTRY.includes("\uFFFD")) throw new Error("entry contains U+FFFD replacement character");
if (/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(ENTRY)) {
  throw new Error("entry contains a lone surrogate");
}

// Validation: non-empty, single line, 1-200 chars.
if (ENTRY.length === 0) throw new Error("entry is empty");
if (ENTRY.length > 200) throw new Error(`entry too long: ${ENTRY.length} chars`);
if (/[\r\n]/.test(ENTRY)) throw new Error("entry must be a single line");

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, ENTRY, "utf8");

// Read-back assert: the file must be byte-identical to what we wrote.
const readBack = readFileSync(outFile, "utf8");
if (readBack !== ENTRY) throw new Error("read-back mismatch: entry.txt differs from ENTRY");
console.log(`Wrote ${ENTRY.length}-char entry to ${outFile}`);
