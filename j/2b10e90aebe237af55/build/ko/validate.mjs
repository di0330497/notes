import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const base = "C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/";
const dir = base + "data";
const strip = s => s.replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$1").replace(/\{([^|{}]+)\|([^}{]+)\}/g, "$1").replace(/[{}]/g, "");
const missing = JSON.parse(fs.readFileSync(base + "build/ko-missing.json", "utf8"));
const want = new Set(missing.map(x => x.w));
let total = 0, problems = 0;
const seen = new Set();
for (const f of fs.readdirSync(dir).filter(f => /^dialogue-ko-\d+\.js$/.test(f)).sort()) {
  const sb = { DIALOGS: [] };
  try { vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), sb); }
  catch (e) { console.log("SYNTAX", f, e.message); problems++; continue; }
  const errs = [];
  if (sb.DIALOGS.length !== 1) errs.push("scenes=" + sb.DIALOGS.length);
  for (const d of sb.DIALOGS) {
    total++;
    const items = (d.lines || []).filter(l => l.item);
    if (items.length !== 12) errs.push(`${d.id} items=${items.length}`);
    for (const l of items) {
      const key = strip(String(l.item).replace(/^[^·]+·\s*/, "")).trim();
      if (!want.has(key)) errs.push(`${d.id} extra ${key}`);
      seen.add(key);
      if (!strip(l.s).includes(key)) errs.push(`${d.id} not in line ${key}`);
    }
    for (const l of d.lines || []) {
      if (!l.ko) errs.push(`${d.id} no ko`);
      const bare = String(l.s).replace(/\[[^\]]+\]/g, "").replace(/\{[^}]*\}/g, "");
      if (/[\u4e00-\u9fff]/.test(bare)) errs.push(`${d.id} bare kanji`);
    }
  }
  if (errs.length) { problems += errs.length; console.log("FAIL", f, errs.slice(0, 6)); }
  else console.log("OK  ", f, sb.DIALOGS.length);
}
console.log(`scenes=${total} covered=${seen.size}/${want.size} problems=${problems}`);
