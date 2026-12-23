/* cur-split-plan.cjs — 밀도 높은 대화를 여러 편으로 쪼개는 작업 지시서.
   같은 파일에 여러 대화가 몰리면 에이전트끼리 충돌하므로 파일마다 1개만 고른다.
   출력: build/curriculum/split-plan.json / split-plan.md
   사용: node tools/cur-split-plan.cjs [maxDialogues=24] [cap=6]
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const OUT = path.join(ROOT, 'build/curriculum');
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));
const K = new Map(reg.items.filter(x => x.kind === '한자').map(x => [x.key, x]));
const RARE = ch => { const x = K.get(ch); return !x || ['9', '10', '0'].includes(String(x.level)) || x.level == null; };
const N = Math.max(1, parseInt(process.argv[2] || '24', 10));
const CAP = Math.max(2, parseInt(process.argv[3] || '6', 10));

let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
files.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
const SRC = new Map();
files.forEach(f => {
  const t = fs.readFileSync(path.join(CUR, f), 'utf8');
  for (const m of t.matchAll(/"id":\s*"(cur-\d+)"/g)) SRC.set(m[1], f);
});
new Function(files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n') + '\n;globalThis.__D=CURRICULUM;')();
const D = globalThis.__D;
const plain = s => String(s || '').replace(/\{|\}/g, '').replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');

let maxDlg = 0;
D.forEach(d => { const m = /^cur-(\d+)$/.exec(d.id); if (m) maxDlg = Math.max(maxDlg, +m[1]); });
let nextId = maxDlg + 1;

const rows = D.map(d => {
  const targets = [];
  let rare = 0;
  (d.lines || []).forEach((l, i) => {
    (l.targets || []).forEach(t => targets.push({ kind: t.kind, key: t.key, surface: t.surface, line: i + 1 }));
    const p = plain(l.s);
    rare += [...p].filter(ch => /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(ch) && RARE(ch)).length;
  });
  return { id: d.id, file: SRC.get(d.id), unit: d.unit, lv: d.lv, lines: (d.lines || []).length, targets, rare };
}).filter(r => r.targets.length > CAP);

rows.sort((a, b) => (b.targets.length + b.rare) - (a.targets.length + a.rare));
const picked = [], usedFiles = new Set();
for (const r of rows) {
  if (usedFiles.has(r.file)) continue;
  usedFiles.add(r.file); picked.push(r);
  if (picked.length >= N) break;
}
picked.forEach(r => {
  const parts = Math.ceil(r.targets.length / CAP);
  r.parts = Array.from({ length: parts }, (_, i) => ({
    id: i === 0 ? r.id : 'cur-' + String(nextId++).padStart(3, '0'),
    targets: r.targets.slice(i * CAP, (i + 1) * CAP)
  }));
});
const out = ['# 대화 분할 지시서', '', '한 편을 ' + CAP + '목표 이하로 쪼갠다. 새 id 와 목표 목록은 제안이고, 문맥은 각 대화를 하나의 자연스러운 장면으로 다시 쓴다.', ''];
picked.forEach(r => {
  out.push('## ' + r.id + ' (' + r.file + ', ' + r.unit + ', N' + r.lv + ') → ' + r.parts.map(p => p.id).join(' + '));
  out.push('원래 ' + r.lines + '줄 · 목표 ' + r.targets.length + ' · 희귀 ' + r.rare);
  r.parts.forEach((p, i) => {
    out.push('### part ' + (i + 1) + ' · ' + p.id + ' (' + p.targets.length + ')');
    p.targets.forEach(t => out.push('- ' + t.kind + ' · ' + t.key + (t.surface ? '  [' + t.surface + ']' : '') + '  (원래 ' + t.line + '줄)'));
  });
  out.push('');
});
fs.writeFileSync(path.join(OUT, 'split-plan.json'), JSON.stringify({ generated: new Date().toISOString(), cap: CAP, entries: picked }, null, 1), 'utf8');
fs.writeFileSync(path.join(OUT, 'split-plan.md'), out.join('\n'), 'utf8');
console.log('split plan: ' + picked.length + ' dialogues, ' + picked.reduce((a, r) => a + r.parts.length, 0) + ' parts, cap ' + CAP + ', files ' + usedFiles.size);
