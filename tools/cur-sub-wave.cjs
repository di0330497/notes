/* cur-sub-wave.cjs — 다음 하위 항목 웨이브의 목표 배분.
   sub-ledger.json 에서 커리큘럼 노출이 0인 하위 항목(한자읽기·활용행·품사행·의미)을
   종류별 쿼터로 대화에 나눠 담는다. 대화 번호는 매니페스트와 이미 계획된 내용 웨이브
   (plan-u*.json)의 최대 cur-NNN 뒤에서 시작하므로 아직 합쳐지지 않은 웨이브와 겹치지 않는다.

   사용: node tools/cur-sub-wave.cjs [startUnit=u35] [units=6] [targetsPerDlg=14]
   출력: build/curriculum/plan-sub-u35.json … / plan-sub-u35.md …
         build/curriculum/wave-sub-u35.md
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build/curriculum');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');

const sub = JSON.parse(fs.readFileSync(path.join(OUT, 'subitems.json'), 'utf8'));
const led = JSON.parse(fs.readFileSync(path.join(OUT, 'sub-ledger.json'), 'utf8'));

/* ── 인자 ── */
const startArg = process.argv[2] || 'u35';
const nUnits = Math.max(1, parseInt(process.argv[3] || '6', 10) || 6);
const perDlg = Math.max(1, parseInt(process.argv[4] || '14', 10) || 14);
const startNo = parseInt(String(startArg).replace(/\D/g, ''), 10) || 35;
const startUnit = 'u' + String(startNo).padStart(2, '0');
const forceStartDlg = parseInt(process.argv[5] || '0', 10) || 0;

/* ── 대화 번호: 매니페스트 + 이미 계획된 내용 웨이브의 최대값 뒤부터 ──
   plan-sub-*.json 은 이 도구의 산출물이므로 세지 않는다(두 번 돌려도 같은 JSON). */
function maxCurInText(text) {
  let max = 0;
  for (const m of String(text).matchAll(/cur-([0-9]+)/g)) max = Math.max(max, +m[1]);
  return max;
}
let maxDlg = 0;
const manifestPath = path.join(CUR, '00-manifest.js');
if (fs.existsSync(manifestPath)) maxDlg = Math.max(maxDlg, maxCurInText(fs.readFileSync(manifestPath, 'utf8')));
fs.readdirSync(OUT).filter(f => /^plan-u.*\.json$/.test(f)).sort().forEach(f => {
  let plan;
  try { plan = JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch { return; }
  (plan.dialogues || []).forEach(d => {
    const m = /^cur-([0-9]+)/.exec(String((d && d.id) || ''));
    if (m) maxDlg = Math.max(maxDlg, +m[1]);
  });
});
/* 실제 커리큘럼 데이터의 최대 대화 번호도 본다(분할 웨이브가 만든 cur-NNN). */
fs.readdirSync(CUR).filter(f => f.endsWith('.js')).forEach(f => {
  maxDlg = Math.max(maxDlg, maxCurInText(fs.readFileSync(path.join(CUR, f), 'utf8')));
});
let dlgNo = Math.max(maxDlg + 1, forceStartDlg);

/* ── 후보: 원장 커버리지 0 ── */
const ledBy = new Map(led.items.map(x => [x.uid, x]));
const KINDS = ['활용행', '품사행', '의미', '한자읽기']; /* 우선순위 = 회전 순서 */
const CAP = { '활용행': 2, '품사행': 4, '의미': 3, '한자읽기': 5 };
const ASCII = { '활용행': 'CONJ-ROW', '품사행': 'POS-ROW', '의미': 'SENSE', '한자읽기': 'HANJA-READING' };

function zeroCoverage(x) {
  const l = ledBy.get(x.uid);
  if (!l) return true;
  const cnt = k => (l[k] == null ? null : Number(l[k]));
  if (x.kind === '한자읽기') {
    const s = cnt('strict'), lo = cnt('loose');
    if (s != null || lo != null) return (s || 0) + (lo || 0) === 0;
  } else if (x.kind === '의미') {
    const t = cnt('byTarget');
    if (t != null) return t === 0;
  } else {
    const a = cnt('byText'), b = cnt('byTarget');
    if (a != null || b != null) return (a || 0) + (b || 0) === 0;
  }
  return l.covered !== true;
}

/* 부모 항목의 등급(5→1). subitems.json 에 부모 등급이 실려 있으면 그것을 쓴다.
   한자읽기 항목의 level 은 부모 한자 항목의 등급이 그대로 복사된 값이다. */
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
sub.items.forEach(x => {
  if (!queues.has(x.kind) || !zeroCoverage(x)) return;
  /* 훈독이 '—' 처럼 가나가 아닌 읽기는 어떤 루비로도 실현할 수 없으니 뺀다. */
  if (x.kind === '한자읽기' && !/^[\u3040-\u30FF\u30FC]+$/.test(String(x.reading || ''))) return;
  queues.get(x.kind).push(x);
});
queues.forEach(q => q.sort((a, b) => (parentLevelOf(b) - parentLevelOf(a)) || cmpUid(a, b)));
const candidatesAtStart = [...queues.values()].reduce((a, q) => a + q.length, 0);

/* ── 목표 레코드 ── */
function hintOf(x) {
  if (x.kind === '한자읽기') {
    const type = x.readingType ? ' (' + x.readingType + ')' : '';
    const raw = x.parentExample != null ? x.parentExample
      : x.example != null ? x.example
        : (Array.isArray(x.examples) && x.examples.length ? x.examples[0] : '');
    const ex = String(raw || '').replace(/\s+/g, ' ').trim();
    return x.kanji + ' · ' + x.reading + type + (ex ? ' 예: ' + ex : '');
  }
  if (x.kind === '활용행') return x.form + (x.rule ? ' — ' + x.rule : '');
  if (x.kind === '품사행') return String(x.cell || '');
  return String(x.sense || '');
}

function parentKeyOf(x) {
  if (x.kind === '한자읽기') return String(x.kanji || '');
  if (x.kind === '활용행') return String(x.table || '');
  if (x.kind === '품사행') return String(x.parent || '');
  /* 의미: key = 부모 키 + ' · ' + sense */
  const k = String(x.key || ''), s = String(x.sense || '');
  return s && k.endsWith(' · ' + s) ? k.slice(0, k.length - s.length - 3) : k;
}

function targetOf(x) {
  return {
    uid: x.uid,
    kind: x.kind,
    key: x.key,
    parent: x.parent,
    parentKey: parentKeyOf(x),
    hint: hintOf(x),
    role: 'intro'
  };
}

/* ── 배분: 종류를 회전하며 대화별 상한까지 ── */
const SCENES = ['카페', '편의점', '대학', '집·일상', '직장·사무실', '전철·교통', '상점가', '도서관', '병원·약국', '식당·이자카야'];
const units = [];
let dlgIdx = 0;
for (let u = 0; u < nUnits; u++) {
  const unit = 'u' + String(startNo + u).padStart(2, '0');
  const dialogues = [];
  for (let d = 0; d < 4; d++) {
    const counts = {};
    KINDS.forEach(k => counts[k] = 0);
    const picked = [];
    let rot = 0;
    while (picked.length < perDlg) {
      let progressed = false;
      for (let t = 0; t < KINDS.length; t++) {
        const k = KINDS[rot % KINDS.length]; rot++;
        if (counts[k] >= CAP[k]) continue;
        const q = queues.get(k);
        if (!q.length) continue;
        picked.push(q.shift()); counts[k]++;
        progressed = true;
        break;
      }
      if (!progressed) break;
    }
    if (!picked.length) break;
    dialogues.push({
      id: 'cur-' + String(dlgNo++).padStart(3, '0'),
      scene: SCENES[dlgIdx % SCENES.length],
      targets: picked.map(targetOf)
    });
    dlgIdx++;
  }
  if (!dialogues.length) break;
  units.push({ unit, dialogues });
}

/* ── Markdown ── */
function mdOf(u) {
  const L = [];
  const nT = u.dialogues.reduce((a, d) => a + d.targets.length, 0);
  L.push('# ' + u.unit + ' 집필 계획 (하위 항목)', '');
  L.push('아래 목표를 **단원 전체에서 최소 1회** 실제 문맥으로 보여 준다. 제안 배치는 옮겨도 된다.', '');
  L.push('| 대화 | 장면 | 목표 | 구성 |', '| --- | --- | --- | --- |');
  u.dialogues.forEach(d => {
    const c = {};
    d.targets.forEach(t => c[t.kind] = (c[t.kind] || 0) + 1);
    L.push('| ' + d.id + ' | ' + d.scene + ' | ' + d.targets.length + ' | '
      + KINDS.filter(k => c[k]).map(k => k + ' ' + c[k]).join(' · ') + ' |');
  });
  L.push('', '- 대화 ' + u.dialogues.length + '편 / 목표 ' + nT + '개', '');
  u.dialogues.forEach(d => {
    L.push('## ' + d.id + ' · ' + d.scene + ' · ' + d.targets.length + '개', '');
    d.targets.forEach(t => {
      L.push('- [' + t.kind + '] `' + t.key + '`  (uid ' + t.uid + ' · parent ' + (t.parent || '-') + ')');
      L.push('  - hint: ' + t.hint);
    });
    L.push('');
  });
  return L.join('\n');
}

const allTargets = units.flatMap(u => u.dialogues.flatMap(d => d.targets));
const byKind = {};
allTargets.forEach(t => byKind[t.kind] = (byKind[t.kind] || 0) + 1);
const left = [...queues.values()].reduce((a, q) => a + q.length, 0);
const nDlg = units.reduce((a, u) => a + u.dialogues.length, 0);
const firstId = nDlg ? units[0].dialogues[0].id : '-';
const lastId = nDlg ? units[units.length - 1].dialogues[units[units.length - 1].dialogues.length - 1].id : '-';

units.forEach(u => {
  fs.writeFileSync(path.join(OUT, 'plan-sub-' + u.unit + '.json'),
    JSON.stringify({ unit: u.unit, dialogues: u.dialogues }, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT, 'plan-sub-' + u.unit + '.md'), mdOf(u), 'utf8');
});

const wave = [
  '# 하위 항목 웨이브 sub-' + startUnit, '',
  '- 단원: ' + (units.length ? units[0].unit + ' ~ ' + units[units.length - 1].unit : '-') + ' (' + units.length + ')',
  '- 대화: ' + firstId + ' ~ ' + lastId + ' (' + nDlg + ')',
  '- 목표: ' + allTargets.length,
  '- 종류별: ' + KINDS.map(k => k + ' ' + (byKind[k] || 0)).join(' · '),
  '- 남은 후보: ' + left,
  ''
].join('\n');
fs.writeFileSync(path.join(OUT, 'wave-sub-' + startUnit + '.md'), wave, 'utf8');

/* ── 콘솔(ASCII) ── */
console.log('sub-' + startUnit + ': ' + units.length + ' units, ' + nDlg + ' dialogues, ' + allTargets.length + ' targets ('
  + KINDS.map(k => ASCII[k] + ' ' + (byKind[k] || 0)).join(', ') + '), candidates left ' + left
  + ' of ' + candidatesAtStart);
