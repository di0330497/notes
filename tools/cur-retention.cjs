#!/usr/bin/env node
/* cur-retention.cjs - plan the 2nd/3rd exposure (retention) wave.

   The ledger records exactly one curriculum exposure for many items.
   This tool spreads those items over fresh units in a DIFFERENT scene
   than their first appearance, rotating kinds so no basket is all kanji.

   사용: node tools/cur-retention.cjs [units=3] [targetsPerDlg=12]
     units         계획할 단원 수. 기본 3.
     targetsPerDlg 대화 한 편의 목표 수. 기본 12.

   출력: build/curriculum/ret-plan-<unit>.json
         build/curriculum/ret-plan-<unit>.md
   콘솔에는 ASCII 집계만 쓴다(Windows 콘솔 인코딩과 무관하게).
*/
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build', 'curriculum');
const REGISTRY_FILE = path.join(OUT, 'registry.json');
const LEDGER_FILE = path.join(OUT, 'ledger.json');
const CUR_DIR = path.join(ROOT, 'j', '2b10e90aebe237af55', 'data', 'curriculum');
const MANIFEST_FILE = path.join(CUR_DIR, '00-manifest.js');

/* 종류 회전 순서. 콘솔에는 ASCII 코드로만 찍는다. */
const KINDS = ['문형', '표현', '품사', '문법', '구어체', '활용표', '한자'];
const KIND_CODE = { '문형': 'PAT', '표현': 'EXP', '품사': 'POS', '문법': 'GRM', '구어체': 'SPK', '활용표': 'CNJ', '한자': 'KNJ' };
const SCENES = ['카페', '편의점', '대학', '집·일상', '직장·사무실', '전철·교통', '상점가', '도서관', '병원·약국', '식당·이자카야'];
const LEVEL_ORDER = ['5', '4', '3', '2', '1'];
/* 기존 단원들처럼 한 단원에 네 편씩. */
const DIALOGUES_PER_UNIT = 4;
/* 한자 등급 → 대략 JLPT. 대화 레벨(중앙값) 계산에만 쓴다. */
const KANJI_LV = { '1': 5, '2': 5, '3': 4, '4': 4, '5': 3, '6': 3, '8': 2, '20': 4, '9': 1, '10': 1 };

const DEFAULT_UNITS = 3;
const DEFAULT_TARGETS_PER_DLG = 12;

function fail(msg) {
  console.error('cur-retention: ' + msg);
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
const pad3 = n => String(n).padStart(3, '0');

/* ── CLI ─────────────────────────────────────────────────────────── */
const argv = process.argv.slice(2);
let startArg = null;
if (argv.length && /^u\d+$/i.test(String(argv[0]))) startArg = argv.shift();
if (argv.length > 2) fail('usage: node tools/cur-retention.cjs [startUnit] [units=3] [targetsPerDlg=12]');
function posInt(raw, name, def, max) {
  if (raw == null) return def;
  if (!/^\d+$/.test(String(raw))) fail(name + ' must be a positive integer, got: ' + raw);
  const n = parseInt(raw, 10);
  if (n < 1) fail(name + ' must be at least 1');
  if (n > max) fail(name + ' is too large (max ' + max + ')');
  return n;
}
const nUnits = posInt(argv[0], 'units', DEFAULT_UNITS, 50);
const perDlg = posInt(argv[1], 'targetsPerDlg', DEFAULT_TARGETS_PER_DLG, 100);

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
const manifestUnits = parseManifest(manifestSrc);

/* ── curriculum dialogues ───────────────────────────────────────── */
/* 원장과 같은 순서(00-manifest 먼저, 그다음 cur-NN)로 읽는다. */
let curFiles = fs.readdirSync(CUR_DIR).filter(f => f.endsWith('.js'));
curFiles.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
let DLG;
try {
  new Function(curFiles.map(f => fs.readFileSync(path.join(CUR_DIR, f), 'utf8')).join('\n;\n')
    + '\n;globalThis.__RET={DLG:CURRICULUM};')();
  DLG = globalThis.__RET.DLG;
} catch (e) {
  fail('cannot evaluate curriculum files: ' + e.message);
}
if (!Array.isArray(DLG)) fail('curriculum files did not define CURRICULUM');

/* ── 다음 단원·대화 번호 ────────────────────────────────────────── */
const lastUnitNo = manifestUnits.reduce((m, u) => {
  const n = parseInt(String(u.id).replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? Math.max(m, n) : m;
}, 0);
const startUnitNo = startArg ? parseInt(startArg.replace(/\D/g, ''), 10) : lastUnitNo + 1;

let lastDlgNo = 0;
manifestUnits.forEach(u => u.dialogues.forEach(id => {
  const m = /^cur-(\d+)$/.exec(id);
  if (m) lastDlgNo = Math.max(lastDlgNo, parseInt(m[1], 10));
}));
DLG.forEach(d => {
  const m = /^cur-(\d+)$/.exec(String(d && d.id));
  if (m) lastDlgNo = Math.max(lastDlgNo, parseInt(m[1], 10));
});
/* 다른 배분기가 이미 잡아 둔 대화 번호와 겹치지 않게 계획 파일도 본다. */
const PLAN_DIR = path.join(ROOT, 'build', 'curriculum');
if (fs.existsSync(PLAN_DIR)) {
  fs.readdirSync(PLAN_DIR).filter(f => /^plan.*\.json$/.test(f)).forEach(f => {
    const t = fs.readFileSync(path.join(PLAN_DIR, f), 'utf8');
    for (const m of t.matchAll(/"cur-(\d+)"/g)) lastDlgNo = Math.max(lastDlgNo, parseInt(m[1], 10));
  });
}
let nextDlgNo = lastDlgNo + 1;

/* ── 입력 ───────────────────────────────────────────────────────── */
const reg = readJson(REGISTRY_FILE, 'registry');
if (!Array.isArray(reg.items)) fail('registry.json does not contain an items array');
const ledger = readJson(LEDGER_FILE, 'ledger');
if (!Array.isArray(ledger.items)) fail('ledger.json does not contain an items array');
const generated = ledger.generated || reg.generated || '';

const regByUid = new Map();
reg.items.forEach(it => { if (it && it.uid) regByUid.set(it.uid, it); });

/* ── firstSeen: 처음 target 된 대화 ─────────────────────────────── */
/* 원장과 같은 정규화를 쓴다(같은 항목이 같은 키로 묶이도록). */
const norm = s => String(s == null ? '' : s)
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\{([^{}]+)\}/g, '$1').replace(/\[([^\]]+)\]/g, '$1')
  .replace(/[〜～]/g, '～').replace(/[\s（）()「」]/g, '').replace(/[／/]/g, '/').toLowerCase();
const toPlain = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
const toSpoken = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');

/* 항목이 줄에 나올 만한 표면형 후보(원장과 같은 규칙). */
function variantsOf(it) {
  if (it.kind === '한자') return []; /* 한자는 글자 단위로 따로 본다 */
  const out = new Set();
  const add = v => { v = norm(v).replace(/[〜～]/g, ''); if (v.length >= 2) out.add(v); };
  const key = String(it.key || '');
  for (const m of key.matchAll(/\[([^\]|]+)\|([^\]]+)\]/g)) { add(m[1]); add(m[2]); }
  key.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').split(/[／/]/).forEach(seg => {
    seg.split(/\s+/).forEach(add);
    add(seg);
  });
  if (out.size === 0 || /\s/.test(key)) {
    const ex = String((it.example && it.example.s) || '');
    for (const m of ex.matchAll(/\{([^{}]*)\}/g)) add(m[1]);
  }
  return [...out];
}

function buildFirstSeen() {
  const IDX = new Map();
  reg.items.forEach((x, i) => IDX.set(x.kind + '\u0000' + (x.norm != null ? x.norm : norm(x.key)), i));
  const first = new Array(reg.items.length).fill(null);

  /* 1) 줄의 targets 가 정본. 대화 순서대로 처음 나온 곳을 기록한다. */
  DLG.forEach(d => {
    (d.lines || []).forEach(l => {
      (l.targets || []).forEach(t => {
        const i = IDX.get(t.kind + '\u0000' + norm(t.key));
        if (i != null && !first[i]) first[i] = { id: d.id, scene: d.scene };
      });
    });
  });

  /* 2) target 없이 줄 텍스트로만 잡힌 항목은 원장과 같은 방법으로
     처음 나온 대화를 찾는다(avoidScene 을 비우지 않기 위해). */
  const VARS = reg.items.map(variantsOf);
  const BY2 = new Map(), BY3 = new Map();
  VARS.forEach((vars, i) => vars.forEach(v => {
    const map = v.length === 2 ? BY2 : BY3;
    const k = v.slice(0, v.length === 2 ? 2 : 3);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push([i, v]);
  }));
  const KANJI_IDX = new Map();
  reg.items.forEach((x, i) => { if (x.kind === '한자') KANJI_IDX.set(String(x.key), i); });

  DLG.forEach(d => {
    (d.lines || []).forEach(l => {
      const plain = toPlain(l.s);
      const text = plain + '\u0000' + toSpoken(l.s);
      const hit = new Set();
      for (let p = 0; p < text.length; p++) {
        const c3 = text.slice(p, p + 3), c2 = text.slice(p, p + 2);
        if (c3.length === 3 && BY3.has(c3)) for (const [i, v] of BY3.get(c3)) if (!hit.has(i) && text.startsWith(v, p)) hit.add(i);
        if (c2.length === 2 && BY2.has(c2)) for (const [i, v] of BY2.get(c2)) if (!hit.has(i) && text.startsWith(v, p)) hit.add(i);
      }
      for (const ch of new Set([...plain])) {
        const i = KANJI_IDX.get(ch);
        if (i != null) hit.add(i);
      }
      hit.forEach(i => { if (!first[i]) first[i] = { id: d.id, scene: d.scene }; });
    });
  });

  const byUid = new Map();
  reg.items.forEach((x, i) => { if (first[i]) byUid.set(x.uid, first[i]); });
  return byUid;
}

const firstByUid = buildFirstSeen();

/* ── 후보 고르기 ────────────────────────────────────────────────── */
/* 커리큘럼 노출이 한 번뿐이고, 줄+목표 합이 1~2인 항목. */
const seen = new Set();
const candidates = [];
for (const it of ledger.items) {
  if (!it || !it.uid || seen.has(it.uid)) continue;
  seen.add(it.uid);
  if (!KINDS.includes(it.kind)) continue;
  const cur = it.cur || {};
  const curLines = Number(cur.lines) || 0;
  const curTargets = Number(cur.targets) || 0;
  const curDialogs = Number(cur.dialogs) || 0;
  const exposure = curLines + curTargets;
  if (!(curDialogs <= 1)) continue;
  if (!(exposure >= 1 && exposure <= 2)) continue;
  const r = regByUid.get(it.uid);
  const rawLv = r && r.level != null ? r.level : it.lv;
  const f = firstByUid.get(it.uid);
  candidates.push({
    uid: it.uid,
    kind: it.kind,
    key: r ? r.key : it.key,
    lv: rawLv == null ? null : String(rawLv),
    firstSeen: f ? f.id : null,
    avoidScene: f ? f.scene : null
  });
}
if (!candidates.length) fail('no retention candidates found in the ledger');

function levelRank(lv) {
  const s = lv == null ? '' : String(lv);
  const i = LEVEL_ORDER.indexOf(s);
  if (i >= 0) return i;                                      /* 5 → 4 → 3 → 2 → 1 */
  const n = Number(s);
  if (s !== '' && Number.isFinite(n) && n > 0) return 10 + n; /* 6, 8, 9 ... */
  return 1000;                                               /* 0, null, 모르는 값 */
}

/* 종류별 큐. 같은 종류 안에서는 쉬운 레벨(5)부터, 같으면 uid 순. */
const queues = new Map(KINDS.map(k => [k, []]));
candidates.forEach(c => queues.get(c.kind).push(c));
queues.forEach(q => q.sort((a, b) => (levelRank(a.lv) - levelRank(b.lv))
  || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0)));

/* 대화 레벨: 목표들의 JLPT 값 중앙값(기존 웨이브와 같은 방식). */
function jlptOf(t) {
  if (t.kind === '한자') return KANJI_LV[String(t.lv)] || 3;
  const n = parseInt(t.lv, 10);
  return Number.isFinite(n) && n >= 1 && n <= 5 ? n : 3;
}

/* ── 단원별 바구니 ─────────────────────────────────────────────── */
const totals = {};
KINDS.forEach(k => { totals[k] = 0; });
const used = new Set();
let sceneCursor = 0;
const plans = [];

for (let u = 0; u < nUnits; u++) {
  const unitId = 'u' + pad2(startUnitNo + u);
  const dialogues = [];
  const unitScenes = new Set();
  for (let d = 0; d < DIALOGUES_PER_UNIT; d++) {
    const picked = [];
    let rot = 0, guard = 0;
    while (picked.length < perDlg && guard < 2000) {
      const kind = KINDS[rot % KINDS.length];
      rot++;
      guard++;
      const q = queues.get(kind);
      if (!q || !q.length) continue;
      const it = q.shift();
      if (used.has(it.uid)) continue;
      used.add(it.uid);
      picked.push(it);
    }
    if (!picked.length) break;

    /* 장면: 회전 목록에서 이 대화 목표들의 avoidScene 을 피해 고른다.
       (단원 전체의 avoidScene 합집합은 거의 모든 장면을 덮어서 엄격히
        지킬 수 없으므로, 대화 하나 단위로 지킨다.) */
    const banned = new Set(picked.map(p => p.avoidScene).filter(Boolean));
    let scene = null;
    /* 1순위: 이 단원에서 아직 안 쓴 장면, 2순위: 금지만 피한 장면. */
    for (let pass = 0; pass < 2 && !scene; pass++) {
      for (let i = 0; i < SCENES.length; i++) {
        const s = SCENES[(sceneCursor + i) % SCENES.length];
        if (banned.has(s)) continue;
        if (pass === 0 && unitScenes.has(s)) continue;
        scene = s;
        sceneCursor = (sceneCursor + i + 1) % SCENES.length;
        break;
      }
    }
    if (!scene) { /* 모든 장면이 금지면 회전 순서를 그대로 따른다 */
      scene = SCENES[sceneCursor % SCENES.length];
      sceneCursor = (sceneCursor + 1) % SCENES.length;
    }
    unitScenes.add(scene);

    const lvs = picked.map(jlptOf).sort((a, b) => a - b);
    const dlgLv = String(lvs[Math.floor(lvs.length / 2)] || 3);

    /* 결정적 출력: 바구니 끝에서 uid 로 정렬. */
    picked.sort((a, b) => (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
    const targets = picked.map(p => {
      totals[p.kind]++;
      return {
        uid: p.uid,
        kind: p.kind,
        key: p.key,
        lv: p.lv,
        firstSeen: p.firstSeen,
        avoidScene: p.avoidScene,
        role: 'recycle'
      };
    });

    dialogues.push({ id: 'cur-' + pad3(nextDlgNo++), scene, lv: dlgLv, targets });
  }
  if (!dialogues.length) break;
  plans.push({ unit: unitId, kind: 'retention', generated, dialogues });
}

/* ── 출력 ──────────────────────────────────────────────────────── */
const mdKey = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

function buildMarkdown(plan) {
  const L = [];
  const n = plan.dialogues.reduce((a, d) => a + d.targets.length, 0);
  L.push('# ' + plan.unit + ' 재노출(retention) 계획');
  L.push('');
  L.push('- 생성 기준: ' + (plan.generated || '-'));
  L.push('- 대화 수: ' + plan.dialogues.length);
  L.push('- 목표 항목: ' + n);
  L.push('');
  plan.dialogues.forEach(d => {
    L.push('## ' + d.id + ' · ' + d.scene + ' · lv ' + d.lv + ' (' + d.targets.length + '개)');
    L.push('');
    L.push('| uid | 종류 | 키 | lv | firstSeen |');
    L.push('| --- | --- | --- | --- | --- |');
    d.targets.forEach(t => {
      L.push('| `' + t.uid + '` | ' + t.kind + ' | ' + mdKey(t.key) + ' | '
        + (t.lv == null ? '-' : t.lv) + ' | ' + (t.firstSeen || '-') + ' |');
    });
    L.push('');
  });
  return L.join('\n');
}

fs.mkdirSync(OUT, { recursive: true });
plans.forEach(plan => {
  fs.writeFileSync(path.join(OUT, 'ret-plan-' + plan.unit + '.json'),
    JSON.stringify(plan, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT, 'ret-plan-' + plan.unit + '.md'),
    buildMarkdown(plan), 'utf8');
});

/* ── ASCII 요약 ────────────────────────────────────────────────── */
const dlgCount = plans.reduce((a, p) => a + p.dialogues.length, 0);
const targetCount = plans.reduce((a, p) => a + p.dialogues.reduce((b, d) => b + d.targets.length, 0), 0);
console.log('retention: ' + plans.length + ' units, ' + dlgCount + ' dialogues, ' + targetCount + ' targets ('
  + KINDS.map(k => KIND_CODE[k] + ' ' + totals[k]).join(', ') + ')');
console.log('units: ' + plans.map(p => p.unit).join(', '));
const firstDlg = plans.length ? plans[0].dialogues[0] : null;
if (firstDlg) {
  const t = firstDlg.targets[0];
  console.log('first unit ' + plans[0].unit + ' / ' + firstDlg.id + ': '
    + t.uid + ' (' + KIND_CODE[t.kind] + ') firstSeen ' + (t.firstSeen || '-') + ' avoid ' + (t.avoidScene ? 'set' : '-'));
}
