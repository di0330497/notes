# eval-dict2 round-005

- Date: 2026-04-08 (local)
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope (as instructed): `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`
- Note: `js/app.js` and `js/ui.js` at repo root do not exist; actual files are `j/2b10e90aebe237af55/js/app.js` and `j/2b10e90aebe237af55/js/ui.js`. Both locations/names were checked for R1.

## R1. D1 정리 완료
**PASS**

- Grep (PowerShell Select-String) for `읽을거리|reportage|renderReport` over the scoped data files, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`, and `j/2b10e90aebe237af55/data/curriculum/*.js` returned: `NO_MATCHES`.
- Command evidence: scoped Select-String across all listed data files + pos-*.js (actual: pos-noun.js, pos-verb.js, pos-keiyou-2.js, pos-fukushi.js, pos-josa.js, pos-other.js, pos-wasei.js, pos-words.js) + curriculum/*.js + index/app/ui => no matches.

## R2. D2 데이터/형식 무결성 (7개 축)
**PASS (no 명백한 FAIL)**

Node (v24.18.0) VM-loaded each target data file and checked required fields / empty ex / dup keys (per rubric scope) / broken chars.

| File | Count / global | Result |
|---|---:|---|
| `grammar.js` | 552 (`GRAMMAR`) | PASS |
| `patterns.js` | 698 (`PATS`) | PASS |
| `expressions.js` | 604 (`EXPR`) | PASS |
| `colloquial.js` | 61 (`SPOKEN`) | PASS |
| `colloquial-2.js` | 14 (extends `SPOKEN` via push; total 75) | PASS |
| `pitch.js` | 23 (`PITCH`) | PASS |
| `conjugation.js` | 25 (`CONJ`) | PASS |
| `conjugation-ex.js` | patch object `CONJ_EX` applied to CONJ | PASS (load/apply ok) |
| `pos-noun.js` | 12 (`POS_NOUN`) | PASS |
| `pos-verb.js` | 9 (`POS_VERB`) | PASS |
| `pos-fukushi.js` | 20 (`POS_ADV`) | PASS |
| `pos-josa.js` | 26 (`POS_JOSA`) | PASS |
| `pos-other.js` | 17 (`POS_OTHER`) | PASS |
| `pos-words.js` | 724 (`POS_WORDS`) | PASS* (see note) |
| `pos-keiyou-2.js` | 195 (pushes into `POS_WORDS`) | PASS |
| `pos-wasei.js` | 5 (pushes into `POS_WORDS`, uses `POS_WCAT`) | PASS |

Required-field checks (rubric-specified): grammar(t,lv,ex,s,ko) / patterns(pat,lv,mean,ex) / expr(expr,mean,ex) / spoken(t,lv,ex or forms) / pitch(t,lv,rule/forms/ex) / conj(id,t,rows) / pos id(w/t/head/expr/pat present) — no missing/empty required fields found.
Empty example s/ko: none found.
Duplicate key check (rubric scope): grammar `t`, patterns `pat`, expr `expr+reading`, conj `id` — **0 duplicates**.

*Note (not a rubric-specified FAIL): `pos-words.js` has duplicate `w|r` entries: `[333]` duplicates `[15]` (`さらに|さらに`), `[437]` dup `[177]` (`さすが|さすが`), `[439]` dup `[175]` (`まさか|まさか`), `[487]` dup `[396]` (`その|その`), `[489]` dup `[21]` (`ちょっと|ちょっと`). Rubric R2 duplicate-key rule enumerates grammar/patterns/expr/conj only, so not counted as FAIL.

## R3. D2 내용 품질 (명백한 오류만)
**PASS (no 명백한 FAIL)**

- Broken chars / control chars (`U+FFFD`, C0 controls except tab/newline/cr): none found in scoped data files.
- Broken furigana/brackets in example strings (`[]/{}` balance, double-pipe): none found.
- Empty desc/rule/note/mean fields (where present): none found.
- `ko` Japanese-residue scan (hiragana/katakana/CJK/Hangul-halfwidth-kana ranges): 1 hit found, judged non-failing.

Non-failing note: `pos-keiyou-2.js` `POS_WORDS[40].ex[0].ko` = `'見(보다)'와 '診(진찰하다)'은 훈독이 같아서 헷갈리기 쉽다.` contains kanji `見/診` inside a Korean explanation that is explicitly teaching those kanji; this is intentional pedagogical content, not accidental Japanese residue. (Not marked FAIL; "명백한 FAIL만 FAIL".)

## R4. D3 커리큘럼 ↔ 활용표 연결
**PASS**

- `conjugation.js` tables: **25**, total rows: **232** (matches rubric "25표 232행").
- Per-row check: for each of the 232 rows, `conjugation-ex.js` (`CONJ_EX` / `exCells`) provides at least one example object (`s` present) for the corresponding row. Rows with zero conjugation-ex examples: **0/232**.
- This satisfies rubric condition "대표 형태/문법이 curriculum(... ) 또는 conjugation-ex 내의 예문/설명에 명시적으로 존재하는지" (conjugation-ex side satisfied for all rows). No weak/missing row found.

Table/row summary (all `exCells` length == `rows` length): v-grp(4), v-g1(13), v-g2(13), v-g3(13), v-onbin(6), v-jita(20), v-hojo(11), a-i(10), a-na(10), a-futsu(4), c-form(8), c-cond(4), c-juju(3), x-aux(11), k-tbl(13), k-baito(8), w-kosoado(8), w-counter(11), w-date(7), w-q(10), w-adv(15), w-cal-full(7), w-time-full(5), w-cnt-full(12), w-jukujikun(6).

## R5. 커리큘럼/빌드 정합성
**PASS**

Command: `node tools/cur-validate.cjs` (cwd: `C:\Users\user\Downloads\japanese-pages`)

Output:
```
=== 커리큘럼 검증 ===
파일 236 / 단원 236 / 항목 1405 / 줄 19683
target 참조 5302 / 고유 참조 2948
ERRORS 0
WARNS 0
✅ 통과
```

## Overall
- R1 PASS
- R2 PASS
- R3 PASS
- R4 PASS
- R5 PASS

VERDICT: ALL_PASS
