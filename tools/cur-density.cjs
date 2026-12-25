/* cur-density.cjs — 대화 밀도 측정: 한 대화에 목표가 몇 개 몰렸는가.
   기준: 목표 8개 초과 / 줄당 목표 1개 초과 / 줄당 희귀 한자 2자 이상.
   출력: build/curriculum/density.txt
   사용: node tools/cur-density.cjs [maxTargets=8]
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const OUT = path.join(ROOT, 'build/curriculum');
const CAP = Math.max(1, parseInt(process.argv[2] || '8', 10));
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));
const K = new Map(reg.items.filter(x => x.kind === '한자').map(x => [x.key, x]));
/* KANJIDIC 등급: 1~6 초·중등, 8 상용한자, 9 인명용, 10 표외, 0 미분류.
   희귀 = 9·10·0·미등록만. 8(상용한자)은 성인이면 다 아는 글자라 희귀로 세지 않는다. */
const RARE = ch => { const x = K.get(ch); return !x || ['9', '10', '0'].includes(String(x.level)) || x.level == null; };

let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
files.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
new Function(files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n') + '\n;globalThis.__D=CURRICULUM;')();
const D = globalThis.__D;
const plain = s => String(s || '').replace(/\{|\}/g, '').replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');

const KSEG = /[\u4E00-\u9FFF\u3400-\u4DBF々〆ヶ]+/g;
const rareOf = ch => /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(ch) && RARE(ch);
/* 한 줄에 '희귀 한자가 들어간 단어(한자 덩어리)'가 몇 개인지 센다.
   琵琶湖처럼 한 단어 안에 희귀 한자가 두 글자인 경우는 1개로 본다. */
const rareWords = p => (p.match(KSEG) || []).filter(seg => [...seg].some(rareOf)).length;
const rows = D.map(d => {
  let tg = 0, rare = 0, maxRareLine = 0, maxTgLine = 0, chars = 0;
  (d.lines || []).forEach(l => {
    const t = (l.targets || []).length; tg += t;
    if (t > maxTgLine) maxTgLine = t;
    const p = plain(l.s); chars += p.length;
    const r = [...p].filter(rareOf).length;
    rare += r;
    const rw = rareWords(p);
    if (rw > maxRareLine) maxRareLine = rw;
  });
  return { id: d.id, unit: d.unit, lv: d.lv, lines: (d.lines || []).length, tg, rare, maxRareLine, maxTgLine, chars,
    per100: chars ? +(tg / chars * 100).toFixed(1) : 0,
    flag: tg > CAP || maxTgLine > 1 || maxRareLine >= 2 };
});
const flagged = rows.filter(r => r.flag).sort((a, b) => (b.tg + b.rare) - (a.tg + a.rare));
const out = ['=== 대화 밀도 ===', '대화 ' + rows.length + ' · 상한 목표 ' + CAP + '개/대화', '밀도 초과 ' + flagged.length + '편', '',
  'id      unit  lv  줄  목표  희귀  최대희귀/줄  목표/100자'];
flagged.forEach(r => out.push(
  [r.id, r.unit, 'N' + r.lv, r.lines, r.tg, r.rare, r.maxRareLine, r.per100].map((x, i) => String(x).padEnd(i === 0 ? 8 : i === 1 ? 6 : 4)).join(' ')));
out.push('', '=== 정상으로 볼 수 있는 대화 ===');
rows.filter(r => !r.flag).slice(0, 20).forEach(r => out.push('  ' + r.id + ' 목표 ' + r.tg + ' 희귀 ' + r.rare));
fs.writeFileSync(path.join(OUT, 'density.txt'), out.join('\n'), 'utf8');
console.log('density: ' + flagged.length + ' / ' + rows.length + ' flagged (cap ' + CAP + '), worst ' + (flagged[0] ? flagged[0].id + ' targets ' + flagged[0].tg + ' rare ' + flagged[0].rare : '-'));
