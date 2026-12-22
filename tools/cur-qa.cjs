/* cur-qa.cjs — 커리큘럼 대화 품질 점검(검증기와 별개).
   - 같은 대사 중복
   - 너무 긴 줄
   - 한국어 번역 누락/길이 이상
   - 화자별 말투 혼용(정중체 vs 보통체)
   - 커리큘럼 전체에서 한 번만 목표로 쓰인 항목
   출력: build/curriculum/qa.txt
   사용: node tools/cur-qa.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const OUT = path.join(ROOT, 'build/curriculum');

let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
files.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
new Function(files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__C={META:CURRICULUM_META,DLG:CURRICULUM};')();
const { META, DLG } = globalThis.__C;

const plain = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
const norm = s => plain(s).replace(/[\s。、！？「」]/g, '');
const lines = [];
DLG.forEach(d => (d.lines || []).forEach((l, i) => lines.push({ d, l, i, text: plain(l.s) })));

const out = [];
const p = (...a) => out.push(a.join(' '));
p('=== 커리큘럼 QA ===');
p('단원 ' + (META.units || []).length + ' / 대화 ' + DLG.length + ' / 줄 ' + lines.length);
p('');

/* 1. 중복 대사 */
const dup = {};
lines.forEach(x => { const k = norm(x.l.s); if (!k) return; (dup[k] = dup[k] || []).push(x.d.id + ':' + (x.i + 1)); });
const dups = Object.entries(dup).filter(([, v]) => v.length > 1);
p('## 중복 대사 ' + dups.length);
dups.slice(0, 20).forEach(([k, v]) => p('  ' + v.join(', ') + '  → ' + k.slice(0, 40)));
p('');

/* 2. 긴 줄 */
const long = lines.filter(x => x.text.length > 60);
p('## 60자 초과 ' + long.length);
long.slice(0, 15).forEach(x => p('  ' + x.d.id + ':' + (x.i + 1) + ' (' + x.text.length + '자) ' + x.text.slice(0, 50)));
p('');

/* 3. 번역 */
const koBad = lines.filter(x => !x.l.ko || x.l.ko.length < 2 || x.l.ko.length / Math.max(1, x.text.length) < 0.3 || x.l.ko.length / Math.max(1, x.text.length) > 2.2);
p('## 번역 누락/길이 이상 ' + koBad.length);
koBad.slice(0, 15).forEach(x => p('  ' + x.d.id + ':' + (x.i + 1) + ' jp ' + x.text.length + ' / ko ' + String(x.l.ko || '').length + ' → ' + String(x.l.ko || '(없음)').slice(0, 30)));
p('');

/* 4. 화자별 말투 혼용 */
const politeness = s => {
  const t = plain(s).trim();
  if (/(です|ます|ました|ません|ください|ございます|でしょう|ですね|ますね|ですよ)[。！？]?$/.test(t)) return 'P';
  if (/(だ|だよ|だね|だろ|じゃん|かよ|な|ね|よ|の|けど|し|って|かな|かも|もん|わ)[。！？]?$/.test(t)) return 'C';
  return null;
};
p('## 말투 혼용 의심');
let mixN = 0;
DLG.forEach(d => {
  const by = {};
  (d.lines || []).forEach(l => {
    const k = politeness(l.s); if (!k) return;
    by[l.who] = by[l.who] || { P: 0, C: 0 };
    by[l.who][k]++;
  });
  Object.entries(by).forEach(([w, c]) => {
    const tot = c.P + c.C;
    if (tot >= 4 && c.P >= 2 && c.C >= 2 && Math.min(c.P, c.C) / tot >= 0.25) {
      mixN++;
      if (mixN <= 15) p('  ' + d.id + ' ' + w + ' 정중 ' + c.P + ' / 보통 ' + c.C);
    }
  });
});
p('  합계 ' + mixN);
p('');

/* 5. 한 번만 목표로 쓰인 항목 */
const tCount = {};
DLG.forEach(d => (d.lines || []).forEach(l => (l.targets || []).forEach(t => {
  const k = t.kind + ' · ' + t.key; tCount[k] = (tCount[k] || 0) + 1;
})));
const once = Object.entries(tCount).filter(([, n]) => n === 1);
p('## 목표로 한 번만 쓰인 항목 ' + once.length + ' / 고유 목표 ' + Object.keys(tCount).length);
once.slice(0, 25).forEach(([k]) => p('  ' + k));
p('');

/* 6. 대화별 목표 밀도 */
p('## 대화별 목표 수');
DLG.forEach(d => {
  const t = (d.lines || []).reduce((a, l) => a + (l.targets || []).length, 0);
  const intro = (d.lines || []).reduce((a, l) => a + (l.targets || []).filter(x => x.role === 'intro').length, 0);
  p('  ' + d.id + ' [' + d.unit + '/' + d.kind + '] ' + (d.lines || []).length + '줄 · 목표 ' + t + ' (intro ' + intro + ')');
});
p('');
p('## 장면');
const sc = {}; DLG.forEach(d => sc[d.scene] = (sc[d.scene] || 0) + 1);
p('  ' + Object.entries(sc).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(' · '));

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'qa.txt'), out.join('\n'), 'utf8');
console.log('written build/curriculum/qa.txt');
console.log('duplicates=' + dups.length + ' long=' + long.length + ' koBad=' + koBad.length + ' registerMix=' + mixN + ' onceTargets=' + once.length);
