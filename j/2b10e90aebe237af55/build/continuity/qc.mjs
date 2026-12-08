import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const base = "C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/";
const strip = s => String(s).replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$1").replace(/[{}]/g, "");
const norm = s => strip(s).replace(/[～〜~]/g, "").replace(/（[^）]*）/g, "").replace(/[\s·・・、。]/g, "");

const nns = process.argv.slice(2);
if (!nns.length) { console.log("usage: node qc.mjs 02 03 ..."); process.exit(1); }
let total = 0, problems = 0;
for (const nn of nns) {
  const f = `dialogue-shorts-${nn}.js`;
  const p = base + "data/" + f;
  const brief = JSON.parse(fs.readFileSync(base + `build/continuity/brief-${nn}.json`, "utf8"));
  if (!fs.existsSync(p)) { console.log(`MISSING ${f}`); problems++; continue; }
  const sb = { DIALOGS: [] };
  try { vm.runInNewContext(fs.readFileSync(p, "utf8"), sb); }
  catch (e) { console.log(`SYNTAX ${f}: ${e.message}`); problems++; continue; }
  const errs = [];
  if (sb.DIALOGS.length !== 12) errs.push(`scenes=${sb.DIALOGS.length}`);
  const byId = new Map(sb.DIALOGS.map(d => [d.id, d]));
  for (const ep of brief.episodes) {
    const d = byId.get(ep.id);
    if (!d) { errs.push(`missing ${ep.id}`); continue; }
    total++;
    if (d.lines.length < 15 || d.lines.length > 24) errs.push(`${ep.id} lines=${d.lines.length}`);
    const items = new Set(d.lines.filter(l => l.item).map(l => norm(String(l.item).replace(/^[^·]+·\s*/, ""))));
    for (const t of ep.targets) if (!items.has(norm(t.key))) errs.push(`${ep.id} missing target ${t.kind}:${t.key}`);
    for (const l of d.lines) {
      if (!l.ko) errs.push(`${ep.id} no ko`);
      const bare = String(l.s).replace(/\[[^\]]+\]/g, "").replace(/\{[^}]*\}/g, "");
      if (/[\u4e00-\u9fff]/.test(bare)) errs.push(`${ep.id} bare kanji`);
    }
  }
  const delta = base + `build/continuity/delta-${nn}.json`;
  if (!fs.existsSync(delta)) errs.push("no delta");
  if (errs.length) { problems += errs.length; console.log(`FAIL ${f}`, errs.slice(0, 8)); }
  else console.log(`OK   ${f}`);
}
console.log(`files=${nns.length} scenes=${total} problems=${problems}`);
