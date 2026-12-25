/* cur-sub-wave.cjs — 하위 항목 웨이브 배분기.
   sub-ledger.json에서 노출 0인 하위 항목을 대화에 나눠 담는다.
   사용: node tools/cur-sub-wave.cjs [startUnit=u35] [units=6] [targetsPerDlg=14] [startDlg=0]
   startDlg를 주면 그 번호부터 대화 id를 쓴다(이미 쓴 대화 id와 겹치지 않게).
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build', 'curriculum');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const sub = JSON.parse(fs.readFileSync(path.join(OUT, 'subitems.json'), 'utf8'));
const led = JSON.parse(fs.readFileSync(path.join(OUT, 'sub-ledger.json'), 'utf8'));

const startArg = process.argv[2] || 'u35';
const nUnits = Math.max(1, parseInt(process.argv[3] || '6', 10) || 6);
const perDlg = Math.max(1, parseInt(process.argv[4] || '14', 10) || 14);
const startDlgArg = parseInt(process.argv[5] || '0', 10) || 0;
const startNo = parseInt(String(startArg).replace(/\D/g, ''), 10) || 35;
const startUnit = 'u' + String(startNo).padStart(2, '0');

function maxCurInText(text) {
  let max = 0;
  for (const m of String(text).matchAll(/cur-([0-9]+)/g)) max = Math.max(max, +m[1]);
  return max;
}
let maxDlg = startDlgArg;
if (!maxDlg && fs.existsSync(path.join(CUR, '00-manifest.js'))) {
  maxDlg = Math.max(maxDlg, maxCurInText(fs.readFileSync(path.join(CUR, '00-manifest.js'), 'utf8')));
}
if (!maxDlg) {
  fs.readdirSync(OUT).filter(f => /^plan-u.*\.json$/.test(f)).sort().forEach(f => {
    let plan; try { plan = JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch { return; }
    (plan.dialogues || []).forEach(d => { const m = /^cur-([0-9]+)/.exec(String((d && d.id) || '')); if (m) maxDlg = Math.max(maxDlg, +m[1]); });
  });
}
fs.readdirSync(CUR).filter(f => f.endsWith('.js')).forEach(f => {
  maxDlg = Math.max(maxDlg, maxCurInText(fs.readFileSync(path.join(CUR, f), 'utf8')));
});
let dlgNo = maxDlg + 1;

const ledBy = new Map(led.items.map(x => [x.uid, x]));
const KINDS = ['활용행', '품사행', '의미', '한자읽기'];
const CAP = { '활용행': 2, '품사행': 4, '의미': 3, '한자읽기': 10 };
const ASCII = { '활용행': 'CONJ-ROW', '품사행': 'POS-ROW', '의미': 'SENSE', '한자읽기': 'HANJA-READING' };

function zeroCoverage(x) {
  const l = ledBy.get(x.uid);
  if (!l) return true;
  const cnt = k => (l[k] == null ? null : Number(l[k]));
  if (x.kind === '한자읽기') {
    const s = cnt('strict'), lo = cnt('loose');
    if (s != null || lo != null) return (s || 0) + (lo || 0) === 0;
    if (x.kind === '한자읽기' && !/^[\u3040-\u30FF\u30FC]+$/.test(String(x.reading || ''))) return false;
  } else if (x.kind === '의미') {
    const t = cnt('byTarget');
    if (t != null) return t === 0;
  } else {
    const a = cnt('byText'), b = cnt('byTarget');
    if (a != null || b != null) return (a || 0) + (b || 0) === 0;
  }
  return l.covered !== true;
}
function parentLevelOf(x) {
  let raw = x.parentLevel;
  if (raw == null && x.parent && typeof x.parent === 'object') raw = x.parent.level;
  if (raw == null && x.level != null) raw = x.level;
  const n = parseInt(raw, 10);
  if (!Number.isFinite(n)) return 3;
  return Math.min(5, Math.max(1, n));
}
const cmpUid = (a, b) => (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0);
const queues = new Map(KINDS.map(k => [k, []]));
sub.items.forEach(x => { if (queues.has(x.kind) && zeroCoverage(x)) queues.get(x.kind).push(x); });
queues.forEach(q => q.sort((a, b) => (parentLevelOf(b) - parentLevelOf(a)) || cmpUid(a, b)));
const candidatesAtStart = [...queues.values()].reduce((a, q) => a + q.length, 0);

function hintOf(x) {
  if (x.kind === '한자읽기') {
    const type = x.readingType ? ' (' + x.readingType + ')' : '';
    const raw = x.parentExample != null ? x.parentExample : x.example != null ? x.example : (Array.isArray(x.examples) && x.examples.length ? x.examples[0] : '');
    return [x.kanji + ' · ' + x.reading + type, raw ? '예: ' + raw : ''].filter(Boolean).join('  ');
  }
  if (x.kind === '활용행') return [x.form || x.cell || '', x.rule || ''].filter(Boolean).join(' — ');
  if (x.kind === '품사행') return String(x.cell || x.key || '');
  if (x.kind === '의미') return String(x.sense || x.key || '');
  return String(x.key || '');
}
const parentKeyOf = x => (x.parentKey || (x.parent && x.parent.key) || null);
const parentKindOf = x => (x.parentKind || (x.parent && x.parent.kind) || null);

const units = [];
for (let u = 0; u < nUnits; u++) {
  const unit = 'u' + String(startNo + u).padStart(2, '0');
  const dialogues = [];
  for (let d = 0; d < 4; d++) {
    const counts = {}; KINDS.forEach(k => counts[k] = 0);
    const picked = [];
    let rot = 0, guard = 0;
    while (picked.length < perDlg && guard < 500) {
      const k = KINDS[rot % KINDS.length]; rot++; guard++;
      if (counts[k] >= CAP[k]) continue;
      const q = queues.get(k); if (!q.length) continue;
      picked.push(q.shift()); counts[k]++;
    }
    if (!picked.length) break;
    const lvs = picked.map(x => parentLevelOf(x)).sort((a, b) => a - b);
    const lv = String(lvs[Math.floor(lvs.length / 2)] || 3);
    dialogues.push({
      id: 'cur-' + String(dlgNo++).padStart(3, '0'),
      scene: ['카페', '편의점', '대학', '집·일상', '직장·사무실', '전철·교통', '상점가', '도서관', '병원·약국', '식당·이자카야'][d % 10],
      lv,
      targets: picked.map(x => ({
        uid: x.uid, kind: x.kind, key: x.key, parent: x.parent, parentKey: parentKeyOf(x), parentKind: parentKindOf(x),
        hint: hintOf(x), role: 'intro'
      }))
    });
  }
  if (!dialogues.length) break;
  units.push({ unit, dialogues });
}
const mdOf = u => {
  const L = ['# ' + u.unit + ' 집필 계획 (하위 항목)', '', '아래 목표를 **단원 전체에서 최소 1회** 실제 문맥으로 보여 준다. 제안 배치는 옮겨도 된다.', ''];
  u.dialogues.forEach(d => {
    L.push('## ' + d.id + ' · ' + d.scene + ' · lv ' + d.lv + ' (' + d.targets.length + '개)');
    d.targets.forEach(t => L.push('- [' + t.kind + '] `' + t.key + '`' + (t.hint ? '  hint: ' + t.hint : '')));
    L.push('');
  });
  return L.join('\n');
};
const all = units.flatMap(u => u.dialogues.flatMap(d => d.targets));
const byKind = {}; all.forEach(t => byKind[t.kind] = (byKind[t.kind] || 0) + 1);
units.forEach(u => {
  fs.writeFileSync(path.join(OUT, 'plan-sub-' + u.unit + '.json'), JSON.stringify({ unit: u.unit, generated: new Date().toISOString(), dialogues: u.dialogues }, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT, 'plan-sub-' + u.unit + '.md'), mdOf(u), 'utf8');
});
const left = [...queues.values()].reduce((a, q) => a + q.length, 0);
fs.writeFileSync(path.join(OUT, 'wave-sub-' + startUnit + '.md'),
  ['# 웨이브 ' + startUnit + ' (하위 항목)', '', '- 단원 ' + units.length + ' / 대화 ' + units.reduce((a, u) => a + u.dialogues.length, 0) + ' / 목표 ' + all.length,
    '- 종류별: ' + KINDS.map(k => k + ' ' + (byKind[k] || 0)).join(' · '),
    '- 남은 후보: ' + left + ' / ' + candidatesAtStart, ''].join('\n'), 'utf8');
console.log('sub-' + startUnit + ': ' + units.length + ' units, ' + units.reduce((a, u) => a + u.dialogues.length, 0) + ' dialogues, ' + all.length + ' targets ('
  + KINDS.map(k => ASCII[k] + ' ' + (byKind[k] || 0)).join(', ') + '), candidates left ' + left + ' of ' + candidatesAtStart);
