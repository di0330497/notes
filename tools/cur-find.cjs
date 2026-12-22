/* cur-find.cjs — 레지스트리 키 검색.
   사용: node tools/cur-find.cjs <출력파일> <검색어> [검색어...]
   예:   node tools/cur-find.cjs build/curriculum/find-u04.txt "～ば" "수동" "조수사"
   결과를 UTF-8 파일로 쓴다(콘솔 인코딩과 무관하게 읽기 위해).
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/curriculum/registry.json'), 'utf8'));
const outFile = process.argv[2];
const terms = process.argv.slice(3);
if (!outFile || !terms.length) { console.error('usage: node tools/cur-find.cjs <out.txt> <term...>'); process.exit(1); }
const out = [];
for (const t of terms) {
  const n = String(t).toLowerCase();
  const hits = reg.items.filter(x => x.key.includes(t) || String(x.norm).includes(n));
  out.push('## ' + t + ' (' + hits.length + ')');
  hits.slice(0, 14).forEach(x => out.push('  [' + x.kind + '] ' + x.key + '   lv=' + (x.level == null ? '-' : x.level) + '   ' + x.uid));
  if (hits.length > 14) out.push('  … +' + (hits.length - 14));
}
fs.writeFileSync(outFile, out.join('\n'), 'utf8');
console.log('written ' + outFile);
