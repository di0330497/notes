// dialogue-gate.mjs — 대화 품질 커트라인 스캐너 (4개 불변량)
// 실행: node build/continuity/dialogue-gate.mjs [out.json]
// 원칙: 커트라인은 거부 장치다. 자동 검사는 후보를 잡고, 최종 판정은 콜드 리드가 한다.
// 검사 대상은 index.html에 등록된 대화 파일이다. 삭제된 바이블/미등록 레거시 파일은
// 더 이상 스캔하지 않는다 — 리포트가 실제 사이트의 대화를 가리켜야 한다.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..'); // j/2b10e90aebe237af55
globalThis.DIALOGS = [];
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dlgFiles = [...html.matchAll(/<script\s+src="data\/([^"]+\.js)[^"]*"/g)]
  .map(m => m[1]).filter(f => /^dialogue-[\w-]+\.js$/.test(f));
for (const name of dlgFiles) {
  const f = path.join(root, 'data', name);
  vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
}
const strip = s => (s || '').replace(/\[([^\]|]+)\|[^\]]*\]/g, '$1').replace(/[{}]/g, '');
const endKey = s => {
  const t = strip(s).replace(/[。！？…]+$/, '');
  const m = t.match(/(ますね|ますよ|ですよ|ですね|だよ|だね|よね|じゃない|ないよ|んだ|ます|です|ね|よ|ぞ|な|わ|ん|け|か)$/);
  return m ? m[1] : t.slice(-2);
};
const bigrams = s => { const r = new Set(); for (let i = 0; i + 1 < s.length; i++) r.add(s.slice(i, i + 2)); return r; };
const jaccard = (a, b) => {
  const A = bigrams(a), B = bigrams(b); let inter = 0;
  A.forEach(x => { if (B.has(x)) inter++; });
  const uni = A.size + B.size - inter; return uni ? inter / uni : 0;
};
const REACT = /^(うん|はい|ううん|ええ|そう|ほんま|なるほど|じゃあ|でも|だって|あ|お|ありがとう)/;
// 보정(2026-12-13): 반응 시작어는 줄머리 반복에서 제외한다(삽입한 짧은 반응줄이
// 오히려 N4를 악화시키는 측정 왜곡 방지). 커트라인은 반응 시작어 자체가 아니라
// 내용 줄머리의 반복을 본다.
const REACT_OPENERS = new Set(['うん', 'はい', 'ええ', 'そう', 'ほん', 'なる', 'まじ', 'いい', 'あり']);
// 보정: 고유명 후보는 코퍼스에서 드문 가타카나 연쇄로 한정한다.
// 여러 장면에 두루 나오는 단어(コーヒー/カフェ 등 일반명사는 N1이 아니라 N2 주제로 본다.
const KATA_FREQ = {};
DIALOGS.forEach(d => {
  const seen = new Set();
  d.lines.forEach(l => { (strip(l.s).match(/[ァ-ヶー]{3,}/g) || []).forEach(t => seen.add(t)); });
  seen.forEach(t => { KATA_FREQ[t] = (KATA_FREQ[t] || 0) + 1; });
});

function audit(d) {
  const lines = d.lines.map(l => strip(l.s));
  const v = []; // {code, inv, line, msg}
  const add = (code, inv, line, msg) => v.push({ code, inv, line, msg });

  // S: 상태 합법성 (키워드 순서 휴리스틱 — 후보 검출, 확정은 콜드 리드)
  // 베이스라인 측정(2026-12-13): S1/S3 후보 17건 전수 콜드 리드 결과 확정 위반 0건
  // (미래 계획·제안·마감 시각을 완료 사건으로 오탐). 후보는 확정으로 간주하지 않는다.
  lines.forEach((s, i) => {
    if (/(飲むと|食べると|飲んだら|食べたら)/.test(s)) {
      const before = lines.slice(0, i).join(' ');
      if (!/(注文|頼み|運|持ってき|出てき|来ました|きました|置きました|皿|カップ|グラス|コップ)/.test(before))
        add('S1', 'state', i, '주문·제공 전 섭취 가정 패턴');
    }
    if (/(座ってください|どうぞ座って)/.test(s) && i >= 4)
      add('S2', 'state', i, '대화 진행 후 앉으라는 초대');
  });
  const firstIdx = re => lines.findIndex(s => re.test(s));
  const priceIdx = firstIdx(/円|予算|値段|いくら|お金|財布/);
  const buyIdx = firstIdx(/買います|買うよ|買いましょう|これにします|これにするわ|に決め|決まりだ|にしよう/);
  if (priceIdx > buyIdx && buyIdx >= 0 && priceIdx >= 0)
    add('S3', 'state', buyIdx, `구매 결정(L${buyIdx})이 가격·예산 확인(L${priceIdx})보다 앞`);

  // U: 응답성
  let qrun = 0;
  lines.forEach((s, i) => {
    if (s.trim().endsWith('？') || s.includes('？')) { qrun++; if (qrun >= 2) add('U1', 'uptake', i, '질문 연속 — 답 없는 질문'); }
    else qrun = 0;
  });
  let jumps = 0;
  for (let i = 1; i < lines.length; i++) {
    const prev = lines[i - 1], cur = lines[i];
    if (cur.includes('？')) continue;
    if (REACT.test(cur)) continue;
    const j = jaccard(prev, cur);
    if (j < 0.06 && !prev.includes('？')) { jumps++; }
  }
  if (jumps >= 4) add('U2', 'uptake', -1, `주제 점프 후보 ${jumps}회 (인접 유사도 <0.06)`);
  let run = 0;
  lines.forEach((s, i) => {
    if (!s.includes('？') && s.length > 14) { run++; if (run >= 4) add('U3', 'uptake', i, '긴 진술 4연속'); }
    else run = 0;
  });
  const tagged = d.lines.map((l, i) => l.item ? i : -1).filter(i => i >= 0);
  for (let i = 1; i < tagged.length; i++)
    if (tagged[i] - tagged[i - 1] === 1) add('U4', 'uptake', tagged[i], '태그 줄 인접 배치(패턴 나열)');
  if (tagged.length / d.lines.length > 1 / 3) add('U5', 'uptake', -1, `태그 밀도 ${tagged.length}/${d.lines.length}`);

  // N: 신규성/반복
  const per = {};
  lines.forEach((s, i) => {
    [...new Set(s.match(/[ァ-ヶー]{3,}/g) || [])].forEach(t => { (per[t] = per[t] || []).push(i); });
  });
  Object.entries(per).forEach(([t, idx]) => {
    const properCandidate = (KATA_FREQ[t] || 0) <= 12;
    if (properCandidate)
      for (let i = 1; i < idx.length; i++)
        if (idx[i] - idx[i - 1] === 1) add('N1', 'novelty', idx[i], `고유명 인접 반복 ${t} L${idx[i - 1]},${idx[i]}`);
    if (idx.length >= 4) add('N2', 'novelty', idx[0], `${properCandidate ? t : t + '(일반명사 주제)'} x${idx.length} (L${idx.join(',')})`);
  });
  const ends = {}, opens = {};
  lines.forEach(s => { const e = endKey(s); ends[e] = (ends[e] || 0) + 1; const o = s.slice(0, 2); opens[o] = (opens[o] || 0) + 1; });
  Object.entries(ends).forEach(([e, n]) => { if (n >= 4) add('N3', 'novelty', -1, `문장 종결 ${e} x${n}`); });
  Object.entries(opens).forEach(([o, n]) => { if (n >= 3 && !REACT_OPENERS.has(o)) add('N4', 'novelty', -1, `줄머리 ${o} x${n}`); });
  for (let i = 1; i < lines.length; i++) {
    const j = jaccard(lines[i - 1], lines[i]);
    if (j >= 0.45) add('N5', 'novelty', i, `인접 줄 과유사 자카드 ${j.toFixed(2)}`);
  }

  // D: 화자 구별성
  const who = d.lines.map(l => l.who);
  const cyc2 = who.slice(0, 2), cyc3 = who.slice(0, 3);
  const rot2 = cyc2.length === 2 && who.every((w, i) => w === cyc2[i % 2]);
  const rot3 = new Set(cyc3).size === 3 && who.every((w, i) => w === cyc3[i % 3]);
  if (rot2 || rot3) add('D1', 'voice', -1, `엄격 로테이션 ${rot2 ? '2순환' : '3순환'}`);
  const shorts = lines.filter(s => s.length <= 7).length;
  if (shorts === 0) add('D2', 'voice', -1, '짧은 반응줄 0개 (전부 완결 진술)');
  const byWho = {};
  d.lines.forEach((l, i) => {
    const toks = [...new Set(strip(l.s).match(/[ァ-ヶー]{3,}/g) || [])];
    toks.forEach(t => { const k = l.who + ':' + t; byWho[k] = (byWho[k] || 0) + 1; });
  });
  Object.entries(byWho).forEach(([k, n]) => { if (n >= 3) add('D3', 'voice', -1, `화자 반복 어휘 ${k} x${n}`); });

  // 점수는 장면당 코드 1회로 센다(긴 진술 연속 같은 반복 코드가 순위를 지배하지 않게)
  const codes = new Set(v.map(x => x.code));
  const score = [...codes].reduce((a, code) => {
    const inv = v.find(x => x.code === code).inv;
    return a + (inv === 'state' ? 3 : inv === 'uptake' ? 2 : 1);
  }, 0);
  return { id: d.id, title: d.title, lines: d.lines.length, score, codes: [...codes], violations: v };
}

const results = DIALOGS.map(audit).sort((a, b) => b.score - a.score);
const byInv = { state: 0, uptake: 0, novelty: 0, voice: 0 };
const byCode = {};
const byCodeScenes = {};
results.forEach(r => r.violations.forEach(x => { byInv[x.inv]++; byCode[x.code] = (byCode[x.code] || 0) + 1; }));
results.forEach(r => [...new Set(r.violations.map(x => x.code))].forEach(c => { byCodeScenes[c] = (byCodeScenes[c] || 0) + 1; }));
const flagged = results.filter(r => r.score > 0);

console.log(`scenes=${results.length} flagged=${flagged.length} totalViolations=${results.reduce((a, r) => a + r.violations.length, 0)}`);
console.log('by invariant:', JSON.stringify(byInv));
console.log('by code (occurrences):', JSON.stringify(byCode));
console.log('by code (scenes):', JSON.stringify(byCodeScenes));
console.log('\nTOP 30 (score desc):');
results.slice(0, 30).forEach(r => {
  console.log(`${r.id} score=${r.score} v=${r.violations.length} ${r.title}`);
  r.violations.slice(0, 4).forEach(x => console.log(`   ${x.code} L${x.line} ${x.msg}`));
});
console.log('\nCLEAN (0 violations):', results.filter(r => r.score === 0).map(r => r.id).join(',') || '(none)');

const outPath = process.argv[2] || path.join(here, 'dialogue-gate-report.json');
fs.writeFileSync(outPath, JSON.stringify({ generated: new Date().toISOString(), total: results.length, byInv, byCode, byCodeScenes, results }, null, 1), 'utf8');
console.log('\nreport ->', outPath);
