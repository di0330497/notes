#!/usr/bin/env node
/* tools/taxonomy-report.cjs — 새 패싯 택소노미 검증 리포트
 *
 * 데이터 스크립트를 사이트와 같은 순서(클래식 스크립트)로 하나의 vm 컨텍스트에
 * 올린 뒤 taxonomy.js / taxonomy-map2.js / taxonomy-apply.js 를 실행하고,
 * 각 항목에 붙은 fn(패싯) / reg(레지스터) 태그를 집계한다.
 *
 * 출력: build/taxonomy-report.txt (전체 리포트) + 표준출력(짧은 요약)
 * 사용: node tools/taxonomy-report.cjs [--full]
 *   --full  전체 리포트를 표준출력에도 찍는다.
 *
 * 종료 코드: 0 = 깨끗함, 1 = 매핑 안 된 옛 키 또는 태그 없는 항목이 있음
 *            (taxonomy 파일이 아직 없을 때도 1)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'j', '2b10e90aebe237af55', 'data');
const OUT_DIR = path.join(ROOT, 'build');
const OUT_FILE = path.join(OUT_DIR, 'taxonomy-report.txt');
const PRINT_FULL = process.argv.includes('--full');

/* ── 로드 순서: 사이트의 클래식 스크립트 순서 그대로 ── */
const DATA_FILES = [
  'colloquial.js', 'colloquial-2.js', 'dialect.js', 'slang.js', 'slang-2026.js',
  'pos-josa.js', 'pos-fukushi.js', 'pos-other.js', 'pos-verb.js', 'pos-noun.js',
  'pos-words.js', 'pos-keiyou-2.js', 'pos-wasei.js',
  'patterns.js', 'grammar.js', 'expressions.js', 'expr-vocab.js', 'expr-ko.js',
  'conjugation.js', 'conjugation-ex.js',
  'n2-pos.js', 'n2-conj.js', 'n2-spoken.js', 'n2-expr.js', 'n2-pat-ex.js',
  'n2-gram.js', 'n2-pos2.js', 'n2-spoken2.js', 'n2-pat-ex2.js',
];
const TAXO_FILES = ['taxonomy.js', 'taxonomy-map2.js', 'taxonomy-apply.js'];
const REQUIRED_FILES = DATA_FILES.concat(TAXO_FILES);

function die(lines) {
  console.error('[taxonomy-report] ' + lines[0]);
  for (const line of lines.slice(1)) console.error('  ' + line);
  process.exit(1);
}

/* ── 파일 존재 확인 (taxonomy 파일은 다른 에이전트가 나중에 만든다) ── */
const missing = REQUIRED_FILES.filter(f => !fs.existsSync(path.join(DATA_DIR, f)));
if (missing.length) {
  die([
    'required data/taxonomy files are missing.',
    'under ' + DATA_DIR + ':',
    ...missing.map(f => '- ' + f),
    'Run this again after taxonomy.js / taxonomy-map2.js / taxonomy-apply.js exist.',
  ]);
}

/* ─────────────────────────────────────────────────────────────
 * 1. 클래식 스크립트 로드
 * ───────────────────────────────────────────────────────────── */
const context = vm.createContext({ console });

function loadFile(name) {
  const file = path.join(DATA_DIR, name);
  const code = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  try {
    vm.runInContext(code, context, { filename: file, timeout: 60000 });
  } catch (err) {
    die([
      'failed to load ' + name + ': ' + (err && err.message ? err.message : String(err)),
      String((err && err.stack) || '').split('\n').slice(1, 6).join('\n'),
    ]);
  }
}

function evalIn(expr, fallback) {
  try {
    return vm.runInContext(expr, context);
  } catch (err) {
    return fallback;
  }
}

function readGlobal(name) {
  return evalIn('typeof ' + name + ' === "undefined" ? undefined : ' + name, undefined);
}

/* 데이터 파일 먼저 (taxonomy 이전 상태를 스냅숏하려고 여기서 끊는다) */
for (const f of DATA_FILES) loadFile(f);

/* POS 계열은 여러 파일에 흩어져 있으므로 한 배열로 합친다. */
const POS_EXPR = '[].concat(' + [
  'POS_JOSA', 'POS_ADV', 'POS_OTHER', 'POS_VERB', 'POS_NOUN', 'POS_WASEI', 'POS_WORDS',
].map(n => 'typeof ' + n + ' !== "undefined" ? ' + n + ' : []').join(', ') + ')';

/* 탭 정의: id/aliases 는 TAXO_MAP 의 탭 키를 찾을 때 쓴다.
 * oldFields 는 옛 키 후보 필드. TAXO_MAP 과 가장 잘 맞는 필드를 자동으로 고른다. */
const TAB_DEFS = [
  { id: 'patterns', label: '문형', aliases: ['patterns', 'pattern', 'pats', 'pat', '문형'], expr: 'PATS', oldFields: ['cat', 'clu', 'pat'] },
  { id: 'grammar', label: '문법', aliases: ['grammar', 'gram', '문법'], expr: 'GRAMMAR', oldFields: ['ch', 'cn', 't'] },
  { id: 'conjugation', label: '활용', aliases: ['conjugation', 'conj', '활용', '활용표'], expr: 'CONJ', oldFields: ['g', 'gn', 'id', 't'] },
  { id: 'spoken', label: '구어체', aliases: ['spoken', 'colloquial', 'coll', '회화', '구어체'], expr: 'SPOKEN', oldFields: ['sec', 'sn', 't'] },
  { id: 'expressions', label: '표현', aliases: ['expressions', 'expression', 'expr', '표현'], expr: 'EXPR', oldFields: ['cat', 'expr'] },
  { id: 'pos', label: '품사', aliases: ['pos', 'parts-of-speech', 'words', 'pos-words', '품사'], expr: POS_EXPR, oldFields: ['g', 'p', 'c', 'w', 't'] },
];

const FN_FIELDS = ['fn', 'fns', 'facets', 'facet'];
const REG_FIELDS = ['reg', 'regs', 'register', 'registers'];

/* taxonomy 이전 상태: 항목 + 옛 키 후보 필드 값 스냅숏 */
const base = TAB_DEFS.map(def => {
  const value = evalIn(def.expr, undefined);
  const items = Array.isArray(value) ? value : [];
  const fields = items.map(it => {
    const out = {};
    if (it && typeof it === 'object') {
      for (const f of def.oldFields) {
        const v = it[f];
        if (typeof v === 'string' && v.trim()) out[f] = v.trim();
        else if (typeof v === 'number') out[f] = String(v);
      }
    }
    return out;
  });
  return { def, items, fields };
});

/* taxonomy 파일: 마지막에 로드하고 applyTaxonomy() 가 여기서 실행된다. */
for (const f of TAXO_FILES) loadFile(f);

const TAXO_FN_RAW = readGlobal('TAXO_FN');
const TAXO_REG_RAW = readGlobal('TAXO_REG');
const TAXO_MAP_RAW = readGlobal('TAXO_MAP');
const TAXO_REG_MAP_RAW = readGlobal('TAXO_REG_MAP');
const applyFn = readGlobal('applyTaxonomy');

/* ─────────────────────────────────────────────────────────────
 * 2. 공용 헬퍼 (vm 안의 객체는 다른 realm 이라 instanceof 를 쓰지 않는다)
 * ───────────────────────────────────────────────────────────── */
const isMapLike = x => !!x && typeof x === 'object'
  && typeof x.get === 'function' && typeof x.set === 'function'
  && typeof x.has === 'function' && typeof x.forEach === 'function';
const isSetLike = x => !!x && typeof x === 'object'
  && typeof x.add === 'function' && typeof x.has === 'function'
  && typeof x.forEach === 'function';

function splitKey(s) {
  s = String(s == null ? '' : s).trim();
  if (!s) return [];
  if (s.includes('::')) return s.split('::').map(x => x.trim()).filter(Boolean);
  if (/\s>\s/.test(s)) return s.split(/\s*>\s*/).map(x => x.trim()).filter(Boolean);
  if (s.includes('/')) return s.split('/').map(x => x.trim()).filter(Boolean);
  if (/^[^.\s]+(?:\.[^.\s]+)+$/.test(s)) return s.split('.');
  return [s];
}

function toList(value) {
  const out = [];
  const seen = new Set();
  const add = s => {
    s = String(s == null ? '' : s).trim();
    if (!s || seen.has(s)) return;
    seen.add(s);
    out.push(s);
  };
  (function walk(x) {
    if (x == null || x === false) return;
    if (typeof x === 'string') {
      const s = x.trim();
      if (!s) return;
      if (/[|,]/.test(s)) s.split(/[|,]/).forEach(add);
      else add(s);
      return;
    }
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (isMapLike(x)) { x.forEach((v, k) => { if (v) add(k); }); return; }
    if (isSetLike(x)) { x.forEach(add); return; }
    if (typeof x === 'object') {
      for (const [k, v] of Object.entries(x)) if (v) add(k);
    }
  })(value);
  return out;
}

function getField(item, names) {
  if (!item || typeof item !== 'object') return undefined;
  for (const n of names) {
    if (item[n] != null) return item[n];
    const nested = item.x;
    if (nested && typeof nested === 'object' && nested[n] != null) return nested[n];
  }
  return undefined;
}

function normalizeMap(raw) {
  if (raw == null) return null;
  const map = new Map();
  if (isMapLike(raw)) {
    raw.forEach((v, k) => map.set(String(k), v));
    return map;
  }
  if (Array.isArray(raw)) {
    for (const e of raw) {
      if (Array.isArray(e) && e.length >= 2) map.set(String(e[0]), e[1]);
      else if (e && typeof e === 'object') {
        const k = e.from != null ? e.from : (e.old != null ? e.old : (e.oldKey != null ? e.oldKey : (e.key != null ? e.key : e.src)));
        const v = e.to != null ? e.to : (e.new != null ? e.new : (e.newKey != null ? e.newKey : (e.fn != null ? e.fn : e.target)));
        if (k != null) map.set(String(k), v);
      }
    }
    return map.size ? map : null;
  }
  if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) map.set(String(k), v);
    return map;
  }
  return null;
}

function normalizeTopMap(raw) {
  if (raw == null) return null;
  if (isMapLike(raw) || (typeof raw === 'object' && !Array.isArray(raw))) return normalizeMap(raw);
  if (Array.isArray(raw)) {
    const map = new Map();
    for (const e of raw) {
      if (Array.isArray(e) && e.length >= 2) map.set(String(e[0]), e[1]);
      else if (e && typeof e === 'object') {
        const k = e.tab != null ? e.tab : (e.group != null ? e.group : (e.kind != null ? e.kind : (e.from != null ? e.from : (e.old != null ? e.old : e.key))));
        const v = e.map != null ? e.map : (e.mapping != null ? e.mapping : (e.to != null ? e.to : (e.new != null ? e.new : (e.fn != null ? e.fn : e.value))));
        if (k != null) map.set(String(k), v);
      }
    }
    return map.size ? map : null;
  }
  return null;
}

/* ─────────────────────────────────────────────────────────────
 * 3. TAXO_FN 정규화 (여러 모양을 받아 parent/child 트리로)
 * ───────────────────────────────────────────────────────────── */
const NON_KEY_FIELDS = new Set(['label', 'title', 'desc', 'description', 'color', 'icon', 'order']);

function normalizeFn(raw) {
  const parentOf = new Map();
  const childrenOf = new Map();
  const all = new Set();

  const addKey = k => {
    if (k == null) return;
    k = String(k).trim();
    if (k) all.add(k);
  };
  const addPair = (parent, child) => {
    if (parent == null || child == null) return;
    parent = String(parent).trim();
    child = String(child).trim();
    if (!parent || !child) return;
    if (parent === child) { addKey(child); return; }
    addKey(parent); addKey(child);
    if (!parentOf.has(child)) parentOf.set(child, parent);
    if (!childrenOf.has(parent)) childrenOf.set(parent, []);
    const arr = childrenOf.get(parent);
    if (!arr.includes(child)) arr.push(child);
  };

  const walk = (node, parent) => {
    if (node == null) return;

    if (typeof node === 'string') {
      const parts = splitKey(node);
      parts.forEach((part, i) => {
        if (i === 0) {
          if (parent == null) addKey(part);
          else addPair(parent, part);
        } else addPair(parts[i - 1], part);
      });
      return;
    }

    if (Array.isArray(node)) {
      /* [parent, child] / [parent, [children]] 쌍 */
      if (node.length === 2 && typeof node[0] === 'string'
        && (typeof node[1] === 'string' || Array.isArray(node[1]))) {
        if (typeof node[1] === 'string') addPair(node[0], node[1]);
        else { addKey(node[0]); walk(node[1], node[0]); }
        return;
      }
      for (const el of node) {
        if (Array.isArray(el) && el.length >= 2
          && typeof el[0] === 'string' && typeof el[1] === 'string') addPair(el[0], el[1]);
        else walk(el, parent);
      }
      return;
    }

    if (isMapLike(node)) {
      node.forEach((v, k) => {
        addKey(k);
        if (v != null) walk(v, String(k));
      });
      return;
    }

    if (typeof node === 'object') {
      /* {key, parent, children} 서술자 */
      const key = node.key != null ? node.key : (node.id != null ? node.id : (node.fn != null ? node.fn : (node.child != null ? node.child : (node.name != null ? node.name : node.k))));
      const hasParentProp = 'parent' in node || 'p' in node || 'parentKey' in node;
      const p = 'parent' in node ? node.parent : ('p' in node ? node.p : node.parentKey);
      const kids = node.children != null ? node.children : (node.sub != null ? node.sub : (node.items != null ? node.items : (node.values != null ? node.values : (node.members != null ? node.members : node.facets))));
      if (typeof key === 'string' && (hasParentProp || kids !== undefined || node.label !== undefined)) {
        const parts = splitKey(key);
        let prev = hasParentProp
          ? (p != null ? String(p) : null)
          : (parent != null ? parent : null);
        for (const part of parts) {
          if (prev == null) addKey(part);
          else addPair(prev, part);
          prev = part;
        }
        if (kids !== undefined) walk(kids, prev);
        return;
      }

      const entries = Object.entries(node).filter(([k]) => !NON_KEY_FIELDS.has(k));
      if (!entries.length) return;
      const keys = entries.map(([k]) => k);
      const vals = entries.map(([, v]) => v);

      if (vals.every(v => typeof v === 'string')) {
        /* 전부 문자열: parent→child / child→parent / flat(label) 판별 */
        const keySet = new Set(keys);
        const valSet = new Set(vals);
        const repeated = vals.length > valSet.size;
        const overlap = [...valSet].filter(v => keySet.has(v)).length;
        const avg = a => a.reduce((s, x) => s + String(x).length, 0) / (a.length || 1);
        const keyLen = avg(keys);
        const valLen = avg(vals);
        let mode = 'flat';
        if (repeated || overlap >= 2) mode = 'child-parent';
        else if (keyLen * 1.3 < valLen) mode = 'parent-child';
        else if (valLen * 1.3 < keyLen) mode = 'child-parent';
        if (mode === 'child-parent') for (const [k, v] of entries) addPair(v, k);
        else if (mode === 'parent-child') for (const [k, v] of entries) addPair(k, v);
        else for (const k of keys) { if (parent == null) addKey(k); else addPair(parent, k); }
        return;
      }

      /* 값이 배열/객체: 키를 노드로 보고 재귀 */
      for (const [k, v] of entries) {
        if (parent == null) addKey(k);
        else addPair(parent, k);
        walk(v, k);
      }
    }
  };

  walk(raw, null);
  return { parentOf, childrenOf, all };
}

const fnTree = normalizeFn(TAXO_FN_RAW);

/* TAXO_FN 이 비어 있으면 TAXO_MAP 의 새 키 값에서 트리를 보충한다. */
function collectStrings(x, out) {
  if (x == null) return;
  if (typeof x === 'string') { out.add(x); return; }
  if (typeof x !== 'object') return;
  if (Array.isArray(x)) {
    for (const e of x) {
      if (Array.isArray(e) && e.length >= 2) collectStrings(e[1], out);
      else collectStrings(e, out);
    }
    return;
  }
  if (isMapLike(x)) { x.forEach((v, k) => { if (k !== '*') collectStrings(v, out); }); return; }
  const target = x.to != null ? x.to : (x.new != null ? x.new : (x.newKey != null ? x.newKey : (x.fn != null ? x.fn : x.target)));
  if (target !== undefined) { collectStrings(target, out); return; }
  for (const [k, v] of Object.entries(x)) {
    if (k === '*') continue;
    collectStrings(v, out);
  }
}

if (!fnTree.all.size) {
  const strings = new Set();
  collectStrings(TAXO_MAP_RAW, strings);
  for (const s of strings) {
    let prev = null;
    for (const part of splitKey(s)) {
      fnTree.all.add(part);
      if (prev) {
        if (!fnTree.parentOf.has(part)) fnTree.parentOf.set(part, prev);
        if (!fnTree.childrenOf.has(prev)) fnTree.childrenOf.set(prev, []);
        if (!fnTree.childrenOf.get(prev).includes(part)) fnTree.childrenOf.get(prev).push(part);
      }
      prev = part;
    }
  }
}

/* ─────────────────────────────────────────────────────────────
 * 4. TAXO_REG 정규화
 * ───────────────────────────────────────────────────────────── */
function normalizeRegList(raw) {
  const out = [];
  const seen = new Set();
  const add = s => {
    s = String(s == null ? '' : s).trim();
    if (!s || seen.has(s)) return;
    seen.add(s);
    out.push(s);
  };
  (function walk(x) {
    if (x == null) return;
    if (typeof x === 'string') { const p = splitKey(x); add(p[p.length - 1]); return; }
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (isMapLike(x)) { x.forEach((v, k) => add(k)); return; }
    if (typeof x === 'object') {
      const key = x.key != null ? x.key : (x.id != null ? x.id : (x.reg != null ? x.reg : (x.name != null ? x.name : x.k)));
      if (typeof key === 'string') { add(key); return; }
      Object.keys(x).forEach(add);
    }
  })(raw);
  return out;
}

const regList = normalizeRegList(TAXO_REG_RAW);

/* ─────────────────────────────────────────────────────────────
 * 5. 탭별 TAXO_MAP 찾기
 * ───────────────────────────────────────────────────────────── */
const topMap = normalizeTopMap(TAXO_MAP_RAW);
const regTopMap = normalizeTopMap(TAXO_REG_MAP_RAW);
const normName = s => String(s).toLowerCase().replace(/[\s_]+/g, '-');

function resolveTabMap(top, def) {
  if (!top) return { key: null, map: null };
  const aliases = [def.id].concat(def.aliases);
  for (const a of aliases) {
    if (top.has(a)) return { key: a, map: normalizeMap(top.get(a)) };
  }
  const byNorm = new Map();
  for (const k of top.keys()) {
    const n = normName(k);
    if (!byNorm.has(n)) byNorm.set(n, k);
  }
  for (const a of aliases) {
    const k = byNorm.get(normName(a));
    if (k !== undefined) return { key: k, map: normalizeMap(top.get(k)) };
  }
  /* 탭 구분 없이 옛 키 → 새 키 하나로 된 flat map 인 경우 */
  const vals = [...top.values()];
  if (vals.length && vals.every(v => typeof v === 'string' || typeof v === 'number' || Array.isArray(v))) {
    return { key: '(flat)', map: normalizeMap(top) };
  }
  return { key: null, map: null };
}

for (const b of base) {
  b.mapInfo = resolveTabMap(topMap, b.def);
  b.map = b.mapInfo.map;
}

/* ─────────────────────────────────────────────────────────────
 * 6. 항목 수집: fn / reg
 * ───────────────────────────────────────────────────────────── */
const records = [];
let globalIndex = 0;
for (const b of base) {
  b.records = b.items.map((item, i) => {
    const rec = {
      gi: globalIndex++,
      tab: b.def.id,
      item,
      fn: toList(getField(item, FN_FIELDS)),
      reg: toList(getField(item, REG_FIELDS)),
      fields: b.fields[i],
    };
    return rec;
  });
  records.push(...b.records);
}

/* 옛 키: 후보 필드 중 TAXO_MAP 과 가장 잘 맞는 필드를 고른 뒤,
 * 그 필드가 없는 항목은 다음 후보 필드로 대체한다. */
for (const b of base) {
  const map = b.map;
  let best = null;
  b.fieldStats = [];
  for (const f of b.def.oldFields) {
    const vals = new Set();
    for (const fm of b.fields) if (fm[f]) vals.add(fm[f]);
    if (!vals.size) continue;
    let mapped = 0;
    for (const v of vals) if (v !== '*' && map && map.has(v)) mapped++;
    /* "*" 는 나중의 unmapped 판정에만 쓰고, 필드 선택은 실제 매핑 수로 한다. */
    const coverage = map ? mapped / vals.size : 0;
    const stat = { field: f, distinct: vals.size, mapped, coverage };
    b.fieldStats.push(stat);
    const score = coverage * 1e9 + mapped;
    const bestScore = best ? best.coverage * 1e9 + best.mapped : -1;
    if (!best || score > bestScore) best = stat;
  }
  b.bestField = best ? best.field : (b.def.oldFields[0] || null);
  b.oldKeys = new Set();
  b.noOldKey = 0;
  const order = b.bestField
    ? [b.bestField].concat(b.def.oldFields.filter(f => f !== b.bestField))
    : b.def.oldFields;
  for (const rec of b.records) {
    let key = null;
    for (const f of order) if (rec.fields[f]) { key = rec.fields[f]; break; }
    rec.oldKey = key;
    if (key == null) b.noOldKey++;
    else b.oldKeys.add(key);
  }
}

/* ─────────────────────────────────────────────────────────────
 * 7. 집계
 * ───────────────────────────────────────────────────────────── */
const tabIds = base.map(b => b.def.id);
const tabLabel = id => (base.find(b => b.def.id === id) || { def: { label: id } }).def.label;
const fmt = n => Number(n).toLocaleString('en-US');
const pct = (a, b) => (b ? (a * 100 / b).toFixed(1) : '0.0');

/* 탭별 */
const tabStats = base.map(b => {
  const total = b.records.length;
  const tagged = b.records.filter(r => r.fn.length > 0).length;
  return { id: b.def.id, label: b.def.label, total, tagged, untagged: total - tagged };
});
const grandTotal = tabStats.reduce((s, t) => s + t.total, 0);
const grandTagged = tabStats.reduce((s, t) => s + t.tagged, 0);
const grandUntagged = grandTotal - grandTagged;

/* fn 키 관측 */
const observedFn = new Set();
for (const r of records) for (const k of r.fn) observedFn.add(k);

function parentOfKey(k) {
  if (fnTree.parentOf.has(k)) return fnTree.parentOf.get(k);
  if (fnTree.childrenOf.has(k)) return k;
  if (fnTree.all.size && fnTree.parentOf.size === 0) return '(root)';
  return '(unknown)';
}

/* 부모별: 전체 + 탭 분포 (한 항목이 같은 부모의 자식을 여럿 가져도 한 번만 센다) */
const parentStats = new Map();
for (const r of records) {
  const parents = new Set();
  for (const k of r.fn) parents.add(parentOfKey(k));
  for (const parent of parents) {
    if (!parentStats.has(parent)) {
      const tabs = new Map(tabIds.map(id => [id, 0]));
      parentStats.set(parent, { parent, total: 0, tabs });
    }
    const st = parentStats.get(parent);
    st.total++;
    st.tabs.set(r.tab, (st.tabs.get(r.tab) || 0) + 1);
  }
}

/* 자식별: 항목 수 + 겹침용 집합 */
const childKeys = new Set(fnTree.parentOf.keys());
for (const k of observedFn) if (!fnTree.all.has(k)) childKeys.add(k);
if (!fnTree.parentOf.size) for (const k of fnTree.all) childKeys.add(k);

const childCount = new Map();
const childSets = new Map();
for (const k of childKeys) { childCount.set(k, 0); childSets.set(k, new Set()); }
for (const r of records) {
  for (const k of r.fn) {
    if (!childCount.has(k)) { childCount.set(k, 0); childSets.set(k, new Set()); }
    childCount.set(k, childCount.get(k) + 1);
    childSets.get(k).add(r.gi);
  }
}

/* multi-fn */
let multiFn = 0;
const fnLenDist = new Map();
for (const r of records) {
  if (!r.fn.length) continue;
  fnLenDist.set(r.fn.length, (fnLenDist.get(r.fn.length) || 0) + 1);
  if (r.fn.length >= 2) multiFn++;
}

/* 레지스터 */
const regCounts = new Map();
let noReg = 0;
let multiReg = 0;
for (const r of records) {
  if (!r.reg.length) { noReg++; continue; }
  if (r.reg.length >= 2) multiReg++;
  for (const g of r.reg) regCounts.set(g, (regCounts.get(g) || 0) + 1);
}

/* 겹침: 자카드 > 0.7 (역색인으로 교집합만 센다) */
const byItem = new Map();
for (const [k, set] of childSets) {
  for (const gi of set) {
    if (!byItem.has(gi)) byItem.set(gi, []);
    byItem.get(gi).push(k);
  }
}
const pairInter = new Map();
for (const list of byItem.values()) {
  if (list.length < 2) continue;
  list.sort();
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const key = list[i] + '\u0000' + list[j];
      pairInter.set(key, (pairInter.get(key) || 0) + 1);
    }
  }
}

function relation(a, b) {
  const pa = fnTree.parentOf.get(a);
  const pb = fnTree.parentOf.get(b);
  if (pa === b || pb === a) return 'parent/child';
  const isAncestor = (x, target) => {
    let n = 0;
    while (x && fnTree.parentOf.has(x) && n++ < 30) {
      x = fnTree.parentOf.get(x);
      if (x === target) return true;
    }
    return false;
  };
  if (isAncestor(a, b) || isAncestor(b, a)) return 'ancestor/descendant';
  if (pa && pa === pb) return 'siblings';
  return '';
}

const overlaps = [];
for (const [key, inter] of pairInter) {
  const [a, b] = key.split('\u0000');
  const sa = childSets.get(a).size;
  const sb = childSets.get(b).size;
  const union = sa + sb - inter;
  const jac = union ? inter / union : 0;
  if (jac > 0.7) overlaps.push({ a, b, inter, jac, sa, sb, rel: relation(a, b) });
}
overlaps.sort((x, y) => y.jac - x.jac || y.inter - x.inter || x.a.localeCompare(y.a));

/* 매핑 안 된 옛 키 */
const unmappedByTab = [];
let unmappedTotal = 0;
for (const b of base) {
  const map = b.map;
  const keys = [...b.oldKeys].sort((x, y) => String(x).localeCompare(String(y)));
  const wildcard = !!(map && map.has('*'));
  const mapped = [];
  const unmapped = [];
  const coveredByStar = [];
  for (const k of keys) {
    if (k === '*') continue;
    if (map && map.has(k)) mapped.push(k);
    else if (wildcard) coveredByStar.push(k);
    else unmapped.push(k);
  }
  unmappedTotal += unmapped.length;
  unmappedByTab.push({ b, keys, mapped, unmapped, coveredByStar, wildcard });
}

/* ─────────────────────────────────────────────────────────────
 * 8. 리포트 작성
 * ───────────────────────────────────────────────────────────── */
const R = [];
const line = (s = '') => R.push(s);

line('=== TAXONOMY REPORT ===');
line('generated: ' + new Date().toISOString());
line('data dir : ' + DATA_DIR);
line('loaded   : ' + DATA_FILES.length + ' data files + ' + TAXO_FILES.length + ' taxonomy files');
line('');

line('── TAXONOMY SOURCE ──');
line('TAXO_FN        : ' + (TAXO_FN_RAW === undefined ? 'MISSING' : (fnTree.parentOf.size ? fnTree.parentOf.size + ' children / ' + new Set(fnTree.parentOf.values()).size + ' parents' : fnTree.all.size + ' keys (flat)')));
line('TAXO_REG       : ' + (TAXO_REG_RAW === undefined ? 'MISSING' : regList.length + ' registers' + (regList.length ? ' (' + regList.join(', ') + ')' : '')));
line('TAXO_MAP       : ' + (topMap ? topMap.size + ' tab keys (' + [...topMap.keys()].join(', ') + ')' : 'MISSING'));
line('TAXO_REG_MAP   : ' + (regTopMap ? regTopMap.size + ' tab keys (' + [...regTopMap.keys()].join(', ') + ')' : 'MISSING'));
line('applyTaxonomy(): ' + (typeof applyFn === 'function' ? 'present (taxonomy-apply.js ran it)' : 'MISSING'));
line('TAXO_MAP match : ' + base.map(b => b.def.id + '→' + (b.mapInfo.key || '(none)')).join(' · '));
line('');

line('── 1. ITEMS PER TAB ──');
line('tab'.padEnd(14) + 'total'.padStart(8) + 'tagged'.padStart(9) + 'untagged'.padStart(10) + 'tagged%'.padStart(9));
for (const t of tabStats) {
  line(t.id.padEnd(14) + fmt(t.total).padStart(8) + fmt(t.tagged).padStart(9) + fmt(t.untagged).padStart(10) + pct(t.tagged, t.total).padStart(9));
}
line('TOTAL'.padEnd(14) + fmt(grandTotal).padStart(8) + fmt(grandTagged).padStart(9) + fmt(grandUntagged).padStart(10) + pct(grandTagged, grandTotal).padStart(9));
line('');

line('── 2. PER PARENT ──');
line('parent'.padEnd(28) + 'total'.padStart(7) + '  by tab');
const parents = [...parentStats.values()].sort((a, b) => b.total - a.total || a.parent.localeCompare(b.parent));
if (!parents.length) line('(no fn tags)');
for (const p of parents) {
  const parts = tabIds.filter(id => (p.tabs.get(id) || 0) > 0).map(id => id + ' ' + p.tabs.get(id));
  line(p.parent.padEnd(28) + fmt(p.total).padStart(7) + '  ' + (parts.join(', ') || '-'));
}
line('');

line('── 3. PER CHILD ──');
line('child'.padEnd(44) + 'parent'.padEnd(18) + 'items'.padStart(7));
const children = [...childCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
if (!children.length) line('(no fn tags)');
for (const [k, n] of children) {
  const unknown = !fnTree.all.has(k) ? ' (not in TAXO_FN)' : '';
  line(k.padEnd(44) + String(parentOfKey(k)).padEnd(18) + fmt(n).padStart(7) + (n < 10 ? '  tag-only' : '') + unknown);
}
line('');

line('── 4. MULTI-FN ──');
line('items with 2+ fn: ' + fmt(multiFn) + ' / ' + fmt(grandTagged) + ' tagged (' + pct(multiFn, grandTagged) + '%) · ' + fmt(multiFn) + '/' + fmt(grandTotal) + ' of all items (' + pct(multiFn, grandTotal) + '%)');
line('fn count distribution: ' + [...fnLenDist.entries()].sort((a, b) => a[0] - b[0]).map(([n, c]) => n + ' fn ' + c).join(' · '));
line('');

line('── 5. REGISTERS ──');
if (!regCounts.size && regList.length) line('(no reg tags)');
for (const g of regList) line(g.padEnd(24) + fmt(regCounts.get(g) || 0).padStart(7));
for (const [g, n] of [...regCounts.entries()].sort((a, b) => b[1] - a[1])) {
  if (!regList.includes(g)) line((g + ' (not in TAXO_REG)').padEnd(24) + fmt(n).padStart(7));
}
line('(no register)'.padEnd(24) + fmt(noReg).padStart(7));
line('multi-register items: ' + fmt(multiReg));
line('');

line('── 6. OVERLAP (Jaccard > 0.7) ──');
if (!overlaps.length) line('(none)');
for (const o of overlaps) {
  line(o.a + '  ↔  ' + o.b + '   J=' + o.jac.toFixed(2) + '  inter=' + o.inter + '  (' + o.sa + '·' + o.sb + ')' + (o.rel ? '  [' + o.rel + ']' : ''));
}
line('');

line('── 7. UNMAPPED OLD KEYS ──');
for (const u of unmappedByTab) {
  const b = u.b;
  const head = b.def.id.padEnd(14)
    + '[old field: ' + String(b.bestField || '-').padEnd(4) + ']  '
    + 'distinct ' + u.keys.length
    + ' · mapped ' + u.mapped.length
    + ' · wildcard ' + u.coveredByStar.length
    + ' · unmapped ' + u.unmapped.length
    + (u.wildcard ? '  (* fallback present)' : '')
    + (b.map ? '' : '  TAXO_MAP: (none)');
  line(head);
  if (b.fieldStats.length > 1) {
    line('    candidates: ' + b.fieldStats.map(s => s.field + ' ' + s.mapped + '/' + s.distinct + ' (' + pct(s.mapped, s.distinct) + '%)').join(' · '));
  }
  for (const k of u.unmapped) line('    - ' + k);
}
line('');

/* 요약 */
const coreOk = fnTree.all.size > 0 && !!topMap && typeof applyFn === 'function';
const failed = grandUntagged > 0 || unmappedTotal > 0 || !coreOk;
line('── SUMMARY ──');
line('items ' + fmt(grandTotal) + ' · tagged ' + fmt(grandTagged) + ' (' + pct(grandTagged, grandTotal) + '%) · untagged ' + fmt(grandUntagged));
line('fn keys ' + fnTree.all.size + ' · multi-fn ' + fmt(multiFn) + ' · registers ' + regList.length + ' · overlap pairs ' + overlaps.length + ' · unmapped old keys ' + unmappedTotal);
line('RESULT: ' + (failed ? 'FAIL' : 'OK')
  + (grandUntagged ? '  (untagged ' + grandUntagged + ')' : '')
  + (unmappedTotal ? '  (unmapped ' + unmappedTotal + ')' : '')
  + (!coreOk ? '  (taxonomy globals incomplete)' : ''));

const report = R.join('\n') + '\n';

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_FILE, report, 'utf8');

if (PRINT_FULL) console.log(report);

/* 짧은 요약 (표준출력) */
console.log('[taxonomy-report] items ' + fmt(grandTotal) + ' · tagged ' + fmt(grandTagged) + ' (' + pct(grandTagged, grandTotal) + '%) · untagged ' + fmt(grandUntagged));
console.log('[taxonomy-report] fn keys ' + fnTree.all.size + ' · multi-fn ' + fmt(multiFn) + ' · registers ' + regList.length + ' · overlap pairs ' + overlaps.length + ' · unmapped old keys ' + unmappedTotal);
console.log('[taxonomy-report] report: ' + OUT_FILE);
console.log('[taxonomy-report] RESULT: ' + (failed ? 'FAIL' : 'OK'));

process.exitCode = failed ? 1 : 0;
