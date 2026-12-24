/* cur-wave-check.cjs — 계획 대비 집필 사용률.
   build/curriculum/plan-u*.json 의 목표가 실제 CURRICULUM 대화의 targets 에 들어갔는지 센다.
   출력: build/curriculum/wave-check.txt
   사용: node tools/cur-wave-check.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build/curriculum');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');

let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
files.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
new Function(files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n') + '\n;globalThis.__D=CURRICULUM;')();
const D = globalThis.__D;

const norm = s => String(s == null ? '' : s)
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\{([^{}]+)\}/g, '$1').replace(/\[([^\]]+)\]/g, '$1')
  .replace(/[〜～]/g, '～').replace(/[\s（）()「」]/g, '').replace(/[／/]/g, '/').toLowerCase();

const used = new Set();
D.forEach(d => (d.lines || []).forEach(l => (l.targets || []).forEach(t => used.add(t.kind + '\u0000' + norm(t.key)))));
const byDlg = new Map(D.map(d => [d.id, d]));

const out = ['=== 웨이브 계획 대비 사용률 ==='];
const plans = fs.readdirSync(OUT).filter(f => /^plan-u\d+\.json$/.test(f)).sort();
let totalP = 0, totalU = 0;
for (const f of plans) {
  const plan = JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8'));
  const ids = (plan.dialogues || []).map(d => d.id);
  const written = ids.filter(id => byDlg.has(id));
  if (!written.length) { out.push(f.replace('.json', '') + ': 아직 집필 없음'); continue; }
  const targets = [];
  (plan.dialogues || []).forEach(d => (d.targets || []).forEach(t => targets.push(t)));
  const seen = new Set();
  const uniq = targets.filter(t => { const k = t.kind + '\u0000' + norm(t.key); if (seen.has(k)) return false; seen.add(k); return true; });
  const missing = uniq.filter(t => !used.has(t.kind + '\u0000' + norm(t.key)));
  totalP += uniq.length; totalU += uniq.length - missing.length;
  out.push(plan.unit + ': 계획 ' + uniq.length + ' / 사용 ' + (uniq.length - missing.length) + ' (' + (uniq.length ? Math.round((uniq.length - missing.length) / uniq.length * 100) : 0) + '%) · 대화 ' + written.length + '/' + ids.length);
  missing.slice(0, 10).forEach(t => out.push('   미사용 [' + t.kind + '] ' + t.key));
  if (missing.length > 10) out.push('   … +' + (missing.length - 10));
}
out.splice(1, 0, '전체: ' + totalU + ' / ' + totalP + ' (' + (totalP ? Math.round(totalU / totalP * 100) : 0) + '%)');
fs.writeFileSync(path.join(OUT, 'wave-check.txt'), out.join('\n'), 'utf8');
console.log('written build/curriculum/wave-check.txt');
console.log('used ' + totalU + ' / planned ' + totalP);
