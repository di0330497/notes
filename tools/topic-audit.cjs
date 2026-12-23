#!/usr/bin/env node
/* 주제 허브 감사 — topics.js 의 링크가 실제로 항목을 찾아내는지 확인한다.
   링크 하나는 「v 탭을 열고 q 로 검색」이다. 탭마다 검색 색인을 만들어
   q 가 색인에 들어가는 항목 수를 세고, 0 이면 FAIL 로 표시한다.
   결과는 build/topic-audit.txt 에 쓰고, 실패가 있으면 exit 1.

   실행: node tools/topic-audit.cjs   (저장소 루트에서)
*/
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DATA_DIR = path.join('j', '2b10e90aebe237af55', 'data');
const TOPICS_FILE = 'topics.js';
const OUT_FILE = path.join('build', 'topic-audit.txt');

/* 대화 파일은 index.html 등록 목록을 그대로 따라간다 (수백 개라 손으로 못 적음) */
const HTML = fs.readFileSync(path.join('j', '2b10e90aebe237af55', 'index.html'), 'utf8');
const DLG_FILES = [...HTML.matchAll(/<script\s+src="data\/(dialogue-[\w-]+\.js)/g)].map(m => m[1]);

/* 앱이 클래식 스크립트로 싣는 순서대로. topics.js 는 마지막. */
const FILES = [
  'characters.js',
  'kanji-list.js', 'kanji-cards.js',
  'dialogue-0.js',
  ...DLG_FILES.filter(f => f !== 'dialogue-0.js'),
  'colloquial.js', 'colloquial-2.js', 'dialect.js', 'slang.js', 'slang-2026.js',
  'pos-josa.js', 'pos-fukushi.js', 'pos-other.js', 'pos-verb.js', 'pos-noun.js', 'pos-words.js', 'pos-keiyou-2.js', 'pos-wasei.js',
  'patterns.js', 'grammar.js', 'expressions.js', 'expr-vocab.js', 'expr-ko.js',
  'conjugation.js', 'conjugation-ex.js',
  'n2-pos.js', 'n2-conj.js', 'n2-spoken.js', 'n2-expr.js', 'n2-pat-ex.js', 'n2-gram.js', 'n2-pos2.js', 'n2-spoken2.js', 'n2-pat-ex2.js',
  'pitch.js', 'reportage-01.js', 'topics.js'
];

const TAB_ORDER = ['study', 'pos', 'gram', 'conj', 'pat', 'talk', 'spoken', 'pitch', 'expr', 'report'];

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function readScript(name) {
  return fs.readFileSync(path.join(DATA_DIR, name), 'utf8');
}

/* 검색 색인 문자열. 앱의 hay() 처럼 여러 필드를 공백으로 잇고 소문자로만
   맞춘다. 정확한 정규화는 앱 몫이고 이 도구는 링크가 살아 있는지 보는
   최소 점검이다. */
function text() {
  const parts = [];
  const push = v => {
    if (v == null || v === '') return;
    if (Array.isArray(v)) { v.forEach(push); return; }
    if (typeof v === 'object') { Object.keys(v).forEach(k => push(v[k])); return; }
    parts.push(String(v));
  };
  for (const x of arguments) push(x);
  return parts.join(' ').toLowerCase();
}

const exText = ex => (Array.isArray(ex) ? ex : []).map(e => e && [e.s, e.ko]);

/* ── 한 vm 컨텍스트에 데이터 파일을 전부 싣는다 ── */
function loadContext() {
  const ctx = vm.createContext({ console });
  for (const f of FILES) {
    if (f === TOPICS_FILE) continue;
    try {
      vm.runInContext(readScript(f), ctx, { filename: f });
    } catch (e) {
      fail('[topic-audit] 데이터 파일을 읽지 못했습니다: ' + f + '\n  ' + e.message);
    }
  }
  return ctx;
}

const get = (ctx, name) =>
  vm.runInContext('typeof ' + name + ' !== "undefined" ? ' + name + ' : undefined', ctx);

/* ── 탭별 검색 색인 ──
   항목 하나 = 배열의 원소 하나. 색인은 그 항목에서 검색 대상이 되는 필드 전부. */
function buildTabs(ctx) {
  const tabs = {};
  const loaded = {};

  /* 학습 카드: ALL 행 + 같은 한자의 STUDY 카드 */
  const ALL = get(ctx, 'ALL');
  const STUDY = get(ctx, 'STUDY_FULL') || get(ctx, 'STUDY');
  const cardByK = new Map();
  (Array.isArray(STUDY) ? STUDY : []).forEach(e => { if (e && e.k != null) cardByK.set(String(e.k), e); });
  loaded.study = Array.isArray(ALL);
  tabs.study = (Array.isArray(ALL) ? ALL : []).map(r => {
    const card = cardByK.get(String(r[0]));
    return text(r[0], r[1], r[2], r[3], r[5],
      card && card.hun, card && card.on, card && card.kun, card && card.kor,
      card && exText(card.ex));
  });

  /* 품사: 묶음 표 + 낱말. 낱말은 분류 이름(POS_WCAT)까지 검색한다 */
  const POS = [].concat(
    get(ctx, 'POS_JOSA') || [], get(ctx, 'POS_ADV') || [], get(ctx, 'POS_OTHER') || [],
    get(ctx, 'POS_VERB') || [], get(ctx, 'POS_NOUN') || [], get(ctx, 'POS_WASEI') || []);
  const WORDS = get(ctx, 'POS_WORDS') || [];
  const WCAT = get(ctx, 'POS_WCAT') || {};
  loaded.pos = POS.length > 0 || WORDS.length > 0;
  tabs.pos = POS.map(x => text(x.t, x.w, x.mean, x.desc, x.tip, x.head, x.rows, exText(x.ex), x.pn, x.gn))
    .concat(WORDS.map(x => text(x.w, x.r, x.m, exText(x.ex), x.n, WCAT[x.c])));

  /* 문법 */
  const GRAMMAR = get(ctx, 'GRAMMAR');
  loaded.gram = Array.isArray(GRAMMAR);
  tabs.gram = (Array.isArray(GRAMMAR) ? GRAMMAR : []).map(g => text(g.t, g.desc, g.cn, exText(g.ex)));

  /* 활용표: 표 + 셀 예문(exCells[행][열]) */
  const CONJ = get(ctx, 'CONJ');
  loaded.conj = Array.isArray(CONJ);
  tabs.conj = (Array.isArray(CONJ) ? CONJ : []).map(c => text(
    c.t, c.desc, c.tip, c.head, c.rows, exText(c.ex),
    (c.exCells || []).map(row => (row || []).map(cell => exText(cell)))));

  /* 문형 */
  const PATS = get(ctx, 'PATS');
  loaded.pat = Array.isArray(PATS);
  tabs.pat = (Array.isArray(PATS) ? PATS : []).map(p => text(p.pat, p.mean, p.clu, exText(p.ex)));

  /* 대화 */
  const DIALOGS = get(ctx, 'DIALOGS');
  loaded.talk = Array.isArray(DIALOGS);
  tabs.talk = (Array.isArray(DIALOGS) ? DIALOGS : []).map(d => text(
    d.title, d.scene, d.place,
    (d.lines || []).map(l => [l.s, l.ko]),
    (d.points || []).map(p => [p.t, p.d]),
    (d.tags || []).map(t => [t[0], t[1]])));

  /* 구어체 · 높낮이 */
  const SPOKEN = get(ctx, 'SPOKEN');
  loaded.spoken = Array.isArray(SPOKEN);
  tabs.spoken = (Array.isArray(SPOKEN) ? SPOKEN : []).map(x => text(x.t, x.rule, x.warn, x.head, x.forms, exText(x.ex)));

  const PITCH = get(ctx, 'PITCH');
  loaded.pitch = Array.isArray(PITCH);
  tabs.pitch = (Array.isArray(PITCH) ? PITCH : []).map(x => text(x.t, x.rule, x.warn, x.head, x.forms, exText(x.ex)));

  /* 표현·관용구 */
  const EXPR = get(ctx, 'EXPR');
  loaded.expr = Array.isArray(EXPR);
  tabs.expr = (Array.isArray(EXPR) ? EXPR : []).map(x => text(x.expr, x.reading, x.mean, exText(x.ex)));

  /* 읽을거리: REPORTAGE(읽을거리 탭) + BIBLE(생활 바이블) */
  const REPORTAGE = get(ctx, 'REPORTAGE');
  const BIBLE = get(ctx, 'BIBLE');
  const reportItems = [];
  const pushReport = x => {
    if (Array.isArray(x)) x.forEach(pushReport);
    else if (x && typeof x === 'object') reportItems.push(x);
  };
  pushReport(REPORTAGE);
  pushReport(BIBLE);
  loaded.report = REPORTAGE != null || BIBLE != null;
  tabs.report = reportItems.map(r => text(
    r.headline_jp, r.headline_ko, r.body_jp, r.body_ko,
    (r.targets || []).map(t => [t[0], t[1]])));

  return { tabs, loaded };
}

function countLink(tabs, v, q) {
  const items = tabs[v];
  if (!items) return { n: 0, reason: '알 수 없는 탭' };
  const needle = String(q == null ? '' : q).toLowerCase();
  if (!needle) return { n: items.length, reason: null };
  return { n: items.filter(h => h.includes(needle)).length, reason: null };
}

function main() {
  const topicsPath = path.join(DATA_DIR, TOPICS_FILE);
  if (!fs.existsSync(topicsPath)) {
    fail('[topic-audit] ' + topicsPath + ' 파일이 없습니다.\n'
      + '  주제 허브 데이터가 아직 만들어지지 않아 감사할 링크가 없습니다.');
  }

  const ctx = loadContext();
  try {
    vm.runInContext(readScript(TOPICS_FILE), ctx, { filename: TOPICS_FILE });
  } catch (e) {
    fail('[topic-audit] topics.js 를 실행하지 못했습니다.\n  ' + e.message);
  }
  const TOPICS = get(ctx, 'TOPICS');
  if (!Array.isArray(TOPICS)) {
    fail('[topic-audit] topics.js 에서 TOPICS 배열을 찾지 못했습니다.');
  }

  const { tabs, loaded } = buildTabs(ctx);

  const lines = [];
  const stats = { topics: 0, links: 0, failed: 0, perTab: {}, failedList: [] };

  TOPICS.forEach((topic, ti) => {
    stats.topics++;
    const id = topic && topic.id != null ? topic.id : '#' + (ti + 1);
    const ko = topic && topic.ko ? ' ' + topic.ko : '';
    lines.push('[' + id + ']' + ko);
    const links = topic && Array.isArray(topic.links) ? topic.links : [];
    if (!links.length) lines.push('  (링크 없음)');
    links.forEach(link => {
      const v = link && link.v != null ? String(link.v) : '(없음)';
      const q = link && link.q != null ? link.q : '';
      const { n, reason } = countLink(tabs, v, q);
      stats.links++;
      stats.perTab[v] = (stats.perTab[v] || 0) + 1;
      let note = '';
      if (n === 0) {
        stats.failed++;
        stats.failedList.push('[' + id + '] ' + v + '  ' + q);
        note = '  FAIL';
        if (reason) note += ' (' + reason + ')';
        else if (!loaded[v]) note += ' (데이터 미로드)';
      }
      lines.push('  ' + v.padEnd(7) + q + '  → ' + n + note);
    });
    lines.push('');
  });

  lines.push('-'.repeat(60));
  lines.push('토픽 ' + stats.topics + ' · 링크 ' + stats.links + ' · 실패 ' + stats.failed);
  const perTab = TAB_ORDER.filter(v => stats.perTab[v])
    .concat(Object.keys(stats.perTab).filter(v => TAB_ORDER.indexOf(v) < 0))
    .map(v => v + ' ' + stats.perTab[v]);
  lines.push('탭별 링크: ' + (perTab.join(' · ') || '없음'));
  if (stats.failedList.length) {
    lines.push('실패 링크:');
    stats.failedList.forEach(x => lines.push('  ' + x));
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, lines.join('\n') + '\n', 'utf8');

  console.log('[topic-audit] 토픽 ' + stats.topics + ' · 링크 ' + stats.links
    + ' · 실패 ' + stats.failed + ' → ' + OUT_FILE);
  if (stats.failed) {
    stats.failedList.slice(0, 10).forEach(x => console.log('  FAIL ' + x));
    if (stats.failedList.length > 10) {
      console.log('  … 외 ' + (stats.failedList.length - 10) + '개는 보고서를 보세요');
    }
  }
  process.exitCode = stats.failed ? 1 : 0;
}

main();
