/* cur-sub-ledger.cjs — 하위 항목 원장.
   subitems.json 의 항목마다 커리큘럼 대화에서의 노출을 센다.
   한자읽기: 줄의 [한자|읽기] 블록을 strict(완전 일치) / loose(부분 일치) 로 센다.
   활용행·품사행: 예문·행 셀의 표면형이 줄에 나오면 byText, 부모 키가 target 이면 byTarget.
   의미: v1 은 부모 키가 target 일 때만 센다.
   출력: build/curriculum/sub-ledger.json / sub-coverage.txt
   사용: node tools/cur-sub-ledger.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const OUT = path.join(ROOT, 'build/curriculum');
const sub = JSON.parse(fs.readFileSync(path.join(OUT, 'subitems.json'), 'utf8'));
const subs = sub.items;
const N = subs.length;

/* ── 대화 로드 ── */
const curFiles = fs.readdirSync(CUR).filter(f => f.endsWith('.js'))
  .sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
new Function(curFiles.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__CUR={META:CURRICULUM_META,DLG:CURRICULUM};')();
const { META, DLG } = globalThis.__CUR;

const norm = s => String(s == null ? '' : s)
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\{([^{}]+)\}/g, '$1').replace(/\[([^\]]+)\]/g, '$1')
  .replace(/[〜～]/g, '～').replace(/[\s（）()「」]/g, '').replace(/[／/]/g, '/').toLowerCase();
const toPlain = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
const toSpoken = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');

const LINES = [];
DLG.forEach(d => (d.lines || []).forEach(l => {
  const plain = toPlain(l.s), spoken = toSpoken(l.s);
  LINES.push({
    id: d.id, s: String(l.s || ''), plain, spoken, text: plain + '\u0000' + spoken,
    targets: (l.targets || []).map(t => norm(t.key))
  });
}));
const N_LINES = LINES.length;

const strict = new Int32Array(N), loose = new Int32Array(N), byText = new Int32Array(N), byTarget = new Int32Array(N);

/* ── 한자읽기: [base|reading] 블록 ── */
const KR_BY_KANJI = new Map();
subs.forEach((x, i) => {
  if (x.kind !== '한자읽기') return;
  if (!KR_BY_KANJI.has(x.kanji)) KR_BY_KANJI.set(x.kanji, []);
  KR_BY_KANJI.get(x.kanji).push(i);
});
const kataToHira = s => String(s || '').replace(/[\u30A1-\u30F6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const rnorm = s => kataToHira(String(s || '')).replace(/[ー.·・、,，\-]/g, ''); /* ー·구두점 무시, 가타카나→히라가나 */
LINES.forEach(l => {
  for (const m of l.s.matchAll(/\[([^\]|]+)\|([^\]]+)\]/g)) {
    const base = m[1], reading = m[2], seen = new Set();
    for (const ch of base) {
      const arr = KR_BY_KANJI.get(ch);
      if (!arr) continue;
      for (const i of arr) {
        if (seen.has(i)) continue;
        seen.add(i);
        const x = subs[i];
        if (base === x.kanji && rnorm(reading) === rnorm(x.reading)) strict[i]++;
        if (base.includes(x.kanji) && rnorm(reading).includes(rnorm(x.reading))) loose[i]++;
      }
    }
  }
});

/* ── 텍스트 표면형 색인 (활용행 예문 · 품사행 행 셀) ── */
const FORMIDX = new Map();
function addForm(i, form) {
  form = String(form || '').trim();
  if (form.length < 2) return;
  const k = form.slice(0, 2);
  if (!FORMIDX.has(k)) FORMIDX.set(k, []);
  FORMIDX.get(k).push([i, form]);
}
function addCell(i, cell) {
  [toPlain(cell), toSpoken(cell)].forEach(v => {
    String(v).split(/[\s·・、,，/／]+/).forEach(f => addForm(i, f));
  });
}
subs.forEach((x, i) => { if (x.kind === '활용행') (x.examples || []).forEach(c => addCell(i, c)); });
subs.forEach((x, i) => { if (x.kind === '품사행') (x.row || []).forEach(c => addCell(i, c)); });
LINES.forEach(l => {
  const s = l.text, hit = new Set();
  for (let p = 0; p < s.length; p++) {
    const arr = FORMIDX.get(s.slice(p, p + 2));
    if (!arr) continue;
    for (const [i, form] of arr) if (!hit.has(i) && s.startsWith(form, p)) hit.add(i);
  }
  hit.forEach(i => byText[i]++);
});

/* ── byTarget ── */
const TARGETS = [];
LINES.forEach(l => l.targets.forEach(t => TARGETS.push(t)));
const countTarget = key => {
  const k = norm(key);
  if (!k) return 0;
  let n = 0;
  for (const t of TARGETS) if (t.includes(k)) n++;
  return n;
};
subs.forEach((x, i) => {
  if (x.kind === '활용행') byTarget[i] = countTarget(x.table);
  else if (x.kind === '품사행') byTarget[i] = countTarget(x.parent);
  else if (x.kind === '의미') {
    const parentKey = x.key.endsWith(' · ' + x.sense) ? x.key.slice(0, x.key.length - x.sense.length - 3) : x.key;
    byTarget[i] = countTarget(parentKey);
  }
});

/* ── 집계 ── */
const KINDS = ['한자읽기', '활용행', '품사행', '의미'];
const ASCII = { '한자읽기': 'HANJA-READING', '활용행': 'CONJ-ROW', '품사행': 'POS-ROW', '의미': 'SENSE' };
const coveredOf = (x, i) => x.kind === '한자읽기' ? (strict[i] > 0 || loose[i] > 0)
  : x.kind === '의미' ? byTarget[i] > 0 : (byText[i] > 0 || byTarget[i] > 0);
const pct = (a, b) => b ? (a * 100 / b) : 0;

const summary = {};
KINDS.forEach(k => {
  const idx = [];
  subs.forEach((x, i) => { if (x.kind === k) idx.push(i); });
  const cov = idx.filter(i => coveredOf(subs[i], i));
  const s = { total: idx.length, covered: cov.length, missing: idx.length - cov.length, pct: +pct(cov.length, idx.length).toFixed(1) };
  if (k === '한자읽기') { s.strict = idx.filter(i => strict[i] > 0).length; s.loose = idx.filter(i => loose[i] > 0).length; }
  if (k === '활용행' || k === '품사행') { s.byText = idx.filter(i => byText[i] > 0).length; s.byTarget = idx.filter(i => byTarget[i] > 0).length; }
  if (k === '의미') s.byTarget = cov.length;
  s.missingKeys = idx.filter(i => !coveredOf(subs[i], i)).slice(0, 30).map(i => subs[i].key);
  summary[k] = s;
});

const led = subs.map((x, i) => {
  const rec = { uid: x.uid, kind: x.kind, key: x.key, parent: x.parent, byText: byText[i], byTarget: byTarget[i], covered: coveredOf(x, i) };
  if (x.kind === '한자읽기') { rec.strict = strict[i]; rec.loose = loose[i]; }
  return rec;
});

fs.writeFileSync(path.join(OUT, 'sub-ledger.json'), JSON.stringify({
  version: 'cur-sub-ledger-1', generated: new Date().toISOString(),
  note: '의미: v1 은 부모 키가 줄 target 에 있을 때만 센다.',
  summary, items: led
}, null, 0), 'utf8');

/* ── 한국어 보고서 ── */
const p = [];
p.push('=== 하위 항목 커버리지 ===');
p.push('대화 ' + DLG.length + '편 / ' + N_LINES + '줄 / 하위 항목 ' + N + '개');
KINDS.forEach(k => {
  const s = summary[k];
  p.push('');
  p.push('[' + k + '] 전체 ' + s.total + ' · 커버 ' + s.covered + ' (' + s.pct + '%) · 빠짐 ' + s.missing);
  if (k === '한자읽기') p.push('  strict ' + s.strict + ' · loose ' + s.loose);
  if (k === '활용행' || k === '품사행') p.push('  byText ' + s.byText + ' · byTarget ' + s.byTarget);
  p.push('  빠진 키 (앞 30):');
  if (!s.missingKeys.length) p.push('    (없음)');
  s.missingKeys.forEach(x => p.push('    ' + x));
});
const tot = KINDS.reduce((a, k) => a + summary[k].total, 0);
const cov = KINDS.reduce((a, k) => a + summary[k].covered, 0);
p.push('');
p.push('전체: ' + cov + ' / ' + tot + ' (' + pct(cov, tot).toFixed(1) + '%)');
p.push('※ 의미(SNS)는 v1 에서 부모 키가 줄 target 에 있을 때만 센다.');
fs.writeFileSync(path.join(OUT, 'sub-coverage.txt'), p.join('\n'), 'utf8');

/* ── 콘솔(ASCII) ── */
console.log('=== sub-item coverage ===');
KINDS.forEach(k => {
  const s = summary[k];
  console.log(ASCII[k].padEnd(14) + ' total=' + s.total + ' covered=' + s.covered + ' (' + s.pct + '%) missing=' + s.missing);
});
console.log('overall       total=' + tot + ' covered=' + cov + ' (' + pct(cov, tot).toFixed(1) + '%)');
console.log('wrote build/curriculum/sub-ledger.json');
