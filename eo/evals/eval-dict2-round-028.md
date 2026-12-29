# eval-dict2-round-028

- Date: 2026-03-29
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope checked:
  - `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`
  - `j/2b10e90aebe237af55/data/pos-fukushi.js` (exports `POS_ADV`), `pos-josa.js`, `pos-keiyou-2.js` (pushes into `POS_WORDS`), `pos-noun.js`, `pos-other.js`, `pos-verb.js`, `pos-wasei.js`, `pos-words.js`
  - `j/2b10e90aebe237af55/data/curriculum/*.js` (236 files)
  - `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: rubric read; grep for R1; Node load/validation for R2/R3/R4 (read-only temp scripts under system temp); `node tools/cur-validate.cjs`; index.html script-ref existence check (query string stripped).

## R1. D1 잔재 제거
- Result: **PASS**
- Evidence: `rg -n "reportage|renderReport|읽을거리"` over all scoped data files + `data/curriculum` + `index.html` + `js/app.js` + `js/ui.js` returned no matches (exit code 1).

## R2. D2 데이터/형식 무결성 (7개 축)
- Result: **FAIL** (명백)
- Load/counts (Node vm load):
  - `grammar.js` `GRAMMAR` 552
  - `patterns.js` `PATS` 698
  - `expressions.js` `EXPR` 604
  - `colloquial.js` `SPOKEN` 61 (+ `colloquial-2.js` merged into `SPOKEN`, total 75)
  - `pitch.js` `PITCH` 23
  - `conjugation.js` `CONJ` 25 tables / 232 rows
  - `conjugation-ex.js` `CONJ_EX` 25 keys / 232 rows / 455 examples
  - `pos-verb.js` `POS_VERB` 9, `pos-noun.js` `POS_NOUN` 12, `pos-josa.js` `POS_JOSA` 26, `pos-words.js` `POS_WORDS` 724 (+195 pushed by `pos-keiyou-2.js` = 919), `pos-other.js` `POS_OTHER` 17, `pos-wasei.js` `POS_WASEI` 5, `pos-fukushi.js` `POS_ADV` 20
- Required-field/duplicate/empty-ex checks: no missing required keys or duplicate keys found in grammar(t), patterns(pat), expressions(expr), conjugation(id), pitch/colloquial required shape, or POS_ADV/POS_WORDS/POS_VERB/POS_NOUN/POS_JOSA/POS_OTHER entries except the items below.
- Obvious FAILs:
  1. `j/2b10e90aebe237af55/data/pos-keiyou-2.js` pushed entry => `POS_WORDS[764]` (0-based in loaded POS_WORDS; 40th pushed item after base 724): `{"w":"?????","r":"??????","m":"???? ???? ??","lv":"2","ex":[{"s":"?[?|?]????[?|?]???[??|???]??[?|??]??{[?|????]??}?","ko":"'??'? '????'? ??? ??? ???? ??."}],"n":"? ??? ??? ??? ?"}`. `w/r/m/n/ex.s/ex.ko` are question-mark-only garbled/placeholder strings (isEmptyish=true). Fails readable key/content and example s/ko requirement.
  2. `j/2b10e90aebe237af55/data/pos-wasei.js` entries `[0]..[4]` all have question-mark-only garbled example `s/ko` (and no `w`; they use `t/head` structure):
     - `[0] t="몸과 마음 ???�合 · ?�合 · ?�慮 · 迷惑" ex0.s="[?|???]?[??|???]???????" ex0.ko="? ??? ????"`
     - `[1] t="?�물�??�리 ???��? · ?�口 · 引き?�し" ex0.s="[??|?????]?[??|???]?[??|????]????" ex0.ko="?? ??? ?????."`
     - `[2] t="?�자????글?��? ?�기가 ?�로 ?�는 �?" ex0.s="[??|??]?[??|???]????????" ex0.ko="?? ?? ??? ??????."`
     - `[3] t="?�테지 ???�을 버리�??�리�?빌린 �?" ex0.s="[??|??]?[???|????]?[??|?????]?????" ex0.ko="??? ???? ?????."`
     - `[4] t="?�형?�의 ???�자??같�????�이 ?�르??" ex0.s="[??|???]?[?|?]??[??|???]??????" ex0.ko="??? ?? ??? ???."`
     Source also shows garbled row text (e.g. first rows contain broken furigana tokens like `"[?�合|?�あ??"`).

## R3. D2 내용 품질 (명백한 결함)
- Result: **FAIL** (명백)
- Evidence (same items as R2): question-mark/garbled placeholder content in example `s/ko` (unreadable/broken), and garbled row/furigana text in `pos-wasei.js`. No other obvious broken-char (U+FFFD/control char) or untranslated-Japanese-in-ko cases were flagged by the automated scan across scoped data files.
- Note: console display is mojibake for some Korean/Japanese text in PowerShell; checks were based on actual loaded string values/JSON, not console rendering.

## R4. D3 활용표 ↔ 예문 연결
- Result: **PASS**
- Evidence:
  - `conjugation.js` (`CONJ`): 25 tables, 232 rows total.
  - `conjugation-ex.js` (`CONJ_EX`): 25 keys, 232 rows total, 455 example cells.
  - Structural coverage check: every CONJ table id exists in CONJ_EX and every row count matches 1:1 (`all tables present: true`, `all rowcounts match: true`).
  - Spot checks: `CONJ_EX['v-g1'][8]` exists with examples; `CONJ_EX['v-jita'][1]` exists with examples. This satisfies "curriculum(...) 또는 conjugation-ex 내에 명시적으로 존재" via conjugation-ex row coverage.

## R5. 커리큘럼/런타임 무결성
- Result: **PASS**
- Evidence:
  - `node tools/cur-validate.cjs` => `파일 236 / 유닛 236 / 항목 1405 / 답 19683 / target 참조 5302 / 고유 ?????? 2948 / ERRORS 0 / WARNS 0 / PASS`
  - `index.html` script tags: 489 total; 0 missing after stripping `?v=...` query strings (all local script refs resolve under `j/2b10e90aebe237af55/`).

## Notes / Limits
- Did not modify any files.
- `pos-fukushi.js` export name is `POS_ADV` (not `POS_FUKUSHI`); validated its 20 entries.
- `pos-keiyou-2.js` has no standalone named export; it appends 195 entries into `POS_WORDS` (validated appended range).
- Automated R4 token-presence heuristic produced noisy candidates, but structural CONJ/CONJ_EX 1:1 row coverage was confirmed; per rubric "명백한 FAIL만", no R4 FAIL issued.

VERDICT: FAIL(items: R2.pos-words[764]/pos-keiyou-2-pushed-garbled-entry, R2.pos-wasei[0-4]-garbled-examples, R3.pos-words[764]-broken-placeholder-content, R3.pos-wasei[0-4]-broken-placeholder-content)
