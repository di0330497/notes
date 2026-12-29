# eval-dict2-round-014

- Date: 2026-03-17
- Scope (as requested): `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: rubric read (`eo/rubrics/rubric-dict-v2.md`); scoped grep for R1; Node load/execute + structural scan for R2/R3 (required fields, empty ex s/ko, broken furigana brackets, bad chars/placeholders, duplicates per rubric, empty desc/rule/mean/note, ko-Japanese-remnant scan); conjugation row-vs-conjugation-ex coverage check for R4; `node tools/cur-validate.cjs` for R5.
- Note: Previous eval results not referenced.

## R1. D1 정리 (읽을거리/reportage/renderReport 잔존 참조)
- PASS
- Evidence: Scoped PowerShell `Select-String` over all requested files (`index.html`, `js/app.js`, `js/ui.js`, all listed data files, all `data/curriculum/*.js`, all `data/pos-*.js`) for pattern `읽을거리|reportage|renderReport` returned `NO_MATCHES_IN_SCOPE`.

## R2. D2 스키마/정합성 (7종+)
- FAIL (obvious)
- Loaded/executed counts (all loaded successfully): `grammar.js` 552, `patterns.js` 698, `expressions.js` 604, `colloquial.js` 61, `colloquial-2.js` 14 (SPOKEN.push entries), `pitch.js` 23, `conjugation.js` 25, `conjugation-ex.js` 25 groups / 455 examples, `pos-fukushi.js` 20, `pos-josa.js` 26, `pos-keiyou-2.js` 195 (push-style), `pos-noun.js` 12, `pos-other.js` 17, `pos-verb.js` 9, `pos-wasei.js` 5, `pos-words.js` 724.
- Required-field / duplicate-key checks (per rubric): grammar `t` dup=0, patterns `pat` dup=0, expressions `expr` dup=0, conjugation `id` dup=0. Missing required fields (t/lv/ex etc. as applicable) = 0 on the 7 core sets. Empty example s/ko in core sets and conjugation-ex = 0.
- Obvious FAIL (broken example content / placeholder chars): `j/2b10e90aebe237af55/data/pos-wasei.js` has 5/5 entries with broken `ex[0].s` and `ex[0].ko` containing `???` placeholder/question-mark corruption.
  - `pos-wasei.js:16` key `몸과 마음 — 気合 · 都合 · 配慮 · 迷惑` ex[0]: `s="[?|???]?[??|???]???????"`, `ko="? ??? ????"`
  - `pos-wasei.js:36` key `사물·처리 — 取引 · 窓口 · 引き出し` ex[0]: `s="[??|?????]?[??|???]?[??|????]????"`, `ko="?? ??? ?????."`
  - `pos-wasei.js:56` key `숙자훈 — 글자는 읽기가 따로 노는 말` ex[0]: `s="[??|??]?[??|???]????????"`, `ko="?? ?? ??? ??????."`
  - `pos-wasei.js:80` key `아테지 — 뜻을 버리고 소리만 빌린 말` ex[0]: `s="[??|??]?[???|????]?[??|?????]?????"`, `ko="??? ???? ?????."`
  - `pos-wasei.js:100` key `의형의의 — 한자만 같고 뜻이 다른 말` ex[0]: `s="[??|???]?[?|?]??[??|???]??????"`, `ko="??? ?? ??? ???."`
- Non-FAIL observation (not in rubric duplicate-key list): `pos-words.js` has duplicate headwords by same key (`あらら` idx 15/333, `おす` 177/437, `おや` 175/439, `その` 396/487, `ちょっと` 21/489) across different POS groups; not flagged as FAIL because R2 duplicate rule names grammar t/patterns pat/expr expr/conj id only.

## R3. D2 내용 품질 (명백 오류만)
- FAIL (obvious, same locus as R2)
- `ko` Japanese-remnant scan across grammar/patterns/expressions/colloquial/colloquial-2/pitch/conjugation ex / conjugation-ex: 1 hit only — `conjugation.js` `v-grp` ex[0] ko `"帰るは2그룹처럼 보이지�..."` contains Japanese form references intentionally (pedagogical), not an obvious remnant/leftover; not counted as FAIL.
- Broken char/placeholder scan: the only `???`/broken-placeholder hits are the 5 `pos-wasei.js` example entries listed in R2 (lines 16/36/56/80/100). No U+FFFD/control-char/TODO/FIXME/lorem hits in scanned scoped data.
- Empty `desc/rule/mean/note` scan (obvious empties): none found in core scoped sets.
- Unbalanced furigana brackets: none found.

## R4. D3 활용표 ↔ 커리큘럼/교재 연결
- PASS
- Evidence: `conjugation.js` has 25 tables / 232 rows (exact). `conjugation-ex.js` has 25 matching groups; every `CONJ.id` has an EX group (missing=0). Row-level check: 232/232 rows have at least one example cell in `CONJ_EX` (weak rows with no EX example = 0). This satisfies the "conjugation-ex에 대표 예문이 있으면" coverage condition for all rows.
- `tools/cur-validate.cjs` also PASS (see R5), supporting curriculum/target integrity; no obvious missing representative-form row found.

## R5. 커리큘럼/정적 무결성
- PASS
- Evidence: `node tools/cur-validate.cjs` => `파일 236 / 항목 236 / 토픽 1405 / 예문 19683`, `target 참조 5302 / 고유 참조 2948`, `ERRORS 0`, `WARNS 0`, `PASS`.

## Summary
- R1 PASS / R2 FAIL / R3 FAIL / R4 PASS / R5 PASS
- Obvious failing locus: `j/2b10e90aebe237af55/data/pos-wasei.js` lines 16, 36, 56, 80, 100 (all 5 entries) — broken placeholder/corrupted `ex.s` and `ex.ko` (`???`).

VERDICT: FAIL(items: R2.pos-wasei.js broken ex s/ko placeholders at lines 16,36,56,80,100; R3.pos-wasei.js broken placeholder chars in same examples)