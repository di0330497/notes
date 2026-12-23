/* cur-wave.cjs — 다음 집필 웨이브의 목표 배분.
   원장에서 커리큘럼 노출이 0인 항목을 종류별 쿼터로 대화에 나눠 담는다.
   테마가 아니라 '빠진 항목'이 기준이므로 웨이브를 반복하면 수렴한다.

   사용: node tools/cur-wave.cjs [startUnit=u16] [units=6] [targetsPerDlg=12]
   출력: build/curriculum/plan-u16.json … / plan-u16.md …
         build/curriculum/wave-u16.md
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build/curriculum');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));
const led = JSON.parse(fs.readFileSync(path.join(OUT, 'ledger.json'), 'utf8'));

const startUnit = process.argv[2] || 'u16';
const nUnits = Math.max(1, parseInt(process.argv[3] || '6', 10));
const perDlg = Math.max(6, parseInt(process.argv[4] || '12', 10));
const kanjiCap = Math.max(1, parseInt(process.argv[5] || '4', 10));
const mode = process.argv[6] || 'mix'; /* mix | kanji */
const includeName = process.argv[7] === 'name'; /* 인명용·표외 한자까지 포함 */
const startNo = parseInt(String(startUnit).replace(/\D/g, ''), 10) || 16;

/* 지금 있는 대화의 최대 번호 */
let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
new Function(files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n') + '\n;globalThis.__D=CURRICULUM;')();
const D = globalThis.__D;
let maxDlg = 0;
D.forEach(d => { const m = /^cur-(\d+)$/.exec(d.id); if (m) maxDlg = Math.max(maxDlg, +m[1]); });
const startDlg = maxDlg + 1;

const ledBy = new Map(led.items.map(x => [x.uid, x]));
/* 한자 등급 → 대략 JLPT (정렬·표시용). 9·10 은 인명용·표외라 이 웨이브에서 뺀다. */
const KANJI_LV = { '1': 5, '2': 5, '3': 4, '4': 4, '5': 3, '6': 3, '8': 2, '20': 4, '9': 1, '10': 1 };
const SKIP_KANJI = new Set(['9', '10']);
function jlpt(it) {
  if (it.kind === '한자') return KANJI_LV[String(it.level)] || 3;
  const n = parseInt(it.level, 10);
  return Number.isFinite(n) && n >= 1 && n <= 5 ? n : 3;
}
const KINDS = ['문형', '문법', '활용표', '표현', '구어체', '품사', '한자'];
const HARD_CAP = { '문형': 3, '문법': 2, '활용표': 1, '표현': 3, '구어체': 2, '품사': 4, '한자': kanjiCap };
const ROTATION = ['문형', '표현', '품사', '한자', '문법', '구어체', '활용표'];
if (mode === 'kanji') {
  /* 한자 전용: 대화 한 편에 한자 9~10자를 담고 나머지는 최소한만 섞는다. */
  HARD_CAP['한자'] = kanjiCap; HARD_CAP['문형'] = 1; HARD_CAP['표현'] = 1;
  HARD_CAP['품사'] = 1; HARD_CAP['문법'] = 1; HARD_CAP['구어체'] = 0; HARD_CAP['활용표'] = 0;
  ROTATION.splice(0, ROTATION.length, '한자', '한자', '한자', '문형', '한자', '한자', '품사', '한자', '한자', '문법', '한자', '표현', '한자', '한자');
}

const candidates = reg.items.filter(it => {
  if (it.kind === '한자' && !includeName && SKIP_KANJI.has(String(it.level))) return false;
  const l = ledBy.get(it.uid);
  const exp = l ? (l.cur.lines + l.cur.targets) : 0;
  return exp === 0;
});
/* 0 = 어디에도 없음, 1 = 기존 대화엔 있지만 커리큘럼엔 없음. 0을 먼저 채운다. */
const tierOf = it => { const l = ledBy.get(it.uid); return (l && l.ex.lines > 0) ? 1 : 0; };
const tierCount = { 0: 0, 1: 0 };
candidates.forEach(it => tierCount[tierOf(it)]++);
const queues = new Map(KINDS.map(k => [k, []]));
candidates.forEach(it => { if (queues.has(it.kind)) queues.get(it.kind).push(it); });
queues.forEach(q => q.sort((a, b) => (tierOf(a) - tierOf(b)) || (jlpt(b) - jlpt(a)) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0)));

const hintOf = it => {
  const ex = it.example && it.example.s;
  const s = ex ? String(ex).replace(/\s+/g, ' ').trim() : '';
  if (it.kind === '한자') return [it.meaning, it.reading, s].filter(Boolean).join(' · ').slice(0, 120);
  return (s || it.meaning || it.reading || '').slice(0, 90);
};

const units = [];
let dlgNo = startDlg;
for (let u = 0; u < nUnits; u++) {
  const unit = 'u' + String(startNo + u).padStart(2, '0');
  const dialogues = [];
  for (let d = 0; d < 4; d++) {
    const counts = {}; KINDS.forEach(k => counts[k] = 0);
    const picked = [];
    let rot = 0, guard = 0;
    while (picked.length < perDlg && guard < 500) {
      const k = ROTATION[rot % ROTATION.length]; rot++; guard++;
      if (counts[k] >= HARD_CAP[k]) continue;
      const q = queues.get(k); if (!q.length) continue;
      picked.push(q.shift()); counts[k]++;
    }
    if (!picked.length) break;
    const lvs = picked.map(jlpt).sort((a, b) => a - b);
    const lv = String(lvs[Math.floor(lvs.length / 2)] || 3);
    dialogues.push({
      id: 'cur-' + String(dlgNo++).padStart(3, '0'),
      scene: ['카페', '편의점', '대학', '집·일상', '직장·사무실', '전철·교통'][d % 6],
      lv,
      targets: picked.map(it => ({
        uid: it.uid, kind: it.kind, key: it.key, lv: String(it.level == null ? '' : it.level),
        jlpt: jlpt(it), hint: hintOf(it), meta: it.kind === '한자' ? (it.reading || '') : '', role: 'intro'
      }))
    });
  }
  if (!dialogues.length) break;
  units.push({ unit, dialogues });
}

const mdOf = u => {
  const L = ['# ' + u.unit + ' 집필 계획', '', '아래 목표를 **단원 전체에서 최소 1회** 실제 문맥으로 보여 준다. 제안 배치는 옮겨도 된다.', ''];
  u.dialogues.forEach(d => {
    L.push('## ' + d.id + ' · ' + d.scene + ' · lv ' + d.lv + ' (' + d.targets.length + '개)');
    d.targets.forEach(t => L.push('- [' + t.kind + '] `' + t.key + '` (lv ' + (t.lv || '-') + ')' + (t.hint ? '  hint: ' + t.hint : '')));
    L.push('');
  });
  return L.join('\n');
};
const all = units.flatMap(u => u.dialogues.flatMap(d => d.targets));
const byKind = {}; all.forEach(t => byKind[t.kind] = (byKind[t.kind] || 0) + 1);
units.forEach(u => {
  fs.writeFileSync(path.join(OUT, 'plan-' + u.unit + '.json'), JSON.stringify({ unit: u.unit, generated: new Date().toISOString(), dialogues: u.dialogues }, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT, 'plan-' + u.unit + '.md'), mdOf(u), 'utf8');
});
fs.writeFileSync(path.join(OUT, 'wave-' + startUnit + '.md'),
  ['# 웨이브 ' + startUnit, '', '- 단원 ' + units.length + ' / 대화 ' + units.reduce((a, u) => a + u.dialogues.length, 0) + ' / 목표 ' + all.length,
    '- 종류별: ' + KINDS.map(k => k + ' ' + (byKind[k] || 0)).join(' · '),
    '- 남은 후보: ' + [...queues.values()].reduce((a, q) => a + q.length, 0), ''].join('\n'), 'utf8');
console.log(startUnit + ': ' + units.length + ' units, ' + units.reduce((a, u) => a + u.dialogues.length, 0) + ' dialogues, ' + all.length + ' targets ('
  + KINDS.map(k => k + ' ' + (byKind[k] || 0)).join(', ') + '), candidates left ' + [...queues.values()].reduce((a, q) => a + q.length, 0)
  + ', never-seen ' + tierCount[0] + ' / curriculum-only ' + tierCount[1]);
