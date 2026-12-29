# eval-dict2 round 024

- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: rubric read; residue grep; Node(vm) load of target data files for R2/R3 structural checks; R4 row/token matching against curriculum JSON+raw and conjugation-ex; `node tools/cur-validate.cjs`.

## R1. D1 residue
- PASS
- Evidence: PowerShell `Select-String` for `읽을거리|reportage|renderReport` over all scoped data files + `index.html` + `js/app.js` + `js/ui.js` returned `HIT_COUNT=0`.

## R2. D2 schema/required-field integrity
- PASS
- Evidence (Node load/counts):
  - `GRAMMAR`: 552 items; required `t,lv,ex` present; all `ex[*].s/ko` non-empty; duplicate `t` keys 0 (552 unique).
  - `PATS`: 698 items; required `pat,lv,mean,ex` present; all `ex` non-empty with `s/ko`; duplicate `pat` 0 (698 unique).
  - `EXPR`: 604 items; required `expr,mean,ex` present; all `ex` non-empty with `s/ko`; duplicate `expr` 0 (604 unique).
  - `SPOKEN`: 75 items; required `t,lv` present; each item has `ex/forms/alt/pairs/rows/cmp/rule`; ex items with missing `s/ko` 0.
  - `PITCH`: 23 items; required `t,lv` present; `rule/forms` present; all `ex` non-empty with `s/ko`.
  - `CONJ`: 25 tables; required `id,t,rows` present; rows non-empty; duplicate `id` 0 (25 unique).
  - POS arrays loaded: `pos-words` 1027, `pos-noun` 12, `pos-verb` 9, `pos-josa` 26, `pos-fukushi` 20, `pos-other` 17, `pos-wasei` 5; key field (`w/t/head/h/id`) present; no empty `ex` arrays; no ex item missing `s/ko`.
- No R2 FAIL issues emitted by automated schema walk.

## R3. D2 quality/encoding
- FAIL
- Automated checks run: U+FFFD/control-char scan, broken furigana placeholder scan (`[X|]`, `[|Y]`, malformed `|` split, `contains �`), `ko` contains Japanese/CJK chars, empty `desc/rule/mean/note/reading`.
- Finding (obvious):
  - `CONJ[0]` (`id=v-grp`, `t=동사 3그룹 구별`) `ex[0].ko` contains Japanese residue mixed into Korean explanation: `"帰る? 2그룹처럼 보이지만 帰ります? 帰れます가 아니고."` (raw string includes `帰る`, `帰ります`, `帰れます`). Violates R3: "ko에 일본어/중국어 잔존 문자열이 섞인 항목 0".
- No U+FFFD/control-char/broken-furigana-placeholder/empty desc-rule-mean-note-reading issues found by the same scan.

## R4. D3 conjugation <-> curriculum/corpus mapping
- PASS
- Evidence: `CONJ` has 25 tables / 232 rows (matches rubric target). For each row, representative cells/tokens were matched against curriculum (all `curriculum/*.js`, loaded+raw text) and `conjugation-ex.js`. Weak/unmatched rows: 0.
- Note: matching was conservative for FAIL purposes (only obvious missing rows would fail); no weak rows detected.

## R5. Validator/reference
- PASS
- `node tools/cur-validate.cjs` result: `파일 236 / 유효 236 / 스킵 1405 / 줄 19683 / target 참조 5302 / 고유 target 2948 / ERRORS 0 / WARNS 0 / 결과 PASS`.
- `index.html` contains script refs for all scoped data files and `js/app.js`, `js/ui.js` (presence check: grammar/conjugation/conjugation-ex/patterns/colloquial/colloquial-2/pitch/expressions/pos-words/pos-noun/pos-verb/pos-josa/pos-fukushi/pos-other/pos-keiyou-2/pos-wasei/js/app.js/js/ui.js = True).

## Summary
- R1 PASS, R2 PASS, R3 FAIL, R4 PASS, R5 PASS.

VERDICT: FAIL(items: R3-CONJ[0].ex[0].ko-Japanese-residue)
