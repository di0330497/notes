/* cur-ledger.cjs — 항목 원장.
   레지스트리의 모든 항목에 대해 기존 대화(DIALOGS)와 신규 커리큘럼(CURRICULUM)의
   노출을 따로 센다. 태그가 아니라 실제 줄 텍스트를 읽는다.
   출력: build/curriculum/ledger.json / coverage-cur.txt
   사용: node --max-old-space-size=4096 tools/cur-ledger.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const HTML = path.join(ROOT, 'j/2b10e90aebe237af55/index.html');
const DATA = path.join(ROOT, 'j/2b10e90aebe237af55/data');
const CUR = path.join(DATA, 'curriculum');
const OUT = path.join(ROOT, 'build/curriculum');
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));

/* 레지스트리 순서 = 원장 인덱스 */
const items = reg.items;
const IDX = new Map();
items.forEach((x, i) => IDX.set(x.kind + '\u0000' + x.norm, i));

const norm = s => String(s == null ? '' : s)
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\{([^{}]+)\}/g, '$1').replace(/\[([^\]]+)\]/g, '$1')
  .replace(/[〜～]/g, '～').replace(/[\s（）()「」]/g, '').replace(/[／/]/g, '/').toLowerCase();
const toPlain = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
const toSpoken = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');

/* 항목에서 대화에 나올 만한 표면형 후보를 뽑는다. 키 + 예문의 {…} 표시. */
function variantsOf(it) {
  if (it.kind === '한자') return []; /* 한자는 글자 단위로 따로 센다 */
  const out = new Set();
  const add = v => { v = norm(v).replace(/[〜～]/g, ''); if (v.length >= 2) out.add(v); };
  const key = String(it.key || '');
  /* [漢字|よみ] 은 한자형과 읽기형 둘 다 후보로 */
  for (const m of key.matchAll(/\[([^\]|]+)\|([^\]]+)\]/g)) { add(m[1]); add(m[2]); }
  key.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').split(/[／/]/).forEach(seg => {
    seg.split(/\s+/).forEach(add);
    add(seg);
  });
  /* 키만으로 후보가 없을 때(조사 하나 등)나 묶음 이름표일 때만 예문의 {…} 를 쓴다.
     그러지 않으면 「はい、喜んで」가 「はい」로, 「～は～です」가 「です」로 과대 집계된다. */
  if (out.size === 0 || /\s/.test(key)) {
    const ex = String((it.example && it.example.s) || '');
    for (const m of ex.matchAll(/\{([^{}]*)\}/g)) add(m[1]);
  }
  return [...out];
}
const VARS = items.map(variantsOf);
const BY2 = new Map(), BY3 = new Map();
items.forEach((it, i) => VARS[i].forEach(v => {
  const map = v.length === 2 ? BY2 : BY3;
  const k = v.slice(0, map === BY2 ? 2 : 3);
  if (!map.has(k)) map.set(k, []);
  map.get(k).push([i, v]);
}));

const nItems = items.length;
const exLines = new Int32Array(nItems), exDlgs = new Int32Array(nItems), exLast = new Int32Array(nItems).fill(-1);
const curLines = new Int32Array(nItems), curTargets = new Int32Array(nItems), curDlgs = new Int32Array(nItems);
const curDlgSeen = new Set();
let lines = 0, dlgN = 0;

function scan(text, onHit) {
  const s = text;
  const hit = new Set();
  for (let p = 0; p < s.length; p++) {
    const c3 = s.slice(p, p + 3), c2 = s.slice(p, p + 2);
    if (c3.length === 3 && BY3.has(c3)) for (const [i, v] of BY3.get(c3)) if (!hit.has(i) && s.startsWith(v, p)) hit.add(i);
    if (c2.length === 2 && BY2.has(c2)) for (const [i, v] of BY2.get(c2)) if (!hit.has(i) && s.startsWith(v, p)) hit.add(i);
  }
  hit.forEach(i => onHit(i));
}

/* ── 기존 대화 ── */
const html = fs.readFileSync(HTML, 'utf8');
const dlgFiles = [...html.matchAll(/<script\s+src="data\/([^"]+\.js)[^"]*"/g)].map(m => m[1])
  .filter(f => /^dialogue-[\w-]+\.js$/.test(f) && f !== 'dialogue-0.js');
new Function(['dialogue-0.js', 'characters.js'].concat(dlgFiles).map(f => fs.readFileSync(path.join(DATA, f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__D=DIALOGS;')();
const DIALOGS = globalThis.__D;
DIALOGS.forEach((d, di) => {
  dlgN++;
  (d.lines || []).forEach(l => {
    lines++;
    const text = toPlain(l.s) + '\u0000' + toSpoken(l.s);
    scan(text, i => {
      exLines[i]++;
      if (exLast[i] !== di) { exLast[i] = di; exDlgs[i]++; }
    });
    /* 한자도 같은 원장에 기록 */
    for (const ch of new Set([...toPlain(l.s)])) {
      if (/[\u4E00-\u9FFF\u3400-\u4DBF]/.test(ch)) {
        const i = IDX.get('한자\u0000' + ch);
        if (i != null) { exLines[i]++; if (exLast[i] !== di) { exLast[i] = di; exDlgs[i]++; } }
      }
    }
  });
});

/* ── 커리큘럼 ── */
let curFiles = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
curFiles.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
new Function(curFiles.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__CUR={META:CURRICULUM_META,DLG:CURRICULUM};')();
const { META, DLG } = globalThis.__CUR;
DLG.forEach(d => {
  (d.lines || []).forEach((l, li) => {
    const text = toPlain(l.s) + '\u0000' + toSpoken(l.s);
    scan(text, i => {
      curLines[i]++;
      if (!curDlgSeen.has(i + ':' + d.id)) { curDlgSeen.add(i + ':' + d.id); curDlgs[i]++; }
    });
    (l.targets || []).forEach(t => {
      const i = IDX.get(t.kind + '\u0000' + norm(t.key));
      if (i == null) return;
      curTargets[i]++;
      if (!curDlgSeen.has(i + ':' + d.id)) { curDlgSeen.add(i + ':' + d.id); curDlgs[i]++; }
    });
    for (const ch of new Set([...toPlain(l.s)])) {
      if (/[\u4E00-\u9FFF\u3400-\u4DBF]/.test(ch)) {
        const i = IDX.get('한자\u0000' + ch);
        if (i != null) { curLines[i]++; if (!curDlgSeen.has(i + ':' + d.id)) { curDlgSeen.add(i + ':' + d.id); curDlgs[i]++; } }
      }
    }
  });
});

/* ── 집계 ── */
const KINDS = ['문형', '문법', '활용표', '표현', '구어체', '한자', '품사'];
const led = items.map((x, i) => ({
  uid: x.uid, kind: x.kind, key: x.key, lv: x.level,
  ex: { lines: exLines[i], dialogs: exDlgs[i] },
  cur: { lines: curLines[i], targets: curTargets[i], dialogs: curDlgs[i] },
  state: (exLines[i] === 0 && (curLines[i] + curTargets[i]) > 0) ? 'new'
    : (exLines[i] > 0 && (curLines[i] + curTargets[i]) > 0) ? 'recycled'
    : (exLines[i] === 0 ? 'missing' : 'existing-only')
}));
const p = [];
const sum = {};
KINDS.forEach(k => {
  const a = led.filter(x => x.kind === k);
  const exC = a.filter(x => x.ex.lines > 0).length;
  const curC = a.filter(x => x.cur.lines + x.cur.targets > 0).length;
  const newly = a.filter(x => x.state === 'new').length;
  const miss = a.filter(x => x.state === 'missing').length;
  sum[k] = { total: a.length, exCovered: exC, curCovered: curC, newly, missing: miss };
});
p.push('=== 커리큘럼 원장 ===');
p.push('기존 대화 ' + DIALOGS.length + '편 / ' + lines + '줄 · 커리큘럼 ' + DLG.length + '편 / ' + DLG.reduce((a, d) => a + d.lines.length, 0) + '줄');
p.push('');
p.push('종류        전체   기존커버   커리큘럼   신규   아직0');
KINDS.forEach(k => {
  const s = sum[k];
  p.push(k.padEnd(6, ' ') + String(s.total).padStart(7) + String(s.exCovered).padStart(9) + String(s.curCovered).padStart(10)
    + String(s.newly).padStart(7) + String(s.missing).padStart(8));
});
p.push('');
const fragile = led.filter(x => x.ex.lines > 0 && x.ex.dialogs <= 1).length;
const zero = led.filter(x => x.ex.lines === 0).length;
p.push('기존 코퍼스: 0회 ' + zero + ' / 1편에서만 ' + fragile + ' / 항목 평균 노출 ' + (led.reduce((a, x) => a + x.ex.lines, 0) / led.length).toFixed(1) + '줄');
p.push('');
p.push('=== 커리큘럼이 새로 소개한 항목 (기존 0회) ===');
led.filter(x => x.state === 'new').forEach(x => p.push('  ' + x.uid + ' [' + x.kind + '] ' + x.key + (x.cur.targets ? '  (target ' + x.cur.targets + ')' : '')));
p.push('');
p.push('=== 커리큘럼에서 재활용한 항목 상위 20 ===');
led.filter(x => x.state === 'recycled').sort((a, b) => (b.cur.lines + b.cur.targets) - (a.cur.lines + a.cur.targets)).slice(0, 20)
  .forEach(x => p.push('  ' + x.uid + ' [' + x.kind + '] ' + x.key + '  기존 ' + x.ex.lines + '줄/' + x.ex.dialogs + '편 → 커리큘럼 ' + (x.cur.lines + x.cur.targets)));
p.push('');
p.push('=== 단원별 ===');
(META.units || []).forEach(u => {
  const ds = DLG.filter(d => d.unit === u.id);
  const tg = new Set(); ds.forEach(d => d.lines.forEach(l => (l.targets || []).forEach(t => tg.add(t.kind + '\u0000' + norm(t.key)))));
  p.push(u.id + ' ' + u.title + ' — 대화 ' + ds.length + '편 / 목표 항목 ' + tg.size + '개');
  ds.forEach(d => p.push('   ' + d.id + ' [' + d.kind + '] ' + d.title + ' (' + d.lines.length + '줄)'));
});

fs.writeFileSync(path.join(OUT, 'ledger.json'), JSON.stringify({ version: 'cur-ledger-1', generated: new Date().toISOString(), summary: sum, items: led }, null, 0), 'utf8');
fs.writeFileSync(path.join(OUT, 'coverage-cur.txt'), p.join('\n'), 'utf8');
console.log(p.slice(0, 30).join('\n'));
