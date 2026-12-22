#!/usr/bin/env node
/* cur-plan.cjs - allocate the next curriculum unit's target basket.
   Reads the coverage ledger (and the registry it was built from), picks items
   that are still missing or barely exposed, and spreads them over a unit's
   dialogues with per-kind caps.

   사용: node tools/cur-plan.cjs [unitId] [maxDialogues]
     unitId       u04 처럼. 생략하면 00-manifest.js 에 없는 다음 단원.
     maxDialogues 대화 수. 기본 4.

   출력: build/curriculum/plan-<unitId>.json
         build/curriculum/plan-<unitId>.md
   콘솔에는 ASCII 집계만 쓴다(Windows 콘솔 인코딩과 무관하게).
*/
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build', 'curriculum');
const REGISTRY_FILE = path.join(OUT, 'registry.json');
const LEDGER_FILE = path.join(OUT, 'ledger.json');
const COVERAGE_FILE = path.join(OUT, 'coverage-cur.txt');
const MANIFEST_FILE = path.join(ROOT, 'j', '2b10e90aebe237af55', 'data', 'curriculum', '00-manifest.js');

/* 원장·검증기와 같은 종류 순서 */
const KINDS = ['문형', '문법', '활용표', '표현', '구어체', '한자', '품사'];
const KIND_CODE = { '문형': 'PAT', '문법': 'GRM', '활용표': 'CNJ', '표현': 'EXP', '구어체': 'SPK', '한자': 'KNJ', '품사': 'POS' };
/* 대화 하나의 상한 */
const CAPS = { '문형': 3, '문법': 1, '활용표': 1, '표현': 2, '구어체': 1, '한자': 10, '품사': 6 };
/* 이 순서로 돌면서 한 개씩 담는다. 상한에 걸린 종류는 건너뛴다. */
const ROTATION = ['문형', '표현', '품사', '한자', '문법', '구어체', '활용표'];
const LEVEL_ORDER = ['5', '4', '3', '2', '1'];
const SCENES = ['카페', '편의점', '대학', '집·일상', '직장·사무실', '전철·교통', '상점가', '도서관', '병원·약국', '식당·이자카야'];
/* 기존 대화처럼 대화 하나에 16개 안팎을 담는다. */
const TARGETS_PER_DIALOGUE = 16;
const DEFAULT_DIALOGUES = 4;

function fail(msg) {
  console.error('cur-plan: ' + msg);
  process.exit(1);
}

function requireFile(file, label) {
  if (!fs.existsSync(file)) fail(label + ' not found: ' + file);
  return file;
}

function readJson(file, label) {
  requireFile(file, label);
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    fail('cannot read ' + label + ': ' + e.message);
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    fail('cannot parse ' + label + ' (' + file + '): ' + e.message);
  }
}

const pad2 = n => String(n).padStart(2, '0');

/* ── CLI ─────────────────────────────────────────────────────────── */
const argv = process.argv.slice(2);
let unitArg = null;
let maxArg = null;
if (argv.length === 1) {
  if (/^\d+$/.test(argv[0])) maxArg = argv[0];
  else unitArg = argv[0];
} else if (argv.length >= 2) {
  unitArg = argv[0];
  maxArg = argv[1];
}

let maxDialogues = DEFAULT_DIALOGUES;
if (maxArg != null) {
  if (!/^\d+$/.test(String(maxArg))) fail('maxDialogues must be a positive integer, got: ' + maxArg);
  maxDialogues = parseInt(maxArg, 10);
  if (maxDialogues < 1) fail('maxDialogues must be at least 1');
  if (maxDialogues > 100) fail('maxDialogues is too large (max 100)');
}

function normalizeUnitId(raw) {
  const m = /^u(\d+)$/i.exec(String(raw));
  if (!m) fail('unit id must look like u04, got: ' + raw);
  return 'u' + m[1].padStart(2, '0');
}

/* ── 00-manifest.js ──────────────────────────────────────────────── */
function parseManifest(src) {
  const units = [];
  const re = /\{\s*id:\s*"([^"]+)"([\s\S]*?)\}/g;
  let m;
  while ((m = re.exec(src))) {
    const id = m[1];
    const body = m[2];
    const lv = /level:\s*"([^"]+)"/.exec(body);
    const title = /title:\s*"([^"]+)"/.exec(body);
    const dialogues = [...body.matchAll(/"(cur-\d+)"/g)].map(x => x[1]);
    units.push({ id, level: lv ? lv[1] : null, title: title ? title[1] : '', dialogues });
  }
  return units;
}

requireFile(MANIFEST_FILE, 'manifest');
let manifestSrc;
try {
  manifestSrc = fs.readFileSync(MANIFEST_FILE, 'utf8');
} catch (e) {
  fail('cannot read manifest: ' + e.message);
}
const units = parseManifest(manifestSrc);

const existingUnits = new Set(units.map(u => u.id));
let unitId;
if (unitArg != null) {
  unitId = normalizeUnitId(unitArg);
  if (existingUnits.has(unitId)) {
    fail('unit ' + unitId + ' is already listed in 00-manifest.js; choose a new unit id');
  }
} else {
  let n = 1;
  while (existingUnits.has('u' + pad2(n))) n++;
  unitId = 'u' + pad2(n);
}

/* 기존 단원은 레벨마다 두 단원씩 묶여 있다(u01·u02=5, u03=4 ...).
   마지막 레벨이 두 번 이어졌으면 다음 단원은 한 단계 내린다. */
function deriveUnitLevel(list) {
  if (!list.length) return '5';
  const last = list[list.length - 1].level;
  const n = parseInt(last, 10);
  if (!Number.isFinite(n)) return '5';
  let run = 0;
  for (let i = list.length - 1; i >= 0 && list[i].level === last; i--) run++;
  return String(run >= 2 ? Math.max(1, n - 1) : n);
}
const unitLevel = deriveUnitLevel(units);

/* 다음 대화 번호 */
let lastDlgNo = 0;
units.forEach(u => u.dialogues.forEach(id => {
  const m = /^cur-(\d+)$/.exec(id);
  if (m) lastDlgNo = Math.max(lastDlgNo, parseInt(m[1], 10));
}));

/* ── 입력 ───────────────────────────────────────────────────────── */
const reg = readJson(REGISTRY_FILE, 'registry');
if (!Array.isArray(reg.items)) fail('registry.json does not contain an items array');
const ledger = readJson(LEDGER_FILE, 'ledger');
if (!Array.isArray(ledger.items)) fail('ledger.json does not contain an items array');

let coverageHead = '';
if (fs.existsSync(COVERAGE_FILE)) {
  try {
    const covLines = fs.readFileSync(COVERAGE_FILE, 'utf8').split(/\r?\n/);
    coverageHead = (covLines[1] || covLines[0] || '').trim();
  } catch (e) {
    coverageHead = '';
  }
}

const regByUid = new Map();
for (const it of reg.items) if (it && it.uid) regByUid.set(it.uid, it);

/* ── 후보 고르기 ────────────────────────────────────────────────── */
function levelRank(lv) {
  const s = lv == null ? '' : String(lv);
  const i = LEVEL_ORDER.indexOf(s);
  if (i >= 0) return i;                       /* 5 → 4 → 3 → 2 → 1 */
  const n = Number(s);
  if (s !== '' && Number.isFinite(n) && n > 0) return 10 + n; /* 6, 8, 9 ... */
  return 1000;                                /* 0, null, 모르는 값 */
}

function compareCandidates(a, b) {
  const ra = levelRank(a.lv), rb = levelRank(b.lv);
  if (ra !== rb) return ra - rb;
  if (a.exposure !== b.exposure) return a.exposure - b.exposure; /* 노출 0 먼저 */
  if (a.exLines !== b.exLines) return a.exLines - b.exLines;
  return a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0;             /* 결정적 tie-break */
}

const seen = new Set();
const candidates = [];
for (const it of ledger.items) {
  if (!it || !it.uid || seen.has(it.uid)) continue;
  seen.add(it.uid);
  if (!CAPS[it.kind]) continue;
  const cur = it.cur || {};
  const curLines = Number(cur.lines) || 0;
  const curTargets = Number(cur.targets) || 0;
  const exposure = curLines + curTargets;
  if (!(it.state === 'missing' || exposure < 2)) continue;
  const ex = it.ex || {};
  candidates.push({ uid: it.uid, kind: it.kind, key: it.key, lv: it.lv, exposure, exLines: Number(ex.lines) || 0 });
}
candidates.sort(compareCandidates);
if (!candidates.length) fail('no candidate items found in the ledger');

const queues = new Map(KINDS.map(k => [k, []]));
candidates.forEach(c => queues.get(c.kind).push(c));

/* ── 대화별 바구니 ──────────────────────────────────────────────── */
const totals = {};
KINDS.forEach(k => { totals[k] = 0; });
const dialogues = [];

for (let d = 0; d < maxDialogues; d++) {
  const counts = {};
  KINDS.forEach(k => { counts[k] = 0; });
  const picked = [];
  let rot = 0;
  let guard = 0;
  while (picked.length < TARGETS_PER_DIALOGUE && guard < 1000) {
    const kind = ROTATION[rot % ROTATION.length];
    rot++;
    guard++;
    if (counts[kind] >= CAPS[kind]) continue;
    const q = queues.get(kind);
    if (!q.length) continue;
    picked.push(q.shift());
    counts[kind]++;
  }
  if (!picked.length) break;

  const targets = picked.map(it => {
    const r = regByUid.get(it.uid);
    const rawLv = r && r.level != null ? r.level : it.lv;
    return {
      uid: it.uid,
      kind: it.kind,
      key: r ? r.key : it.key,
      lv: rawLv == null ? null : String(rawLv),
      role: it.exposure === 0 ? 'intro' : 'recycle'
    };
  }).sort((a, b) => a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0);
  targets.forEach(t => totals[t.kind]++);

  dialogues.push({
    index: d + 1,
    id: 'cur-' + String(lastDlgNo + d + 1).padStart(3, '0'),
    scene: SCENES[d % SCENES.length],
    lv: unitLevel,
    targets
  });
}

const totalTargets = dialogues.reduce((a, d) => a + d.targets.length, 0);
const plan = {
  unit: unitId,
  level: unitLevel,
  generated: ledger.generated || reg.generated || '',
  dialogues
};

/* ── 출력 ──────────────────────────────────────────────────────── */
function buildMarkdown(p) {
  const lines = [];
  lines.push('# ' + p.unit + ' 커리큘럼 계획');
  lines.push('');
  lines.push('- 단원 레벨: ' + p.level);
  lines.push('- 대화 수: ' + p.dialogues.length);
  lines.push('- 목표 항목: ' + totalTargets);
  if (p.generated) lines.push('- 생성 기준: ' + p.generated + ' (원장 스냅샷)');
  if (coverageHead) lines.push('- 원장 요약: ' + coverageHead);
  lines.push('');
  lines.push('## 대화 요약');
  lines.push('');
  const head = ['대화', '장면', '레벨'].concat(KINDS).concat(['합계']);
  lines.push('| ' + head.join(' | ') + ' |');
  lines.push('|' + head.map((h, i) => i < 3 ? ' --- ' : ' ---: ').join('|') + '|');
  p.dialogues.forEach(d => {
    const c = {};
    KINDS.forEach(k => { c[k] = 0; });
    d.targets.forEach(t => { c[t.kind]++; });
    lines.push('| ' + [d.id, d.scene, d.lv].concat(KINDS.map(k => c[k])).concat([d.targets.length]).join(' | ') + ' |');
  });
  lines.push('| 합계 |  |  | ' + KINDS.map(k => totals[k]).join(' | ') + ' | ' + totalTargets + ' |');
  lines.push('');
  lines.push('## 종류별 합계');
  lines.push('');
  KINDS.forEach(k => lines.push('- ' + k + ': ' + totals[k]));
  lines.push('');
  lines.push('## 목표 목록');
  p.dialogues.forEach(d => {
    lines.push('');
    lines.push('### ' + d.id + ' · ' + d.scene + ' (' + d.targets.length + '개)');
    d.targets.forEach(t => {
      lines.push('- `' + t.uid + '` ' + t.kind + ' · ' + t.key + ' (lv ' + (t.lv == null ? '-' : t.lv) + ', ' + t.role + ')');
    });
  });
  lines.push('');
  return lines.join('\n');
}

const jsonPath = path.join(OUT, 'plan-' + unitId + '.json');
const mdPath = path.join(OUT, 'plan-' + unitId + '.md');
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(jsonPath, JSON.stringify(plan, null, 2) + '\n', 'utf8');
fs.writeFileSync(mdPath, buildMarkdown(plan), 'utf8');

console.log(unitId + ': ' + dialogues.length + ' dialogues, ' + totalTargets + ' targets ('
  + KINDS.map(k => KIND_CODE[k] + ' ' + totals[k]).join(', ') + ')');
if (dialogues.length) console.log('first dialogue ' + dialogues[0].id + ': ' + dialogues[0].targets.length + ' targets');
