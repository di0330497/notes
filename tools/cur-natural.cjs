/* cur-natural.cjs — 일본식 자연화 계획.
   희귀 한자(상용 밖·인명용·표외·미등록)가 한 줄에 몰린 곳을 찾아,
   그 줄의 '목표라서 반드시 남겨야 하는 한자'와 '바꿔도 되는 한자'를 나눈다.
   출력: build/curriculum/natural-plan.json / natural-plan.md
   사용: node tools/cur-natural.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const OUT = path.join(ROOT, 'build/curriculum');
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));
const K = new Map(reg.items.filter(x => x.kind === '한자').map(x => [x.key, x]));
/* KANJIDIC 등급: 1~6 초·중등, 8 상용한자, 9 인명용, 10 표외, 0 미분류.
   자연화 대상은 9·10(과 미등록)만. 8은 성인이면 다 아는 상용한자라 건드리지 않는다. */
const RARE_GRADE = new Set(['9', '10', '0']);
const RARE = ch => { const x = K.get(ch); return !x || RARE_GRADE.has(String(x.level)) || x.level == null; };
const grade = ch => { const x = K.get(ch); return x ? String(x.level == null ? '?' : x.level) : '-'; };

let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
files.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
const FILEMAP = new Map();
files.forEach(f => {
  const t = fs.readFileSync(path.join(CUR, f), 'utf8');
  for (const m of t.matchAll(/"id":\s*"(cur-\d+)"/g)) FILEMAP.set(m[1], f);
});
new Function(files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n') + '\n;globalThis.__D=CURRICULUM;')();
const D = globalThis.__D;

const plain = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
const KANJI = /[\u4E00-\u9FFF\u3400-\u4DBF々〆ヶ]/;

const entries = [];
D.forEach(d => {
  (d.lines || []).forEach((l, i) => {
    const t = plain(l.s);
    const chars = [...new Set([...t].filter(ch => KANJI.test(ch)))];
    const rare = chars.filter(RARE);
    if (!rare.length) return;
    const required = new Set();
    (l.targets || []).forEach(x => {
      if (x.kind === '한자') [...x.key].forEach(ch => { if (KANJI.test(ch)) required.add(ch); });
      /* target 표층형 안의 한자도 그 줄에서는 바꿀 수 없다(예: お会計は別々になさいますか, 界隈). */
      String(x.surface || '').replace(/\[([^\]|]+)\|[^\]]+\]/g, '$1').replace(/\[|\]/g, '')
        .split('').forEach(ch => { if (KANJI.test(ch)) required.add(ch); });
    });
    const keep = rare.filter(ch => required.has(ch));
    /* 々 는 반복 기호(踊り字)라 한자 교체 대상이 아니다. */
    const drop = rare.filter(ch => !required.has(ch) && ch !== '々');
    const runs = (t.match(/[\u4E00-\u9FFF\u3400-\u4DBF々〆ヶ]{4,}/g) || []);
    if (drop.length === 0 && rare.length < 2 && !runs.length) return;
    entries.push({
      dlg: d.id, file: FILEMAP.get(d.id) || '', line: i + 1, lv: d.lv, ko: l.ko || '',
      text: l.s,
      rare: rare.map(ch => ({ ch, grade: grade(ch), keep: required.has(ch) })),
      keep, drop, runs,
      targets: (l.targets || []).map(x => x.kind + ' · ' + x.key)
    });
  });
});

const byFile = {};
entries.forEach(e => { (byFile[e.file] = byFile[e.file] || []).push(e); });
const out = ['# 일본식 자연화 계획', '', '희귀 한자가 몰린 줄만 골랐다. `keep` 은 목표라 남겨야 하고, `drop` 은 가나·和語·고유명사로 바꿔도 된다.', ''];
Object.keys(byFile).sort().forEach(f => {
  out.push('## ' + f + '  (' + byFile[f].length + '줄)');
  byFile[f].forEach(e => {
    out.push('- ' + e.dlg + ':' + e.line + '  keep [' + e.keep.join('') + ']  drop [' + e.drop.join('') + ']');
    out.push('  ' + e.text);
    out.push('  ko: ' + e.ko);
  });
  out.push('');
});
fs.writeFileSync(path.join(OUT, 'natural-plan.json'), JSON.stringify({ generated: new Date().toISOString(), entries }, null, 1), 'utf8');
fs.writeFileSync(path.join(OUT, 'natural-plan.md'), out.join('\n'), 'utf8');
const rareTotal = entries.reduce((a, e) => a + e.rare.length, 0);
const dropTotal = entries.reduce((a, e) => a + e.drop.length, 0);
console.log('natural plan: ' + entries.length + ' lines, rare kanji ' + rareTotal + ', replaceable ' + dropTotal + ', files ' + Object.keys(byFile).length);
