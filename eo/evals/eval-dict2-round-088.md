# eval-dict2 round 088 (rubric-dict-v2)

- Date: 2026-12-30
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: ripgrep for R1; Node loader+schema/field/dup/residue/broken-char scan for R2/R3; conjugation table/row count + conjugation-ex key/row coverage for R4; `node tools/cur-validate.cjs` + index.html src/href existence check for R5.
- Note: Previous eval results not consulted (instruction).

## R1. D1 잔재 — PASS
- Command: `Select-String -Path <scope files> -Pattern '읽을거리|reportage|renderReport'`
- Result: **0 matches** in all scoped files (data files + curriculum/*.js + index.html + js/app.js + js/ui.js).
- Evidence: no output / exit 0.

## R2. D2 스키마/필수 필드/중복 (9개 파일군) — PASS
Loaded each data file via Node (in-memory eval of the global-decl style used by the browser) and checked required fields / empty ex / broken furigana / duplicate keys.

| File | Count | Required fields check | ex s/ko empty | dup key | broken furigana/empty ruby | load |
|---|---:|---|---:|---|---:|---|
| grammar.js | 552 | t,lv,ex present (ok) | 0 | t dup 0 | 0 | ok |
| patterns.js | 698 | pat,lv,mean,ex present (ok) | 0 | pat dup 0 | 0 | ok |
| expressions.js | 604 | expr,mean,ex present (ok) | 0 | expr dup 0 | 0 | ok |
| colloquial.js+colloquial-2.js | 75 | t,lv and (ex or forms) present (ok) | 0 | (n/a key) | 0 | ok (2nd pushes into SPOKEN) |
| pitch.js | 23 | t,lv present; rule/forms/ex present (ok) | 0 | (n/a) | **9 items (see R3)** | ok |
| conjugation.js | 25 | id,t,rows present (ok) | 0 | id dup 0 | 0 | ok |
| conjugation-ex.js | 25 keys / 455 ex objects | table/object shape ok | 0 | (n/a) | 0 | ok |
| pos-fukushi.js (POS_ADV) | 20 | id/t/head/w identifying field present (ok) | 0 | (n/a) | 0 | ok |
| pos-josa.js (POS_JOSA) | 26 | ok | 0 | (n/a) | 0 | ok |
| pos-keiyou-2.js (POS_WORDS push) | 195 | ok | 0 | (n/a) | **1 item (see R3)** | ok |
| pos-noun.js (POS_NOUN) | 12 | ok | 0 | (n/a) | 0 | ok |
| pos-other.js (POS_OTHER) | 17 | ok | 0 | (n/a) | 0 | ok |
| pos-verb.js (POS_VERB) | 9 | ok | 0 | (n/a) | 0 | ok |
| pos-wasei.js (POS_WASEI) | 5 | ok | 0 | (n/a) | **5 items (see R3)** | ok |
| pos-words.js (POS_WORDS) | 724 | ok | 0 | (n/a) | 0 | ok |
| curriculum/*.js | 236 files / 1405 units | id,title,lines present; line s/ko present | 0 | (not checked as global dup) | 0 | ok (00-manifest = CURRICULUM_META) |

R2 schema/required/empty/dup verdict: **PASS** (no missing required fields, no empty ex s/ko, no duplicate t/pat/expr/id found by scan).

## R3. D2 깨진 문자/잔존 일본어/빈 설명 — FAIL (obvious)

Obvious broken/garbled text (`?`/`??` replacement corruption, unreadable Japanese/Korean) found in example/content strings:

1. `data/pitch.js` idx 6, `t="복합어의 액센트 원리"` — `ex[0].s/ko` garbled (e.g. `s` contains `"[???|?????]?[?|??]?[?|??]??..."`, `ko` `"???? ?+?? ?? ??..."`).
2. `data/pitch.js` idx 7, `t="동사·형용사 활용과 액센트"` — `ex[0].s/ko` garbled.
3. `data/pitch.js` idx 9, `t="의문문 — 끝 상승"` — `ex[0].s/ko` garbled.
4. `data/pitch.js` idx 11, `t="열거·나열"` — `ex[0].s/ko` garbled.
5. `data/pitch.js` idx 14, `t="말끝 흐리기·완곡"` — `ex[0].s/ko` garbled.
6. `data/pitch.js` idx 15, `t="놀람·의심·분노·애교"` — `ex[0].s/ko` garbled.
7. `data/pitch.js` idx 19, `t="자기 점검 체크리스트"` — `ex[0].s/ko` garbled.
8. `data/pitch.js` idx 20, `t="외래어의 액센트"` — `ex[0].s/ko` garbled.
9. `data/pitch.js` idx 22, `t="정보 구조와 액센트"` — `ex[0].s/ko` garbled.
   - pitch total affected: 9/23 items.
10. `data/pos-keiyou-2.js` idx 40, `w="?????"`, `r="??????"`, `m="???? ???? ??"` — word/reading/meaning/example/note all garbled (`ex[0].s="{[?|????]??}?"`, `ko` garbled). 1/195 items.
11. `data/pos-wasei.js` idx 0, `t="몸과 마음 — 具合 · 都合 · 遠慮 · 迷惑"` — `ex[0].s/ko` garbled (`"[?|???]?[??|???]???????"` / `"? ??? ????"`).
12. `data/pos-wasei.js` idx 1, `t="사물과 자리 — 台所 · 蛇口 · 引き出し"` — `ex[0].s/ko` garbled.
13. `data/pos-wasei.js` idx 2, `t="숙자훈 — 글자와 읽기가 따로 노는 말"` — `ex[0].s/ko` garbled.
14. `data/pos-wasei.js` idx 3, `t="아테지 — 뜻을 버리고 소리만 빌린 말"` — `ex[0].s/ko` garbled.
15. `data/pos-wasei.js` idx 4, `t="동형이의 — 한자는 같은데 뜻이 다르다"` — `ex[0].s/ko` garbled.
   - pos-wasei total affected: 5/5 items (all examples corrupted).

Not flagged (conservative): no U+FFFD replacement chars detected by scan; no obvious kana-residue in Korean `ko` fields detected by conservative heuristic; no empty desc/rule/mean/note strings detected as obvious breakage outside the garbled items above.

## R4. D3 활용/노출 연결 — PASS (no obvious weak row)
- conjugation.js: **25 tables / 232 rows** (matches rubric).
  - Table row counts: v-grp 4, v-g1 13, v-g2 13, v-g3 13, v-onbin 6, v-jita 20, v-hojo 11, a-i 10, a-na 10, a-futsu 4, c-form 8, c-cond 4, c-juju 3, x-aux 11, k-tbl 13, k-baito 8, w-kosoado 8, w-counter 11, w-date 7, w-q 10, w-adv 15, w-cal-full 7, w-time-full 5, w-cnt-full 12, w-jukujikun 6 = 232.
- conjugation-ex.js: **all 25 table ids present** (no missing table key). `tables with no conj-ex entry: []`.
- Row-level conj-ex example coverage (rows with any non-null example cell): v-grp 4/4, v-g1 0/13, v-g2 0/13, v-g3 0/13, v-onbin 5/6, v-jita 0/20, v-hojo 2/11, a-i 0/10, a-na 1/10, a-futsu 0/4, c-form 8/8, c-cond 0/4, c-juju 1/3, x-aux 10/11, k-tbl 6/13, k-baito 1/8, w-kosoado 0/8, w-counter 2/11, w-date 7/7, w-q 8/10, w-adv 3/15, w-cal-full 7/7, w-time-full 5/5, w-cnt-full 12/12, w-jukujikun 6/6.
- Judgment: table-level explicit presence in conjugation-ex is satisfied for all 25. Rows without conj-ex cells are largely core paradigm/reference rows (v-g1/g2/g3/a-i/a-na/a-futsu/c-cond/w-kosoado etc.) whose representative grammar is curriculum-level/basic; per rubric "약한 행만 FAIL, 표 자체가 curriculum에 못 들어간 것은 제외" and "명백한 FAIL만", no obvious missing representative form/grammar FAIL asserted.

## R5. 커리큘럼/참조 무결성 — PASS
- `node tools/cur-validate.cjs` (cwd `japanese-pages`): **PASS**
  - `파일 236 / 단원 236 / 라인 1405 / 줄 19683`
  - `target 참조 5302 / 고유 키 2948`
  - `ERRORS 0`
  - `WARNS 0`
- `index.html` script/css reference check: **490 scripts + 2 css refs, MISSING 0** (all `src`/local `href` resolve after stripping `?v=` query).

## Summary
- R1: PASS
- R2: PASS
- R3: **FAIL** (15 obvious broken/garbled example-content items: pitch.js 9, pos-wasei.js 5, pos-keiyou-2.js 1)
- R4: PASS (no obvious weak-row FAIL; 25 tables/232 rows present, all 25 conj-ex keys present)
- R5: PASS

VERDICT: FAIL(items: R3 broken/garbled text in pitch.js idx 6,7,9,11,14,15,19,20,22; pos-keiyou-2.js idx 40; pos-wasei.js idx 0-4)