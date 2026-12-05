import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const base = "C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/";
const dir = base + "data";
const strip = s => s.replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$1").replace(/\{([^|{}]+)\|([^}{]+)\}/g, "$1").replace(/[{}]/g, "");
const norm = s => String(s || "").replace(/[～〜~]/g, "").replace(/[\s·・・、。]/g, "");

const files = fs.readdirSync(dir).filter(f => /^dialogue-shorts-\d+\.js$/.test(f)).sort();
const all = JSON.parse(fs.readFileSync(base + "build/shorts/all.json", "utf8"));
const byId = new Map(all.map(x => [x.id, x]));
let total = 0, problems = 0;
const ids = new Set();
for (const f of files) {
  const sb = { DIALOGS: [] };
  try { vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), sb); }
  catch (e) { console.log("SYNTAX", f, e.message); problems++; continue; }
  const errs = [];
  if (sb.DIALOGS.length < 11 || sb.DIALOGS.length > 12) errs.push(`scenes=${sb.DIALOGS.length}`);
  for (const d of sb.DIALOGS) {
    total++;
    if (ids.has(d.id)) errs.push(`dup id ${d.id}`);
    ids.add(d.id);
    const src = byId.get(d.id);
    if (!src) { errs.push(`unknown id ${d.id}`); continue; }
    const items = new Set((d.lines || []).filter(l => l.item).map(l => norm(strip(String(l.item).replace(/^[^·]+·\s*/, "")))));
    for (const t of src.targets || []) {
      if (!items.has(norm(t.key))) errs.push(`${d.id} missing target ${t.kind}:${t.key}`);
    }
    for (const l of d.lines || []) {
      if (!l.ko) errs.push(`${d.id} no ko`);
      const bare = String(l.s).replace(/\[[^\]]+\]/g, "").replace(/\{[^}]*\}/g, "");
      if (/[\u4e00-\u9fff]/.test(bare)) errs.push(`${d.id} bare kanji`);
    }
  }
  if (errs.length) { problems += errs.length; console.log("FAIL", f, errs.slice(0, 8)); }
  else console.log("OK  ", f, sb.DIALOGS.length);
}
console.log(`files=${files.length} scenes=${total} ids=${ids.size} problems=${problems}`);
