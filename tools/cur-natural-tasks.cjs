/* cur-natural-tasks.cjs — 일본식 자연화 작업 지시서를 에이전트별로 나눈다.
   입력: build/curriculum/natural-plan.json (tools/cur-natural.cjs)
   기준: drop.length > 0 인 줄만 대상.
   파일 단위로 묶고(가중치 = 대상 줄 수), 가장 작업량이 적은 에이전트에 차례로 배정한다.
   출력: build/curriculum/<outPrefix>-N<k>.md
         build/curriculum/<outPrefix>-summary.txt
   사용: node tools/cur-natural-tasks.cjs [agents=6] [outPrefix=natural-task]
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build/curriculum');
const PLAN = path.join(OUT, 'natural-plan.json');

const parsePositiveInt = (v, d) => {
  const n = parseInt(String(v == null ? '' : v), 10);
  return Number.isFinite(n) && n > 0 ? n : d;
};
const AGENTS = parsePositiveInt(process.argv[2], 6);
const PREFIX = (process.argv[3] || 'natural-task').replace(/[\\/:*?"<>|]/g, '_');

if (!fs.existsSync(PLAN)) {
  console.error('missing ' + path.relative(ROOT, PLAN).replace(/\\/g, '/') + ' — run node tools/cur-natural.cjs first');
  process.exit(1);
}
const plan = JSON.parse(fs.readFileSync(PLAN, 'utf8'));
const entries = (plan.entries || []).filter(e => Array.isArray(e.drop) && e.drop.length > 0);

/* 파일별로 묶는다. 순서는 결정적으로: 가중치 내림차순, 파일명 오름차순. */
const byFile = new Map();
entries.forEach(e => {
  const f = e.file || '(unknown)';
  if (!byFile.has(f)) byFile.set(f, []);
  byFile.get(f).push(e);
});
const fileGroups = [...byFile.entries()].map(([file, list]) => ({
  file,
  entries: list.slice().sort((a, b) => (a.line - b.line) || (a.dlg < b.dlg ? -1 : a.dlg > b.dlg ? 1 : 0)),
  weight: list.length
}));
fileGroups.sort((a, b) => (b.weight - a.weight) || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));

/* 그리디 밸런싱: 다음 파일은 지금까지 작업량이 가장 적은 에이전트에게. 동률이면 번호가 작은 쪽. */
const agents = Array.from({ length: AGENTS }, (_, i) => ({ no: i + 1, files: [], weight: 0 }));
for (const g of fileGroups) {
  let best = agents[0];
  for (const a of agents) if (a.weight < best.weight) best = a;
  best.files.push(g);
  best.weight += g.weight;
}
agents.forEach(a => {
  a.files.sort((x, y) => (x.file < y.file ? -1 : x.file > y.file ? 1 : 0));
  a.lines = a.files.reduce((s, g) => s + g.weight, 0);
});

const listOrNone = arr => (arr && arr.length ? '`' + arr.join('') + '`' : '(없음)');
const targetsOrNone = arr => (arr && arr.length ? arr.join(' | ') : '(없음)');
const lvLabel = lv => {
  const n = parseInt(String(lv == null ? '' : lv), 10);
  return Number.isFinite(n) && n >= 1 && n <= 5 ? 'N' + n : String(lv == null ? '' : lv);
};

function header(a) {
  return [
    '# 자연화 작업 N' + a.no,
    '',
    '브리프: `build/curriculum/SPLIT-BRIEF.md`',
    '',
    '작업 루트: `' + ROOT + '`',
    '',
    '## 규칙',
    '- 배정된 파일의 **배정된 줄만** 고친다. 같은 파일의 다른 줄과 다른 대화는 원문 그대로 둔다.',
    '- 등급 8(일본 상용한자)은 그대로 둔다. 절대 건드리지 않는다.',
    '- 대상은 등급 9·10 또는 registry 에 없는 희귀 한자뿐이다 (각 줄의 `drop`).',
    '- 같은 뜻의 더 흔한 일본어 표기가 있으면 그쪽을 쓴다 (예: 蝦→海老/えび, 蝸牛→かたつむり, 珈琲→コーヒー).',
    '- 각 줄의 **모든 target** 과 **`keep` 한자**는 반드시 남긴다. 버리지 않는다.',
    '- 이름을 지어내지 않는다 (인명·지명·가게 이름은 원문에 있는 것만).',
    '- **줄 수를 바꾸지 않는다.** 한 줄을 늘리거나 줄이거나 지우지 않는다.',
    '- 표기 규칙: 모든 한자에 `[漢字|よみ]` 후리가나 (`[かな|かな]` 금지), `{}` 는 item 배지 target, 숫자는 한자 수사, 문장부호는 전각 `、。「」！？` 만, 중국식 간체자·중국어 어휘 금지.',
    '- 고친 파일마다 `node tools/cur-validate.cjs <file>` 를 돌려 ERRORS 0 이 될 때까지 고친다.',
    '',
    '## 배정: 파일 ' + a.files.length + '개 · 줄 ' + a.lines + '줄',
    ''
  ].join('\n');
}

function entryBlock(e) {
  return [
    '### ' + e.dlg + ':' + e.line + '  keep ' + (e.keep && e.keep.length ? '[' + e.keep.join('') + ']' : '[]') + '  drop [' + e.drop.join('') + ']',
    '- dlgs: `' + e.dlg + ':' + e.line + '`' + (e.lv != null ? '  (' + lvLabel(e.lv) + ')' : ''),
    '- keep: ' + listOrNone(e.keep),
    '- drop: ' + listOrNone(e.drop),
    '- 현재: ' + String(e.text == null ? '' : e.text),
    '- ko: ' + String(e.ko == null ? '' : e.ko),
    '- targets: ' + targetsOrNone(e.targets),
    ''
  ].join('\n');
}

function fileBlock(g) {
  return [
    '## ' + g.file + '  (' + g.weight + '줄)',
    '',
    g.entries.map(entryBlock).join('\n')
  ].join('\n');
}

const written = [];
agents.forEach(a => {
  const name = PREFIX + '-N' + a.no + '.md';
  const body = header(a) + '\n' + a.files.map(fileBlock).join('\n');
  fs.writeFileSync(path.join(OUT, name), body.replace(/\r\n/g, '\n'), 'utf8');
  written.push(name);
});

/* 요약 파일 */
const sum = [];
sum.push('natural tasks summary');
sum.push('agents=' + AGENTS + ' files=' + fileGroups.length + ' lines=' + entries.length);
sum.push('');
agents.forEach(a => {
  sum.push('[agent ' + a.no + '] ' + PREFIX + '-N' + a.no + '.md');
  sum.push('  files=' + a.files.length + ' lines=' + a.lines);
  a.files.forEach(g => sum.push('  ' + g.file + ': ' + g.weight + ' lines'));
  sum.push('');
});
sum.push('TOTAL files=' + fileGroups.length + ' lines=' + entries.length);
const summaryName = PREFIX + '-summary.txt';
fs.writeFileSync(path.join(OUT, summaryName), sum.join('\n') + '\n', 'utf8');
written.push(summaryName);

console.log('agents=' + AGENTS + ' files=' + fileGroups.length + ' lines=' + entries.length);
