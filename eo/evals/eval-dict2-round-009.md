# eval-dict2 round-009

- Evaluator: subagent (read-only)
- Date: 2026-12-29
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope (per task): `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`
- Method: rubric read + grep for R1 + Node(vm) load/scan for R2/R3 + Node structural check for R4 + `node tools/cur-validate.cjs` for R5. No files modified.

## R1. D1 제거 잔존
- Command: `rg -n "읽을거리|reportage|renderReport" <scoped files + curriculum dir>`
- Result: **no matches** (exit code 1, no output).
- Checked files included: `data/grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js`, `data/curriculum/*.js` (dir scan), `index.html`, `js/app.js`, `js/ui.js`.

**Verdict: PASS**

## R2. D2 스키마/필수필드 (7종)
Node 로드 결과 (정상 파싱):
- `GRAMMAR` 71 items, `PATS` 942, `EXPR` 299, `SPOKEN` 98, `PITCH` 35, `CONJ` 25 tables / 232 rows, `CONJ_EX` 25 keys, `POS_ADV` 339, `POS_JOSA` 107, `POS_NOUN` 278, `POS_OTHER` 99, `POS_VERB` 97, `POS_WORDS` 919 (incl. pos-keiyou-2 push), `POS_WASEI` 103. Curriculum: 236 files / 1405 dialogues / 5302 targets.

Checks (명백한 FAIL만):
- Required fields present: grammar(t,lv,ex,s,ko) OK; patterns(pat,lv,mean,ex) OK; expr(expr,mean,ex) OK; spoken(t,lv,ex or forms) OK; pitch(t,lv,rule/forms/ex) OK; conj(id,t,rows) OK. No missing/empty required fields found.
- Empty examples (`ex` missing/empty, or ex item missing s/ko): **0** in scoped data files.
- Broken furigana/brackets in `s` (unbalanced `[]`): **0** detected by bracket-balance scan.
- Duplicate keys (rubric names): grammar `t` dup **0**, patterns `pat` dup **0**, expr `expr` dup **0**, conj `id` dup **0**.

Note (not a rubric-listed FAIL): pos `w` duplicates observed (polysemy/different-category entries): `pos-words.js` idx 333 `まったく` (first 15, degree/add), idx 437 `まさか` (first 177, mood/excl), idx 439 `まさに` (first 175, mood/excl), idx 487 `その` (first 396, rentai/fill), idx 489 `ちょっと` (first 21, degree/fill), idx 904 `[下手|へた]` (first 708, keiyou/suushi). Rubric R2 duplicate scope states `grammar t, patterns pat, expr expr, conj id` only; treated as non-FAIL.

**Verdict: PASS** (no 명백한 FAIL on rubric-stated R2 criteria)

## R3. D2 깨진 문자/일본어잔존
Scanned for U+FFFD/lone-surrogate/control chars, bracket break, and CJK/kana in `ko`.

- Scoped non-curriculum data files (grammar/conjugation/conjugation-ex/patterns/colloquial/colloquial-2/pitch/expressions/pos-*): no broken U+FFFD/control/surrogate chars, no broken `[]` furigana. CJK-in-ko hits in `conjugation.js` v-grp ex[0] (`"帰る... 帰ります... 帰れます..."`) and `pos-words.js` idx 764 `紛らわしい` ex[0] are pedagogical Japanese-form quotes inside Korean explanation, not translation residue. **Not treated as FAIL.**

- Curriculum (`data/curriculum/*.js`): **FAIL (명백)**. Garbled/mojibake text in `ko` and/or `s` (corrupted characters / broken text). CJK-garbled-ko scan flagged 204 line instances across 38 files: `cur-20,23,26,27,29,30,34,44,47,51,52,55,56,59, sub-125,127,130,156,36,38,40,41,42,43,44,45,46,47,48,49,50,51,52,55,56,57,71,73,80`.
  Evidence (actual loaded values):
  - `curriculum/cur-20.js` `cur-076` line[4]: `s="?い?す??��そ?に?ま?。……あ?こ?っ???�?�で?か�?` `ko="좋네?? 그걸�??�게?? ?��?��, �?코치)?�고 ?�나??"` (garbled; contains stray CJK/garbled chars e.g. U+9BD2)
  - `curriculum/cur-26.js` `cur-100` line[2]: `s`/`ko` both garbled (`ko="?? 보고 ?�다. ??그러�?보니 �????�아? ..."`).
  - `curriculum/sub-125.js` `cur-1036` line[11]: `s`/`ko` garbled (`ko="?? ?�다. ?��? 기사?�서 '�??�는 ?�기�?처음 봤어."`).
  - `curriculum/sub-36.js` `cur-141` line[10]: `s`/`ko` garbled (`ko="丼이?�는 글?? ?�으�??�는 방법??많�?."`) - even where a teaching kanji remains, surrounding ko/s text is corrupted.
  Note: scan counted lines with CJK chars in ko; corruption is likely broader within affected files (other garbled chars not matched by CJK heuristic).

**Verdict: FAIL** (broken/garbled curriculum text)

## R4. D3 활용표 <-> 커리큘럼/교재 연결
- Conjugation: **25 tables / 232 rows** confirmed (`CONJ.length=25`, row sum 232).
- `CONJ_EX` has all 25 table keys with matching row counts (`v-g1..v-g3`,`v-onbin`,`v-jita`,`v-hojo`,`a-i`,`a-na`,`a-futsu`,`c-form`,`c-legal`,`honorific`,`copula`,`kudasai`,`tai`,`tagaru`,`reru-rareru`,`seru-saseru`,`saserareru`,`teoku`,`teiku-tekuru`,`teageru-tekureru-morau`,`temiru`,`t shimau`,`souda-hearsay`,`souda-appearance`,`rashii-mitai`). Spot check (v-g1/v-g2/v-g3/v-onbin rows 0-2) shows representative example objects present in CONJ_EX cells.
- A naive checker flagged 144 rows as "no examples" but that was a checker false positive (it required array cells; actual cells are example objects/null/arrays). Manual spot check disproves.
- Curriculum coverage: `cur-validate.cjs` reports 5302 target refs / 2948 unique refs, ERRORS 0. Full per-row semantic mapping of all 232 rows to curriculum targets was not exhaustively proven here; however no obvious missing-table/key gap was found, and conjugation-ex provides row-level examples for tables.

**Verdict: PASS (no 명백한 weak-row FAIL evidenced)**

## R5. 유효성/참조 무결성
- `node tools/cur-validate.cjs` (run in `C:\Users\user\Downloads\japanese-pages`): PASS
  - `=== 커리큘럼 검증 ===`
  - `파일 236 / 단원 236 / 대화 1405 / 줄 19683`
  - `target 참조 5302 / 고유 참조 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `✅ 통과`
- `index.html` static refs present: `css/styles.css?v=20261222-cur1`, JS modules under `js/` (`js/furigana.js`, `js/store.js`, `js/render/cover.js`, `js/render/read.js`, `js/render/kanji.js`, `js/render/study.js`, `js/render/conj.js`, `js/ui.js`, `js/app.js`) and data scripts under `data/`. No missing-ref evidence observed in static check.

**Verdict: PASS**

## Summary
| Item | Verdict | Evidence |
|---|---|---|
| R1 D1 제거 잔존 | PASS | rg no matches for 읽을거리/reportage/renderReport in scope |
| R2 스키마/필수필드 | PASS | All scoped data arrays load; required fields/ex present; named-key dups 0 (grammar t/patterns pat/expr expr/conj id) |
| R3 깨진 문자/일본어잔존 | **FAIL** | Curriculum garbled/mojibake ko+s text in 38 files (e.g. cur-20.js cur-076 line4, cur-26.js cur-100 line2, sub-125.js cur-1036 line11, sub-36.js cur-141 line10) |
| R4 활용표↔커리큘럼/교재 연결 | PASS (no obvious FAIL) | 25 tables/232 rows; all in CONJ_EX with row-count match; spot checks show row examples; cur-validate 0 errors |
| R5 유효성/참조 무결성 | PASS | `node tools/cur-validate.cjs` => ERRORS 0, WARNS 0 |

VERDICT: FAIL(items: R3 curriculum garbled/mojibake ko+s text in 38 files — e.g. cur-20.js:cur-076 line4, cur-26.js:cur-100 line2, sub-125.js:cur-1036 line11, sub-36.js:cur-141 line10; CJK-garbled ko scan 204 line instances across cur-20,23,26,27,29,30,34,44,47,51,52,55,56,59,sub-125,127,130,156,36,38,40-52,55-57,71,73,80)