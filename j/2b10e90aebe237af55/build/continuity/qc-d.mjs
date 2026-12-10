import fs from "node:fs";
import vm from "node:vm";
const base = "C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/";
const strip = s => String(s).replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$1").replace(/[{}]/g, "");
const norm = s => strip(s).replace(/[～〜~]/g, "").replace(/（[^）]*）/g, "").replace(/[\s·・・、。]/g, "");
const ids = process.argv.slice(2);
let total = 0, problems = 0;
for (const id of ids) {
  const brief = JSON.parse(fs.readFileSync(base + `build/continuity/brief2-${id}.json`, "utf8"));
  const p = base + "data/" + brief.file;
  if (!fs.existsSync(p)) { console.log("MISSING", brief.file); problems++; continue; }
  const sb = { DIALOGS: [] };
  try { vm.runInNewContext(fs.readFileSync(p, "utf8"), sb); }
  catch (e) { console.log("SYNTAX", brief.file, e.message); problems++; continue; }
  const errs = [];
  if (sb.DIALOGS.length !== brief.episodes.length) errs.push(`scenes=${sb.DIALOGS.length}/${brief.episodes.length}`);
  const byId = new Map(sb.DIALOGS.map(d => [d.id, d]));
  for (const ep of brief.episodes) {
    const d = byId.get(ep.id);
    if (!d) { errs.push(`missing ${ep.id}`); continue; }
    total++;
    const items = d.lines.filter(l => l.item);
    if (d.lines.length < 14 || d.lines.length > 22) errs.push(`${d.id} lines=${d.lines.length}`);
    if (items.length < 2 || items.length > 5) errs.push(`${d.id} items=${items.length}`);
    const pool = new Set(ep.pool.map(x => x.kind + "\0" + norm(x.key)));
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
  const dp = base + `build/continuity/delta2-${id}.json`;
  if (!fs.existsSync(dp)) errs.push("no delta");
  else { const dl = JSON.parse(fs.readFileSync(dp, "utf8")); if (!Array.isArray(dl.events) || !dl.events.length) errs.push("delta events empty"); }
  if (errs.length) { problems += errs.length; console.log(`FAIL ${brief.file}`, errs.slice(0, 8)); }
  else console.log(`OK   ${brief.file}`);
}
console.log(`files=${ids.length} scenes=${total} problems=${problems}`);
