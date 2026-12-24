/* cur-converge.cjs — 수렴 판정.
   기존 도구를 실행하고 산출물을 읽어 수렴 기준 충족 여부를 요약한다.
   커리큘럼 데이터 파일은 수정하지 않는다.
   출력: build/curriculum/convergence.txt / convergence.json
   사용: node tools/cur-converge.cjs [--no-run]
*/
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'build/curriculum');
const NO_RUN = process.argv.includes('--no-run');

function readOut(name) {
  try { return fs.readFileSync(path.join(OUT, name), 'utf8'); }
  catch (e) { return null; }
}

const toolResults = [];
function runTool(script, args) {
  if (NO_RUN) return null;
  const full = path.join(ROOT, 'tools', script);
  try {
    const stdout = execFileSync(process.execPath, [full].concat(args || []), {
      cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 64 * 1024 * 1024, timeout: 120000
    });
    toolResults.push({ script, ok: true, exitCode: 0, stdout: String(stdout) });
    return String(stdout);
  } catch (e) {
    const stdout = e && e.stdout != null ? String(e.stdout) : '';
    const stderr = e && e.stderr != null ? String(e.stderr) : '';
    toolResults.push({
      script, ok: false,
      exitCode: typeof e.status === 'number' ? e.status : null,
      error: String((e && e.message) || e || 'unknown error').split(/\r?\n/)[0],
      stdout, stderr
    });
    return stdout;
  }
}

/* 1. 도구 실행 */
const stdoutValidate = runTool('cur-validate.cjs', []);
const stdoutCn = runTool('cur-cn.cjs', []);
const stdoutDensity = runTool('cur-density.cjs', ['6']);
const stdoutNatural = runTool('cur-natural.cjs', []);
const stdoutQa = runTool('cur-qa.cjs', []);
const stdoutSubLedger = runTool('cur-sub-ledger.cjs', []);
const stdoutWave = runTool('cur-wave-check.cjs', []);

/* 2. 수집 */
const metrics = {};

/* 2-1. validate */
{
  const txt = readOut('validate.txt');
  let errors = null, warns = null;
  if (txt != null) {
    const em = txt.match(/^ERRORS\s+(\d+)/m);
    const wm = txt.match(/^WARNS\s+(\d+)/m);
    if (em) errors = parseInt(em[1], 10);
    if (wm) warns = parseInt(wm[1], 10);
  }
  const tool = toolResults.find(t => t.script === 'cur-validate.cjs');
  const ok = errors === 0 && (!tool || tool.ok);
  metrics.validate = { errors, warns, toolOk: tool ? tool.ok : null, pass: ok };
}

/* 2-2. cn-report */
{
  let simp = null, cnWords = null, cnPunct = null, unknownJP = null, heavy = null, dense = null;
  let source = null;
  const lines = String(stdoutCn || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const last = lines.slice().reverse().find(l => l.startsWith('simp='));
  if (last) {
    source = 'console';
    const re = /simp=(\d+)\s+cnWords=(\d+)\s+cnPunct=(\d+)(?:\s+unknownJP=(\d+))?(?:\s+heavy=(\d+))?(?:\s+dense=(\d+))?/;
    const m = last.match(re);
    if (m) {
      simp = parseInt(m[1], 10);
      cnWords = parseInt(m[2], 10);
      cnPunct = parseInt(m[3], 10);
      if (m[4] != null) unknownJP = parseInt(m[4], 10);
      if (m[5] != null) heavy = parseInt(m[5], 10);
      if (m[6] != null) dense = parseInt(m[6], 10);
    }
  }
  if (simp == null) {
    const txt = readOut('cn-report.txt');
    if (txt != null) {
      source = 'file';
      const a = txt.match(/^간체자:\s*(\d+)/m);
      const b = txt.match(/^중국어 단어:\s*(\d+)/m);
      const c = txt.match(/^중국식 문장부호:\s*(\d+)/m);
      if (a) simp = parseInt(a[1], 10);
      if (b) cnWords = parseInt(b[1], 10);
      if (c) cnPunct = parseInt(c[1], 10);
      const um = txt.match(/\n\s+(\d+)\n\s*\n## /);
      if (um) unknownJP = parseInt(um[1], 10);
      const hm = txt.match(/연속 한자 4자 이상\(한자 제외\):\s*(\d+)/);
      if (hm) heavy = parseInt(hm[1], 10);
      const dm = txt.match(/한자 비율 55% 이상:\s*(\d+)/);
      if (dm) dense = parseInt(dm[1], 10);
    }
  }
  const tool = toolResults.find(t => t.script === 'cur-cn.cjs');
  const ok = simp === 0 && cnWords === 0 && cnPunct === 0 && (!tool || tool.ok);
  metrics.cn = { simp, cnWords, cnPunct, unknownJP, heavy, dense, source, toolOk: tool ? tool.ok : null, pass: ok };
}

/* 2-3. density */
{
  const txt = readOut('density.txt');
  let excess = null, dialogues = null, cap = 6;
  if (txt != null) {
    const em = txt.match(/^밀도 초과\s+(\d+)\s*편/m);
    if (em) excess = parseInt(em[1], 10);
    const dm = txt.match(/^대화\s+(\d+)/m);
    if (dm) dialogues = parseInt(dm[1], 10);
    const cm = txt.match(/상한 목표\s+(\d+)\s*개/);
    if (cm) cap = parseInt(cm[1], 10);
  }
  const tool = toolResults.find(t => t.script === 'cur-density.cjs');
  const ok = excess === 0 && (!tool || tool.ok);
  metrics.density = { excess, dialogues, cap, toolOk: tool ? tool.ok : null, pass: ok };
}

/* 2-4. natural */
{
  let entries = null, replaceable = null, dropTotal = null;
  const txt = readOut('natural-plan.json');
  if (txt != null) {
    try {
      const j = JSON.parse(txt);
      const arr = Array.isArray(j.entries) ? j.entries : [];
      entries = arr.length;
      replaceable = arr.filter(e => Array.isArray(e.drop) && e.drop.length > 0).length;
      dropTotal = arr.reduce((a, e) => a + (Array.isArray(e.drop) ? e.drop.length : 0), 0);
    } catch (e) { /* parse error -> null */ }
  }
  const tool = toolResults.find(t => t.script === 'cur-natural.cjs');
  const ok = replaceable === 0 && (!tool || tool.ok);
  metrics.natural = { entries, replaceable, dropTotal, toolOk: tool ? tool.ok : null, pass: ok };
}

/* 2-5. ledger */
{
  let total = null, nonHanjaMissing = null, hanjaMissing = null;
  const txt = readOut('ledger.json');
  if (txt != null) {
    try {
      const j = JSON.parse(txt);
      const items = Array.isArray(j.items) ? j.items : [];
      total = items.length;
      nonHanjaMissing = items.filter(it => it.kind !== '한자' && it.state === 'missing').length;
      hanjaMissing = items.filter(it => it.kind === '한자' && it.state === 'missing').length;
    } catch (e) { /* parse error -> null */ }
  }
  const ok = nonHanjaMissing === 0;
  metrics.ledger = { total, nonHanjaMissing, hanjaMissing, pass: ok };
}

/* 2-6. wave-check */
{
  let used = null, planned = null;
  const lines = String(stdoutWave || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const cl = lines.slice().reverse().find(l => /^used\s+\d+\s*\/\s*planned\s+\d+/.test(l));
  if (cl) {
    const m = cl.match(/^used\s+(\d+)\s*\/\s*planned\s+(\d+)/);
    used = parseInt(m[1], 10);
    planned = parseInt(m[2], 10);
  }
  if (used == null) {
    const txt = readOut('wave-check.txt');
    if (txt != null) {
      const m = txt.match(/^전체:\s*(\d+)\s*\/\s*(\d+)/m);
      if (m) { used = parseInt(m[1], 10); planned = parseInt(m[2], 10); }
    }
  }
  const tool = toolResults.find(t => t.script === 'cur-wave-check.cjs');
  const ok = used != null && planned != null && used === planned && (!tool || tool.ok);
  metrics.wave = { used, planned, toolOk: tool ? tool.ok : null, pass: ok };
}

const converged = !!(metrics.validate.pass && metrics.cn.pass && metrics.density.pass &&
  metrics.natural.pass && metrics.ledger.pass && metrics.wave.pass);

/* 3. 출력 파일 */
const okStr = v => v ? 'OK' : 'FAIL';
const status = v => v ? '통과' : '미달';
const fmt = v => (v == null ? '-' : String(v));

const table = [];
table.push('지표 | 현재 | 기준 | 상태');
table.push('cur-validate ERRORS | ' + fmt(metrics.validate.errors) + ' | 0 | ' + status(metrics.validate.pass));
table.push('cn simp/cnWords/cnPunct | ' + fmt(metrics.cn.simp) + '/' + fmt(metrics.cn.cnWords) + '/' + fmt(metrics.cn.cnPunct) + ' | 0/0/0 | ' + status(metrics.cn.pass));
table.push('density 밀도 초과 (cap ' + fmt(metrics.density.cap) + ') | ' + fmt(metrics.density.excess) + '편 / 대화 ' + fmt(metrics.density.dialogues) + '편 | 0편 | ' + status(metrics.density.pass));
table.push('natural replaceable | ' + fmt(metrics.natural.replaceable) + ' (항목 ' + fmt(metrics.natural.entries) + ') | 0 | ' + status(metrics.natural.pass));
table.push('ledger missing (한자 제외) | ' + fmt(metrics.ledger.nonHanjaMissing) + ' | 0 | ' + status(metrics.ledger.pass));
table.push('ledger 한자 missing | ' + fmt(metrics.ledger.hanjaMissing) + ' | 참고 | 참고');
table.push('wave-check used/planned | ' + fmt(metrics.wave.used) + '/' + fmt(metrics.wave.planned) + ' | used == planned | ' + status(metrics.wave.pass));

const failedTools = toolResults.filter(t => !t.ok);
if (failedTools.length) {
  table.push('');
  table.push('도구 실행 오류:');
  failedTools.forEach(t => table.push('- ' + t.script + ' (exit ' + fmt(t.exitCode) + '): ' + String(t.error || '').replace(/\r?\n/g, ' ')));
}
table.push('');
table.push('수렴 여부: ' + (converged ? '통과' : '미달'));

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'convergence.txt'), table.join('\n') + '\n', 'utf8');

const json = {
  generated: new Date().toISOString(),
  runTools: !NO_RUN,
  converged,
  metrics,
  tools: toolResults.map(t => ({
    script: t.script,
    ok: t.ok,
    exitCode: t.exitCode,
    error: t.ok ? undefined : t.error,
    stdoutTail: t.ok ? String(t.stdout || '').trim().split(/\r?\n/).slice(-3) :
      String(t.stdout || '').trim().split(/\r?\n/).slice(-3)
  }))
};
fs.writeFileSync(path.join(OUT, 'convergence.json'), JSON.stringify(json, null, 2) + '\n', 'utf8');

/* 4. 콘솔 (ASCII only) */
const consoleLine = 'CONVERGED=' + (converged ? 'true' : 'false') +
  ' validator=' + okStr(metrics.validate.pass) +
  ' cn=' + okStr(metrics.cn.pass) +
  ' density=' + fmt(metrics.density.excess) + '/' + fmt(metrics.density.dialogues) +
  ' natural=' + fmt(metrics.natural.replaceable) +
  ' missing=' + fmt(metrics.ledger.nonHanjaMissing) +
  ' hanjaMissing=' + fmt(metrics.ledger.hanjaMissing) +
  ' wave=' + fmt(metrics.wave.used) + '/' + fmt(metrics.wave.planned) +
  (failedTools.length ? ' toolErrors=' + failedTools.length : '');
console.log(consoleLine);

process.exitCode = converged ? 0 : 1;
