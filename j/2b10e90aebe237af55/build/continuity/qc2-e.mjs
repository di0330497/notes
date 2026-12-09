import fs from "node:fs";
import vm from "node:vm";
const base = "C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/";
const strip = s => String(s).replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$1").replace(/[{}]/g, "");
const norm = s => strip(s).replace(/[～〜~]/g, "").replace(/（[^）]*）/g, "").replace(/[\s·・・、。]/g, "");
const nns = process.argv.slice(2);
if (!nns.length) { console.log("usage: node qc2-e.mjs 01 02 ..."); process.exit(1); }
let total = 0, problems = 0;
for (const nn of nns) {
  const f = `dialogue-lessons-${nn}.js`;
  const p = base + "data/" + f;
  const brief = JSON.parse(fs.readFileSync(base + `build/continuity/brief2-e${nn}.json`, "utf8"));
  const pool = new Set(brief.pool.map(x => x.kind + "\0" + norm(x.key)));
  if (!fs.existsSync(p)) { console.log(`MISSING ${f}`); problems++; continue; }
  const sb = { DIALOGS: [] };
  try { vm.runInNewContext(fs.readFileSync(p, "utf8"), sb); }
  catch (e) { console.log(`SYNTAX ${f}: ${e.message}`); problems++; continue; }
  const errs = [];
  if (sb.DIALOGS.length !== brief.episodes.length) errs.push(`scenes=${sb.DIALOGS.length}/${brief.episodes.length}`);
  for (const d of sb.DIALOGS) {
    total++;
    const items = d.lines.filter(l => l.item);
    if (d.lines.length < 15 || d.lines.length > 24) errs.push(`${d.id} lines=${d.lines.length}`);
    if (items.length < 2 || items.length > 5) errs.push(`${d.id} items=${items.length}`);
    for (const l of items) {
      const m = String(l.item).match(/^([^ ·]+)\s*·\s*(.+)$/);
      if (!m) { errs.push(`${d.id} bad item`); continue; }
      if (m[1] === "한자") errs.push(`${d.id} kanji target`);
      if (!pool.has(m[1] + "\0" + norm(m[2]))) errs.push(`${d.id} out-of-pool ${m[1]}:${strip(m[2])}`);
    }
    for (const l of d.lines) {
      if (!l.ko) errs.push(`${d.id} no ko`);
      const bare = String(l.s).replace(/\[[^\]]+\]/g, "").replace(/\{[^}]*\}/g, "");
      if (/[\u4e00-\u9fff]/.test(bare)) errs.push(`${d.id} bare kanji`);
    }
  }
  const dp = base + `build/continuity/delta2-e${nn}.json`;
  if (!fs.existsSync(dp)) errs.push("no delta");
  else { const dl = JSON.parse(fs.readFileSync(dp, "utf8")); if (!Array.isArray(dl.events) || !dl.events.length) errs.push("delta events empty"); }
  if (errs.length) { problems += errs.length; console.log(`FAIL ${f}`, errs.slice(0, 8)); }
  else console.log(`OK   ${f}`);
}
console.log(`files=${nns.length} scenes=${total} problems=${problems}`);
