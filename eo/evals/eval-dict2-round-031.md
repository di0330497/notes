# eval-dict2-round-031

- Date: 2026-04-06
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Note: console/PowerShell mojibake was not used as evidence. Evidence below is from Node (vm) load/scan, char-code inspection, and `node tools/cur-validate.cjs`.

## R1. D1 정합성
- PASS
- `rg -n "읽을거리|reportage|renderReport"` over all scoped data files + `data/curriculum` + `index.html` + `js/app.js` + `js/ui.js` => exit code 1, no matches.

## R2. D2 스키마/필수 필드
- PASS
- Node vm load (UTF-8): grammar 552, patterns 698, expressions 604, colloquial+colloquial-2 (SPOKEN) 75, pitch 23, conjugation 25, conjugation-ex 25 keys / 516 non-null cells (402 object, 114 array), POS_NOUN 12, POS_VERB 9, POS_FUKUSHI(POS_ADV) 20, POS_JOSA 26, POS_OTHER 17, POS_WASEI 5, POS_WORDS 724 (+pos-keiyou-2 extends in dependency order; combined load pos-words+pos-keiyou-2 = 919), curriculum 1405 items / 236 files.
- Required key fields present: grammar(t,lv,ex,s,ko), patterns(pat,lv,mean,ex), expr(expr,mean,ex), spoken(t/sec + ex or forms/rows/items), pitch(t/sec + rule/forms/rows/ex), conj(id,t,rows), POS entries have identifying field (w/t/head/k/pat).
- Empty ex s/ko: 0. Empty ex arrays (where required): 0. Empty desc: 0. Duplicate keys (grammar t / patterns pat / expr expr / conj id / curriculum id): 0.
- Broken furigana token / empty `[]` token / unbalanced `[]` in scanned s/desc/rule fields: 0 (except R3 bracket cases below).
- Observation (not FAIL): `pos-keiyou-2.js` throws `POS_WORDS is not defined` when loaded alone, but loads cleanly after `pos-words.js` (intended dependency order); combined POS_WORDS count 919. No isolated-file syntax/parse error.

## R3. D2 깨진 문자
- FAIL (broken brackets; 명백한 근거)
- Broken/mismatched brackets (U+FF08 fullwidth `（` paired with U+0029 halfwidth `)` ) in 5 curriculum entries, 19 locations:
  - `cur-091` (curriculum idx 190): `lines[1].item`, `lines[1].targets[0].key`, `targets[0].key`, `points[0].d`, `tags[0][1]` — key/text `"～（...）に～ない"` contains brackets `U+FF08 U+29`.
  - `cur-099` (idx 206): `lines[6].item`, `lines[6].targets[0].key`, `targets[4].key`, `points[1].d`, `tags[4][1]` — same pattern.
  - `cur-748` (idx 546): `lines[8].item`, `lines[8].targets[0].key`, `targets[4].key`, `tags[4][1]` — brackets `U+FF08 U+29 U+FF08 U+FF09` (first pair mismatched, second matched).
  - `cur-828` (idx 555): `points[0].d` = `"豊穣（ほうじょう)...` (brackets `U+FF08 U+29`), `points[1].d` = `"段取り（だんどり)...` (`U+FF08 U+29`).
  - `cur-829` (idx 556): `points[0].d` (`U+FF08 U+29`).
  - `cur-830` (idx 558): `points[0].d`, `points[1].d` (`U+FF08 U+29`).
- U+FFFD / C0 control chars / broken bytes / Node load failure: none detected in scoped data files (all loaded by Node vm). cur-validate: ERRORS 0.
- Not counted as FAIL (non-obvious/intentional context): 204 CJK kanji chars found in curriculum `ko` fields (kanji 204, kana 0). Samples show explanatory kanji references in reading lessons, e.g. `cur-1039 line 9` ko `"응, 봉투라면 '一万円'이라고 써."`, `cur-551 line 9` ko `"아, 이 책에도 '거북 구(亀)'를 '큐'라고 읽는다고 실려 있네요."`, `cur-1046 line 4` ko `"仲人에 나코도라는 읽기도 있었어."`. Flagged for awareness, not marked 명백한 residue FAIL.

## R4. D3 활용/교재 연결
- PASS
- conjugation.js: 25 tables, 232 rows total. IDs: v-grp(4), v-g1(13), v-g2(13), v-g3(13), v-onbin(6), v-jita(20), v-hojo(11), a-i(10), a-na(10), a-futsu(4), c-form(8), c-cond(4), c-juju(3), x-aux(11), k-tbl(13), k-baito(8), w-kosoado(8), w-counter(11), w-date(7), w-q(10), w-adv(15), w-cal-full(7), w-time-full(5), w-cnt-full(12), w-jukujikun(6).
- conjugation-ex.js: matching 25 keys present; 516 non-null example cells (402 single-object `{s,ko}`, 114 array cells), 0 structural/empty/ko-residue issues.
- Row evidence check (conj-ex cell present and/or representative form/id/title found in curriculum targets/points/tags/lines): 232/232 rows have evidence, 0 weak rows with no evidence.
- No table-level gaps; per "약한 행만 FAIL" rule no FAIL.

## R5. 빌드/회귀 안전성
- PASS
- `node tools/cur-validate.cjs` (run in `C:\Users\user\Downloads\japanese-pages`): `FILES 236 / UNITS 236 / LESSONS 1405 / LINES 19683`, `target refs 5302 / unique keys 2948`, `ERRORS 0`, `WARNS 0`, `PASS`.
- `j/2b10e90aebe237af55/index.html` script refs: 489 total, 0 missing after stripping `?v=` query strings (resolved under `j/2b10e90aebe237af55/`).

## Summary
- R1 PASS / R2 PASS / R3 FAIL / R4 PASS / R5 PASS
- 명백한 FAIL: R3 broken brackets (19 locations, 5 curriculum entries: cur-091, cur-099, cur-748, cur-828, cur-829, cur-830; fullwidth `（` paired with halfwidth `)`).

VERDICT: FAIL(items: R3 broken brackets in cur-091,cur-099,cur-748,cur-828,cur-829,cur-830 (19 mismatched U+FF08/U+0029 locations))
