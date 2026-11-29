/**
 * Append one row to the decision trail.
 *
 * Usage: node scripts/log-decision.ts [ts] <phase> <decision> <why> <evidence> <result>
 *
 * The timestamp defaults to now. Cells are flattened to one line and any cell
 * a spreadsheet would read as a formula gets a leading quote.
 */
import { appendFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HEADER = "ts\tphase\tdecision\twhy\tevidence\tresult\n";
const LOG = join(import.meta.dirname, "..", "decisions.tsv");

const clean = (cell: string): string => {
  const flat = cell.replace(/[\t\r\n]+/g, " ").trim();
  return /^[=+\-@]/.test(flat) ? `'${flat}` : flat;
};

const args = process.argv.slice(2);
const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(args[0] ?? "") ? args[0]! : undefined;
const cells = iso ? args.slice(1) : args;

if (cells.length !== 5) {
  console.error("usage: node scripts/log-decision.ts [ts] <phase> <decision> <why> <evidence> <result>");
  process.exit(1);
}

const [phase, decision, why, evidence, result] = cells.map(clean);
const ts = iso ?? new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

if (!existsSync(LOG)) writeFileSync(LOG, HEADER);
appendFileSync(LOG, [ts, phase, decision, why, evidence, result].join("\t") + "\n");
console.log(`logged ${phase}`);
