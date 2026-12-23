/* cur-subitems.cjs — 레지스트리 아래의 하위 항목 층.
   한자 읽기 토큰 · 활용표 행 · 품사 행 · 의미 갈래를 결정적 UID 로 편다.
   출력: build/curriculum/subitems.json / subitems.txt
   사용: node tools/cur-subitems.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = path.join(ROOT, 'j/2b10e90aebe237af55/data');
const OUT = path.join(ROOT, 'build/curriculum');
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));

/* 원본 데이터. pos-keiyou-2.js 가 POS_WORDS 를 밀어 넣으므로 pos-words.js 를 먼저 읽는다. */
const FILES = ['conjugation.js', 'pos-words.js', 'pos-keiyou-2.js', 'pos-wasei.js',
  'pos-josa.js', 'pos-fukushi.js', 'pos-other.js', 'pos-verb.js', 'pos-noun.js'];
const src = FILES.map(f => fs.readFileSync(path.join(D, f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__SUB={CONJ,POS_JOSA,POS_ADV,POS_OTHER,POS_VERB,POS_NOUN};';
new Function(src)();
const R = globalThis.__SUB;

/* registry.cjs 와 같은 정규화 (부모 키 → UID 연결에만 쓴다) */
const norm = s => String(s == null ? '' : s)
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\{([^{}]+)\}/g, '$1').replace(/\[([^\]]+)\]/g, '$1')
  .replace(/[〜～]/g, '～').replace(/[\s（）()「」]/g, '').replace(/[／/]/g, '/').toLowerCase();

const KINDS = ['한자읽기', '활용행', '품사행', '의미'];
const PREFIX = { '한자읽기': 'KR', '활용행': 'CJR', '품사행': 'PSR', '의미': 'SNS' };
const byKind = {};
KINDS.forEach(k => byKind[k] = []);

/* ── 한자읽기: 한자 항목의 on/kun 토큰마다 하나 ── */
reg.items.filter(x => x.kind === '한자').forEach(x => {
  [['on', x.on], ['kun', x.kun]].forEach(([type, field]) => {
    String(field || '').split(/[・、\s]+/).filter(Boolean).forEach(raw => {
      byKind['한자읽기'].push({
        uid: '', kind: '한자읽기', parent: x.uid, kanji: x.key,
        reading: raw, raw, readingClean: raw.replace(/^-+/, '').replace(/\.+$/, ''),
        readingType: type, key: x.key + ' · ' + raw, level: x.level
      });
    });
  });
});

/* ── 활용행: CONJ 표마다 각 행 ── */
const CNJ_UID = new Map();
reg.items.filter(x => x.kind === '활용표').forEach(x => CNJ_UID.set(x.norm, x.uid));
R.CONJ.forEach(table => {
  const parent = CNJ_UID.get(norm(table.t)) || '';
  (table.rows || []).forEach(row => {
    byKind['활용행'].push({
      uid: '', kind: '활용행', parent, table: table.t,
      key: table.t + ' · ' + row[0], form: row[0],
      rule: row[1] == null ? '' : row[1], examples: row.slice(2)
    });
  });
});

/* ── 품사행: 품사 묶음마다 각 행 ── */
[].concat(R.POS_JOSA, R.POS_ADV, R.POS_OTHER, R.POS_VERB, R.POS_NOUN).forEach(g => {
  (g.rows || []).forEach(row => {
    byKind['품사행'].push({
      uid: '', kind: '품사행', parent: g.t, group: g.gn || g.g || '',
      key: g.t + ' · ' + row[0], cell: row[0], row
    });
  });
});

/* ── 의미: 문형·문법·표현의 뜻을 갈래로 나눈다 ── */
const SENSE_PARENTS = new Set(['문형', '문법', '표현']);
reg.items.filter(x => SENSE_PARENTS.has(x.kind)).forEach(x => {
  const segs = [...new Set(String(x.meaning || '').split(/[／/·,]/).map(s => s.trim()).filter(s => s.length >= 2))];
  if (segs.length < 2) return;
  segs.forEach(sense => byKind['의미'].push({
    uid: '', kind: '의미', parent: x.uid, parentKind: x.kind,
    key: x.key + ' · ' + sense, sense, needsReview: true
  }));
});

/* ── 정렬 · UID ── */
const cps = (a, b) => String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
const cmp = (a, b) => cps(a.key, b.key) || cps(a.parent || '', b.parent || '') || cps(a.readingType || '', b.readingType || '');
KINDS.forEach(k => {
  byKind[k].sort(cmp);
  byKind[k].forEach((x, i) => x.uid = PREFIX[k] + '-' + String(i + 1).padStart(4, '0'));
});
const all = KINDS.flatMap(k => byKind[k]);
const counts = {};
KINDS.forEach(k => counts[k] = byKind[k].length);

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'subitems.json'), JSON.stringify({
  version: 'cur-subitems-1', generated: new Date().toISOString(), counts, items: all
}, null, 0), 'utf8');

const on = byKind['한자읽기'].filter(x => x.readingType === 'on').length;
const kun = byKind['한자읽기'].length - on;
const txt = [
  '=== 커리큘럼 하위 항목 ===',
  '한자읽기: ' + counts['한자읽기'] + '  (on ' + on + ' / kun ' + kun + ')',
  '활용행: ' + counts['활용행'],
  '품사행: ' + counts['품사행'],
  '의미: ' + counts['의미'],
  '총 ' + all.length + '개',
  '',
  'UID 접두: ' + KINDS.map(k => k + '=' + PREFIX[k]).join(' · ')
].join('\n');
fs.writeFileSync(path.join(OUT, 'subitems.txt'), txt, 'utf8');

console.log('=== curriculum subitems ===');
console.log('HANJA-READING: ' + counts['한자읽기'] + ' (on ' + on + ' / kun ' + kun + ')');
console.log('CONJ-ROW: ' + counts['활용행']);
console.log('POS-ROW: ' + counts['품사행']);
console.log('SENSE: ' + counts['의미']);
console.log('total: ' + all.length);
console.log('wrote build/curriculum/subitems.json');
