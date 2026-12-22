/* cur-validate.cjs — 커리큘럼 대화 검사.
   - 스키마·단원 소속·id 중복
   - 후리가나/중괄호 짝, 반각 문장부호, 한자 후리가나 누락
   - targets[].key 가 레지스트리에 있는지, surface 가 그 줄에 실제로 있는지
   - item 배지가 그 줄 targets 중 하나와 일치하고 {…} 로 표시됐는지
   출력: build/curriculum/validate.txt
   사용: node tools/cur-validate.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const OUT = path.join(ROOT, 'build/curriculum');
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));

const norm = s => String(s == null ? '' : s)
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1')
  .replace(/\{([^{}]+)\}/g, '$1')
  .replace(/\[([^\]]+)\]/g, '$1')
  .replace(/[〜～]/g, '～')
  .replace(/[\s（）()「」]/g, '')
  .replace(/[／/]/g, '/')
  .toLowerCase();
const INDEX = new Map();
reg.items.forEach(x => INDEX.set(x.kind + '\u0000' + norm(x.key), x));
function suggest(kind, key) {
  const nk = norm(key);
  const c = reg.items.filter(x => x.kind === kind).map(x => x.key);
  const hit = c.find(k => norm(k) === nk) || c.find(k => norm(k).includes(nk) || nk.includes(norm(k)));
  return hit ? ' (혹시: ' + hit + ')' : '';
}

let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
files.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
/* 인자로 파일 하나를 주면 그 파일만 검사한다(서브에이전트가 동시에 돌 때 서로 덮어쓰지 않게). */
const ONLY = process.argv[2] && /\.js$/.test(process.argv[2]) ? path.basename(process.argv[2]) : null;
if (ONLY) files = ['00-manifest.js', ONLY].filter(f => fs.existsSync(path.join(CUR, f)));
const src = files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n')
  + '\n;globalThis.__CUR={META:CURRICULUM_META,DLG:CURRICULUM};';
new Function(src)();
const { META, DLG } = globalThis.__CUR;

const errors = [], warns = [];
const E = m => errors.push(m), W = m => warns.push(m);
const ids = new Set();
const unitIds = new Set((META.units || []).map(u => u.id));
const byId = new Map(DLG.map(d => [d.id, d]));
if (!ONLY) (META.units || []).forEach(u => (u.dialogues || []).forEach(id => { if (!byId.has(id)) E('unit ' + u.id + ': 없는 대화 ' + id); }));

function plainOf(s, mode) {
  s = String(s || '').replace(/\{|\}/g, '');
  if (mode === 'spoken') return s.replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');
  return s.replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');
}
const n = s => String(s || '').replace(/\s+/g, '').replace(/[〜～]/g, '～').toLowerCase();

let nLines = 0, nTargets = 0;
DLG.forEach(d => {
  const id = d.id || '(id없음)';
  if (!d.id) E(id + ': id 없음');
  if (ids.has(d.id)) E(id + ': id 중복'); ids.add(d.id);
  ['id', 'unit', 'title', 'scene', 'place', 'lv', 'chars', 'lines', 'points', 'tags'].forEach(k => {
    if (d[k] === undefined) E(id + ': 필드 없음 ' + k);
  });
  if (ONLY) { if (!unitIds.has(d.unit)) W(id + ': manifest에 아직 없는 unit ' + d.unit); }
  else if (!unitIds.has(d.unit)) E(id + ': 없는 unit ' + d.unit);
  if (!Array.isArray(d.lines) || d.lines.length < 8 || d.lines.length > 40) E(id + ': 줄 수 ' + ((d.lines || []).length) + ' (8~40)');
  nLines += (d.lines || []).length;

  (d.lines || []).forEach((l, i) => {
    const at = id + ' ' + (i + 1) + '줄';
    if (!l.who) E(at + ': who 없음');
    if (l.who && (d.chars || []).indexOf(l.who) < 0) E(at + ': who(' + l.who + ') 가 chars 에 없음');
    if (!l.s) { E(at + ': s 없음'); return; }
    if (!l.ko) E(at + ': ko 없음');
    const s = String(l.s);
    let b = 0, k = 0;
    for (const ch of s) {
      if (ch === '{') b++; else if (ch === '}') b--;
      else if (ch === '[') k++; else if (ch === ']') k--;
      if (b < 0 || k < 0) break;
    }
    if (b !== 0) E(at + ': {} 짝 안 맞음');
    if (k !== 0) E(at + ': [] 짝 안 맞음');
    if (/[,."']/.test(s.replace(/[a-zA-Z0-9]/g, ''))) E(at + ': 반각 문장부호 → ' + s);
    if (/\{[^|{}\[\]]+\|[^|{}\[\]]+\}/.test(s)) E(at + ': {漢字|よみ} 형식 금지, {[漢字|よみ]} 로 → ' + s);
    (s.match(/\[[^\]|]*\|[^\]]*\]/g) || []).forEach(t => {
      const m = /^\[([^|]*)\|([^\]]*)\]$/.exec(t);
      if (!m || !m[1] || !m[2]) { E(at + ': 빈 후리가나 → ' + t); return; }
      if (!/^[\u3040-\u30FF\u30FC]+$/.test(m[2])) E(at + ': 읽기가 가나가 아님 → ' + t);
      if (!/[\u4E00-\u9FFF\u3400-\u4DBF々〆ヶ]/.test(m[1])) E(at + ': 한자 없는 루비 → ' + t);
      if (/[0-9０-９]/.test(m[1])) E(at + ': 숫자 루비 금지 → ' + t);
    });
    const stripped = s.replace(/\[[^\]|]+\|[^\]]+\]/g, '').replace(/\[[^\]]*\]/g, '');
    const miss = [...new Set([...stripped].filter(ch => /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(ch)))];
    if (miss.length) E(at + ': 후리가나 없는 한자 ' + miss.join('') + ' → ' + s);

    const plain = plainOf(s, 'plain'), spoken = plainOf(s, 'spoken');
    const marked = (s.match(/\{[^{}]*\}/g) || []).join('|');
    const markedPlain = plainOf(marked, 'plain') + '|' + plainOf(marked, 'spoken');
    const seen = new Set();
    (l.targets || []).forEach(t => {
      nTargets++;
      const hit = INDEX.get(t.kind + '\u0000' + norm(t.key));
      if (!hit) { E(at + ': 사전에 없는 target ' + t.kind + ' · ' + t.key + suggest(t.kind, t.key)); return; }
      if (!t.surface) E(at + ': surface 없음 ' + t.key);
      else if (!n(plain).includes(n(t.surface)) && !n(spoken).includes(n(t.surface))) {
        E(at + ': surface 가 줄에 없음 「' + t.surface + '」 (' + t.key + ')');
      }
      if (seen.has(t.kind + '\u0000' + norm(t.key))) W(at + ': target 중복 ' + t.key);
      seen.add(t.kind + '\u0000' + norm(t.key));
    });
    if (l.item) {
      const m = /^([^ ·]+)\s*·\s*(.+)$/.exec(l.item);
      if (!m) E(at + ': item 형식 아님 → ' + l.item);
      else {
        const [_, kind, key] = m;
        if (!INDEX.has(kind + '\u0000' + norm(key))) E(at + ': item 키가 사전에 없음 → ' + key);
        const t = (l.targets || []).find(x => x.kind === kind && norm(x.key) === norm(key));
        if (!t) E(at + ': item 이 그 줄 targets 에 없음 → ' + l.item);
        else if (t.surface && !n(markedPlain).includes(n(t.surface))) E(at + ': item target 이 {…} 로 표시되지 않음 → ' + t.surface);
      }
    }
  });

  const keys = new Set();
  (d.tags || []).forEach(t => {
    if (!Array.isArray(t) || t.length < 2) { E(id + ': tags 형식 아님 → ' + JSON.stringify(t)); return; }
    const hit = INDEX.get(t[0] + '\u0000' + norm(t[1]));
    if (!hit) W(id + ': tags 키가 사전에 없음 → ' + t[0] + ' · ' + t[1]);
    keys.add(t[0] + '\u0000' + norm(t[1]));
  });
  (d.targets || []).forEach(t => {
    if (!INDEX.has(t.kind + '\u0000' + norm(t.key))) W(id + ': 대화 targets 키가 사전에 없음 → ' + t.kind + ' · ' + t.key);
  });
});

const uniqTargets = new Set();
DLG.forEach(d => (d.lines || []).forEach(l => (l.targets || []).forEach(t => uniqTargets.add(t.kind + '\u0000' + norm(t.key)))));
const head = [
  '=== 커리큘럼 검증 ===',
  '파일 ' + files.length + ' / 단원 ' + (META.units || []).length + ' / 대화 ' + DLG.length + ' / 줄 ' + nLines,
  'target 참조 ' + nTargets + ' / 고유 항목 ' + uniqTargets.size,
  'ERRORS ' + errors.length, ...errors.map(x => '  ✗ ' + x),
  'WARNS ' + warns.length, ...warns.slice(0, 60).map(x => '  · ' + x),
  errors.length ? '✗ 실패' : '✅ 통과'
];
const txt = head.join('\n');
const outName = ONLY ? 'validate-' + ONLY.replace(/\.js$/, '') + '.txt' : 'validate.txt';
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, outName), txt, 'utf8');
console.log(txt);
process.exitCode = errors.length ? 1 : 0;
