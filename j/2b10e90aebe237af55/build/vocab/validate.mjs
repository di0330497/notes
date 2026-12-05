import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const dir = "C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/data";
const strip = s => s.replace(/\[([^\]|]+)\|([^\]]+)\]/g, "$1").replace(/\{([^|{}]+)\|([^}{]+)\}/g, "$1");
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.readdirSync(dir).filter(f => /^dialogue-vocab-\d+\.js$/.test(f)).sort();

let totalScenes = 0, totalItems = 0, problems = 0;
for (const f of files) {
  const p = path.join(dir, f);
  if (!fs.existsSync(p)) { console.log(`MISSING ${f}`); problems++; continue; }
  const code = fs.readFileSync(p, "utf8");
  const sandbox = { DIALOGS: [] };
  try { vm.runInNewContext(code, sandbox, { timeout: 5000 }); }
  catch (e) { console.log(`SYNTAX ${f}: ${e.message}`); problems++; continue; }
  const scenes = sandbox.DIALOGS;
  const errs = [];
  if (scenes.length !== 3) errs.push(`scenes=${scenes.length}`);
  for (const d of scenes) {
    totalScenes++;
    const items = (d.lines || []).filter(l => l.item);
    totalItems += items.length;
    if (items.length < 11 || items.length > 15) errs.push(`${d.id} items=${items.length}`);
    if (!d.id || !d.title || !d.scene || !d.lv) errs.push(`${d.id} missing meta`);
    if (!Array.isArray(d.chars) || !d.chars.length) errs.push(`${d.id} chars`);
    for (const c of d.chars || []) if (!["jihu","aki","ken","hana","tanaka","sato"].includes(c)) errs.push(`${d.id} bad char ${c}`);
    for (const l of d.lines || []) {
      if (!l.ko) errs.push(`${d.id} no ko: ${String(l.s).slice(0,20)}`);
      if (!l.item) continue;
      const m = String(l.item).match(/^([^ ·]+)\s*·\s*(.+)$/);
      if (!m) { errs.push(`${d.id} bad item ${l.item}`); continue; }
      const key = strip(m[2]).trim();
      const line = strip(l.s).replace(/[{}]/g, "");
      if (!line.includes(key.replace(/\[|\]/g, ""))) errs.push(`${d.id} item not in line: ${key}`);
      // bare kanji outside brackets / braces
      const noFuri = l.s.replace(/\[[^\]]+\]/g, "").replace(/\{[^}]*\}/g, "");
      if (/[\u4e00-\u9fff]/.test(noFuri)) errs.push(`${d.id} bare kanji: ${l.s.slice(0,30)}`);
    }
  }
  console.log(`${errs.length ? "FAIL" : "OK  "} ${f}  scenes=${scenes.length} items=${scenes.reduce((a,d)=>a+(d.lines||[]).filter(l=>l.item).length,0)}`);
  if (errs.length) { problems += errs.length; console.log("   " + errs.slice(0, 12).join("\n   ")); }
}
console.log(`\nfiles=${files.length} scenes=${totalScenes} items=${totalItems} problems=${problems}`);
