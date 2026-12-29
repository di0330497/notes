# eval-dict2 round-046

- Date: 2026-12-30
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope (rubric): `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`

## R1. D1 잔재
- Command: `Select-String -Path <scope files> -Pattern '읽을거리|reportage|renderReport'`
- Result: no matches (0 hits).
- **PASS**

## R2. D2 구조/필드 완결 (7개 대상)
Data loaded via Node (`new Function` over actual JS files; colloquial-2.js appended to SPOKEN; pos-keiyou-2.js appended to POS_WORDS).

| 대상 | 파일/변수 | 항목 수 | 필수 필드/빈 ex/s/ko/키중복 검사 |
|---|---|---:|---|
| grammar | `grammar.js` / `GRAMMAR` | 552 | t,lv,ex 존재; ex>=1; ex.s/ko 비어있음 0; t 중복 0 |
| patterns | `patterns.js` / `PATS` | 698 | pat,lv,mean,ex 존재; ex>=1; ex.s/ko 비어있음 0; pat 중복 0 |
| expr | `expressions.js` / `EXPR` | 604 | expr,mean,ex 존재; ex>=1; ex.s/ko 비어있음 0; expr 중복 0 |
| spoken | `colloquial.js`+`colloquial-2.js` / `SPOKEN` | 75 | t,lv 존재; ex 또는 forms 존재(모두 충족); ex 항목 s/ko 비어있음 0 |
| pitch | `pitch.js` / `PITCH` | 23 | t,lv 존재; rule/forms/ex 조합 존재; ex 항목 s/ko 비어있음 0 |
| conj | `conjugation.js` / `CONJ` | 25 | id,t,rows 존재; rows>=1; id 중복 0 |
| pos(table) | `pos-fukushi/josa/noun/other/verb/wasei.js` | 20+26+12+17+9+5=89 | t/id 및 rows/ex/head 존재; ex s/ko 비어있음 0 |
| pos(words) | `pos-words.js`+`pos-keiyou-2.js` / `POS_WORDS` | 919 | ex 있는 항목의 s/ko 비어있음 0; 빈 ex 배열 0 |

- **PASS** (필수필드 누락/빈 ex/s/ko/키중복의 명백한 FAIL 없음)

## R3. D2 내용 오류 (명백한 오류만)
Checks: broken char(U+FFFD)/lone surrogate, furigana bracket balance(`[]`,`{}`), empty reading `[...|]`, empty desc/rule/mean/note strings, ko Japanese residue (hiragana/katakana/CJK in `ko` fields), `???` placeholder.

Findings (obvious):
1. **FAIL (ko 일본어 잔존)** — `j/2b10e90aebe237af55/data/conjugation.js` line 6 block, `CONJ[0]` id=`v-grp` (`동사 3그룹 판별`), `ex[0].ko`.
   - Actual ko: `"帰る는 2그룹처럼 보이지만 帰ります다. 帰れます가 아니고."`
   - ko 필드에 일본어 한자/히라가나(`帰る`, `帰ります`, `帰れます`)가 남아 있음 (R3: "ko에 일본어 히라가나/가타카나/한자가 남은 줄 0").
2. **FAIL (깨진 `???` 플레이스홀더)** — `j/2b10e90aebe237af55/data/conjugation.js` line 2514 block, `CONJ[24]` id=`w-jukujikun` (`한자어 특수읽기 · 아테지(当て字) 숙수 60선 총람`), `forms[1]`, `forms[2]`.
   - `forms[1] = "{[??|???]}"` (문자 코드: 3f 3f | 3f 3f 3f)
   - `forms[2] = "{[??|??]}"`
   - 한자/읽기 자리가 `?` 플레이스홀더로 깨져 있음 (R3: "깨진 문자/대체문자/??? 흔적 0").

Non-issues (confirmed): U+FFFD 0, lone surrogate 0, furigana bracket imbalance 0, empty desc/rule/mean/note string 0, other ko-Japanese residue 0 (full ko-field scan across grammar/conj/conjEx/patterns/spoken/pitch/expr/pos*).

- **FAIL** (items 1-2)

## R4. D3 활용표 × 문형 대응
- conjugation.js: 25 tables, 232 rows total (per-table row counts: v-grp 4, v-g1 13, v-g2 13, v-g3 13, v-onbin 6, v-jita 20, v-hojo 11, a-i 10, a-na 10, a-futsu 4, c-form 8, c-cond 4, c-juju 3, x-aux 11, k-tbl 13, k-baito 8, w-kosoado 8, w-counter 11, w-date 7, w-q 10, w-adv 15, w-cal-full 7, w-time-full 5, w-cnt-full 12, w-jukujikun 6 = 232).
- conjugation-ex.js: 25 keys present, each array length matches table row count exactly (232/232 row slots covered).
- Row-level example presence: 174/232 rows have >=1 non-null example cell in conjugation-ex; 58/232 rows have no non-null example cell (structural/header rows mostly: v-grp 0-3, a-na 2, c-form 0-7, x-aux 2/4/6, k-tbl 1, w-date 0-2, w-time-full 1, w-cnt-full 0/3/6/9/10/11, w-jukujikun 0-5). These rows still exist as explicit table rows in `conjugation.js` (대표 형태/문법 텍스트가 표 rows에 명시) and as matching slots in `conjugation-ex.js`.
- Curriculum cross-check (spot): curriculum files contain conjugation/grammar target references broadly (cur-validate target refs 5302, unique 2948); no obvious missing conjugation representative form identified as a 명백한 FAIL.
- **PASS** (25/25 표 대응, 232/232 행 슬롯 대응; 약한 행은 표 자체에 명시되어 명백한 FAIL로 판정하지 않음)

## R5. 커리큘럼/빌드 무결성
- `node tools/cur-validate.cjs` (from `C:\Users\user\Downloads\japanese-pages`): `FILES 236 / ENTRIES 236 / DAYS 1405 / TARGETS 19683 / target refs 5302 / unique 2948 / ERRORS 0 / WARNS 0 / PASS`.
- `index.html` script refs: required data/js refs present including `data/grammar.js`, `data/conjugation.js`, `data/conjugation-ex.js`, `data/patterns.js`, `data/colloquial.js`, `data/colloquial-2.js`, `data/pitch.js`, `data/expressions.js`, all `data/pos-*.js` (josa/fukushi/other/verb/noun/words/keiyou-2/wasei), curriculum manifest+cur/sub/ret files, `js/app.js`, `js/ui.js`.
- **PASS**

## Summary
- R1 PASS / R2 PASS / R3 FAIL / R4 PASS / R5 PASS
- Obvious FAILs: 2
  1. `conjugation.js` `CONJ[0]`(v-grp) `ex[0].ko` — ko에 일본어 잔존.
  2. `conjugation.js` `CONJ[24]`(w-jukujikun) `forms[1..2]` — `???` 깨진 플레이스홀더.

VERDICT: FAIL(items: R3-1 conj[0].ex[0].ko Japanese residue, R3-2 conj[24].forms[1-2] broken ??? placeholders)
