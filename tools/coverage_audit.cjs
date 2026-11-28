/* coverage_audit.cjs — 사전 항목이 대화에 실제로 등장하는지 센다.
   텍스트(대화 줄) + item 태그(줄·대화)를 모두 근거로 본다.
   출력: build/coverage-audit.json, build/coverage-audit.md

   정규화 원칙 (2026-11-29 정리)
   - 루비 [漢字|よみ] → 漢字, 강조 {…} → 내용
   - 괄호 설명 （…）(…) 제거 — 「～か（의문）」 같은 항목 이름
   - 한국어 글자 제거 — 「い형용사～くないです」 같은 라벨 섞임
   - ～ 〜 제거
   - · ／ / → 、 로 갈라 여러 표기 중 하나만 나와도 등장으로 본다
   */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'j', '2b10e90aebe237af55', 'data');
function load(files, tail) {
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(files.map(f => fs.readFileSync(path.join(DATA, f), 'utf8')).join('\n') + '\n' + tail, ctx, { timeout: 40000 });
  return ctx;
}
const dctx = load(
  fs.readdirSync(DATA).filter(f => /^dialogue-[0-9]+\.js$/.test(f)).sort((a, b) => (+a.match(/\d+/)[0]) - (+b.match(/\d+/)[0]))
    .concat(['dialogue-daily.js', 'daily-overrides.js', 'scene-reskin.js', 'context-rewrite.js', 'rewrite-20.js', 'rewrite-40.js', 'rewrite-60.js', 'rewrite-80.js', 'rewrite-final.js', 'rewrite-n1.js', 'targets-auto.js', 'coverage-patch.js', 'tag-patch.js']),
  'globalThis.D=DIALOGS;'
);
const D = dctx.D;
const ctx = load(
  ['kanji-list.js', 'kanji-cards.js', 'grammar.js', 'patterns.js', 'expressions.js', 'conjugation.js',
    'pos-josa.js', 'pos-verb.js', 'pos-noun.js', 'pos-fukushi.js', 'pos-other.js', 'pos-words.js', 'pos-keiyou-2.js',
    'colloquial.js', 'colloquial-2.js', 'dialect.js', 'slang.js', 'slang-2026.js'],
  'globalThis.X={STUDY_FULL,ALL,FOOD,GRAMMAR,PATS,EXPR,CONJ,SPOKEN,POS_WORDS,POS_JOSA:typeof POS_JOSA!=="undefined"?POS_JOSA:[],POS_ADV:typeof POS_ADV!=="undefined"?POS_ADV:[],POS_OTHER:typeof POS_OTHER!=="undefined"?POS_OTHER:[],POS_VERB:typeof POS_VERB!=="undefined"?POS_VERB:[],POS_NOUN:typeof POS_NOUN!=="undefined"?POS_NOUN:[]};'
);
const { STUDY_FULL, ALL, FOOD, GRAMMAR, PATS, EXPR, CONJ, SPOKEN, POS_WORDS } = ctx.X;
const POS = [].concat(ctx.X.POS_JOSA, ctx.X.POS_ADV, ctx.X.POS_OTHER, ctx.X.POS_VERB, ctx.X.POS_NOUN);

/* ── 정규화 ─────────────────────────────────────── */
const unruby = s => String(s || '')
  .replace(/\[([^\]|]+)\|[^\]]+\]/g, '$1')
  .replace(/\{([^{}]+)\}/g, '$1')
  .replace(/\[([^\]]+)\]/g, '$1');
const clean = s => unruby(s)
  /* 괄호 안에 일본어가 있으면 내용을 살리고, 한국어 설명뿐이면 버린다 */
  .replace(/（([^）]*)）/g, (m, c) => (/[\u3040-\u30FF\u4E00-\u9FAF]/.test(c) ? c : ''))
  .replace(/\(([^)]*)\)/g, (m, c) => (/[\u3040-\u30FF\u4E00-\u9FAF]/.test(c) ? c : ''))
  .replace(/[가-힣]/g, '')
  .replace(/[〜～~]/g, '')
  .replace(/[\s（）()「」、。,.!?！？·・＋+=]/g, '')
  .toLowerCase();

/* 아라비아 숫자 → 한자 수사 (1日 → 一日). 표기는 한자로 쓰는 규칙이 있다 */
const KANJI_NUM = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
function toKanji(n) {
  if (n === 0) return '〇';
  let s = '';
  const units = [['万', 10000], ['千', 1000], ['百', 100], ['十', 10]];
  for (const [u, v] of units) {
    if (n >= v) { const q = Math.floor(n / v); s += (q > 1 ? KANJI_NUM[q] : '') + u; n %= v; }
  }
  if (n > 0) s += KANJI_NUM[n];
  return s;
}

/* 표기 하나를 여러 대안으로 — 「A · B / C」는 셋 중 하나만 나와도 등장 */
function alts(key) {
  const out = [];
  for (const raw of String(key || '').split(/[·・／/→、~〜～]/)) {
    const v = clean(raw);
    if (v.length >= 1 && !out.includes(v)) out.push(v);
    const m = /^(\d+)(.*)$/.exec(v);
    if (m) {
      const k = toKanji(+m[1]) + m[2];
      if (!out.includes(k)) out.push(k);
    }
  }
  return out;
}

const corpus = D.map(d => unruby((d.lines || []).map(l => l.s).join('\n'))).join('\n') + '\n' +
  D.flatMap(d => (d.lines || []).map(l => l.item || '')).join('\n') + '\n' +
  D.flatMap(d => (d.tags || []).map(t => t.join(' · '))).join('\n');
const C = clean(corpus);

function hitKey(key) {
  const a = alts(key);
  if (!a.length) return false;
  return a.some(v => C.includes(v));
}

/* ── 감사 ───────────────────────────────────────── */
const report = {};
function audit(name, items, keysFn, labelFn) {
  let hit = 0;
  const miss = [];
  for (const it of items) {
    const keys = [].concat(keysFn(it)).filter(Boolean);
    if (keys.some(k => hitKey(k))) hit++;
    else miss.push(labelFn(it));
  }
  report[name] = { total: items.length, hit, rate: +(hit * 100 / items.length).toFixed(1), miss: miss.slice(0, 100), missCount: miss.length };
}

/* 한자 — 글자 단위 */
const allKanji = [...ALL.map(a => a[0]), ...FOOD.map(a => a[0])];
const kanjiHit = allKanji.filter(k => C.includes(k)).length;
report['한자'] = { total: allKanji.length, hit: kanjiHit, rate: +(kanjiHit * 100 / allKanji.length).toFixed(1), miss: allKanji.filter(k => !C.includes(k)).slice(0, 100), missCount: allKanji.length - kanjiHit };

const joyoList = [...ALL.filter(a => a[4] >= 1 && a[4] <= 8).map(a => a[0]), ...FOOD.map(a => a[0])];
const joyoHit = joyoList.filter(k => C.includes(k)).length;
report['상용한자'] = { total: joyoList.length, hit: joyoHit, rate: +(joyoHit * 100 / joyoList.length).toFixed(1), miss: joyoList.filter(k => !C.includes(k)), missCount: joyoList.length - joyoHit };

audit('문형', PATS, p => [p.pat], p => p.pat);
/* 문법 — 제목이 한국어 설명인 경우가 많아 예문도 함께 본다 */
audit('문법', GRAMMAR, g => [g.t, ...((g.ex || []).map(e => e.s))], g => g.t + '  ← ' + ((g.ex || [])[0] ? unruby(g.ex[0].s) : ''));
audit('표현', EXPR, e => [e.expr], e => e.expr);
audit('품사 낱말', POS_WORDS, w => [w.w], w => w.w);
audit('구어체', SPOKEN, s => [s.t, ...((s.forms || []).map(f => f[0])), ...((s.forms || []).map(f => f[1]))], s => s.t);

/* 품사 표 — 행마다 일본어 칸이 하나라도 나오면 그 행은 덮인 것으로 본다 */
const posRows = [];
for (const t of POS) for (const r of t.rows || []) {
  const jp = (r || []).filter(c => /[\u3040-\u30FF\u4E00-\u9FAF]/.test(String(c)) && !/[가-힣]/.test(String(c)));
  if (!jp.length) continue;
  posRows.push({ t: t.t, w: jp[0], cells: jp });
}
audit('품사 표(행)', posRows, r => r.cells, r => r.t + ' | ' + unruby(r.w));

/* 활용표 — 표 단위(제목)와 형태 단위. g 로 활용표와 낱말표를 가른다 */
audit('활용표', CONJ, c => [c.t, ...(c.forms || [])], c => c.t);
const isConj = c => c.g !== 'word';
const conjForms = [];
for (const c of CONJ) if (isConj(c)) for (const f of (c.forms || [])) conjForms.push({ c: c.t, f });
audit('활용표 활용형', conjForms, x => x.f, x => x.c + ' | ' + x.f);

/* 낱말표(날짜·조수사·숙자훈·의문사·지시어 등) — 형태 단위 */
const wordForms = [];
for (const c of CONJ) if (!isConj(c)) for (const f of (c.forms || [])) wordForms.push({ c: c.t, f });
audit('활용표 낱말', wordForms, x => x.f, x => x.c + ' | ' + x.f);

fs.writeFileSync(path.join(ROOT, 'build', 'coverage-audit.json'), JSON.stringify(report, null, 1), 'utf8');
const md = ['# 대화 커버리지 감사', '', `대화 ${D.length}편 · ${D.reduce((a, d) => a + d.lines.length, 0)}줄`, '', '| 영역 | 전체 | 등장 | 커버리지 |', '|---|---:|---:|---:|'];
for (const [k, v] of Object.entries(report)) md.push(`| ${k} | ${v.total} | ${v.hit} | ${v.rate}% |`);
md.push('', '## 미등장 상위', '');
for (const [k, v] of Object.entries(report)) {
  md.push(`### ${k} — ${v.missCount}개 미등장`);
  md.push(v.miss.slice(0, 30).map(x => '- ' + x).join('\n'));
  md.push('');
}
fs.writeFileSync(path.join(ROOT, 'build', 'coverage-audit.md'), md.join('\n') + '\n', 'utf8');
console.log(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, v.rate + '%'])));
