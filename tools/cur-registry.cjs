/* cur-registry.cjs — 커리큘럼 탭이 쓰는 정본 레지스트리.
   백데이터(문형·문법·활용표·표현·구어체·한자·품사)를 하나의 JSON 으로 정규화한다.
   출력: build/curriculum/registry.json
   사용: node tools/cur-registry.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = path.join(ROOT, 'j/2b10e90aebe237af55/data');
const OUT = path.join(ROOT, 'build/curriculum');

const FILES = ['pos-josa.js', 'pos-fukushi.js', 'pos-other.js', 'pos-verb.js', 'pos-noun.js', 'pos-words.js',
  'pos-keiyou-2.js', 'pos-wasei.js', 'patterns.js', 'grammar.js', 'conjugation.js', 'expressions.js',
  'colloquial.js', 'colloquial-2.js', 'dialect.js', 'slang.js', 'slang-2026.js', 'kanji-list.js', 'kanji-cards.js'];

const src = FILES.map(f => fs.readFileSync(path.join(D, f), 'utf8')).join('\n;\n') + `
;globalThis.__R = { PATS, GRAMMAR, CONJ, EXPR, SPOKEN, POS_WORDS, ALL, FOOD, STUDY_FULL };`;
new Function(src)();
const R = globalThis.__R;

const KINDS = ['문형', '문법', '활용표', '표현', '구어체', '한자', '품사'];
const PREFIX = { '문형': 'PAT', '문법': 'GRM', '활용표': 'CNJ', '표현': 'EXP', '구어체': 'SPK', '한자': 'KNJ', '품사': 'POS' };

function norm(s) {
  return String(s == null ? '' : s)
    .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1')
    .replace(/\{([^{}]+)\}/g, '$1')
    .replace(/\[([^\]]+)\]/g, '$1')
    .replace(/[〜～]/g, '～')
    .replace(/[\s（）()「」]/g, '')
    .replace(/[／/]/g, '/')
    .toLowerCase();
}
const exOf = x => (x.ex || [])[0] || {};
const items = new Map();
function add(kind, key, meta, source) {
  const n = norm(key);
  if (!n) return;
  const k = kind + '\u0000' + n;
  if (!items.has(k)) {
    items.set(k, {
      uid: '', kind, key: String(key), norm: n, level: meta.level == null ? null : String(meta.level),
      reading: meta.reading || '', meaning: meta.meaning || '', example: meta.example || { s: '', ko: '' },
      sources: [source], ...meta.extra
    });
  } else {
    const it = items.get(k);
    if (it.sources.indexOf(source) < 0) it.sources.push(source);
    if (!it.example.s && meta.example && meta.example.s) it.example = meta.example;
    if (it.level == null && meta.level != null) it.level = String(meta.level);
    if (!it.reading && meta.reading) it.reading = meta.reading;
    if (!it.meaning && meta.meaning) it.meaning = meta.meaning;
    if (meta.extra) Object.keys(meta.extra).forEach(x => { if (it[x] == null || it[x] === '') it[x] = meta.extra[x]; });
  }
}
R.PATS.forEach(x => add('문형', x.pat, { level: x.lv, meaning: x.mean || '', example: exOf(x), extra: { cat: x.cat || '', cluster: x.clu || '' } }, 'patterns.js'));
R.GRAMMAR.forEach(x => add('문법', x.t, { level: x.lv, meaning: '', example: exOf(x), extra: { chapter: x.ch || '', chapterName: x.cn || '' } }, 'grammar.js'));
R.CONJ.forEach(x => add('활용표', x.t, { level: x.lv, example: exOf(x), extra: { group: x.gn || '' } }, 'conjugation.js'));
R.EXPR.forEach(x => add('표현', x.expr, { level: null, reading: x.reading || '', meaning: x.mean || '', example: exOf(x), extra: { cat: x.cat || '' } }, 'expressions.js'));
R.SPOKEN.forEach(x => add('구어체', x.t, { level: x.lv, meaning: '', example: exOf(x), extra: { section: x.sn || '' } }, 'colloquial/slang/dialect'));
[R.ALL, R.FOOD].forEach((arr, ai) => arr.forEach(k => add('한자', k[0], {
  level: k[4], reading: [k[1], k[2]].filter(Boolean).join(' · '), meaning: k[3] || '', example: { s: '', ko: '' },
  extra: { on: k[1] || '', kun: k[2] || '', korean: k[3] || '', grade: k[4] == null ? '' : String(k[4]), food: ai === 1 }
}, ai === 0 ? 'kanji-list.js' : 'kanji-list.js(food)')));
R.STUDY_FULL.forEach(x => add('한자', x.k, {
  level: null, reading: [x.on, x.kun].filter(Boolean).join(' · '), meaning: x.kor || x.hun || '',
  example: (x.ex || [])[0] ? { s: (x.ex[0].s || x.ex[0].t || ''), ko: x.ex[0].ko || '' } : { s: '', ko: '' },
  extra: { hun: x.hun || '', on: x.on || '', kun: x.kun || '', korean: x.kor || '', card: true }
}, 'kanji-cards.js'));
R.POS_WORDS.forEach(x => add('품사', x.w, {
  level: x.lv, reading: x.r || '', meaning: x.m || '',
  example: exOf(x), extra: { group: x.g || '', category: x.c || '', note: x.n || '' }
}, 'pos-*.js'));

const byKind = {};
KINDS.forEach(k => byKind[k] = []);
[...items.values()].forEach(it => byKind[it.kind].push(it));
KINDS.forEach(k => {
  byKind[k].sort((a, b) => a.norm < b.norm ? -1 : a.norm > b.norm ? 1 : 0);
  byKind[k].forEach((it, i) => it.uid = PREFIX[k] + '-' + String(i + 1).padStart(4, '0'));
});
const all = KINDS.flatMap(k => byKind[k]);
const counts = {};
KINDS.forEach(k => counts[k] = byKind[k].length);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'registry.json'), JSON.stringify({
  version: 'cur-registry-1', generated: new Date().toISOString(), counts, items: all
}, null, 0), 'utf8');
const txt = ['=== 커리큘럼 레지스트리 ===', ...KINDS.map(k => k + ': ' + counts[k]), '총 ' + all.length + '개',
  '', '중복 출처 병합 예:', ...all.filter(x => x.sources.length > 1).slice(0, 10).map(x => '  ' + x.uid + ' ' + x.kind + ' ' + x.key + ' ← ' + x.sources.join(', '))
].join('\n');
fs.writeFileSync(path.join(OUT, 'registry.txt'), txt, 'utf8');
console.log(txt);
