# eval-dict2 round-002

- Evaluator: subagent (read-only evaluation)
- Date: 2026-12-29
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope (per rubric): `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial*.js,pitch*.js,expressions.js,pos-*.js}` + `j/2b10e90aebe237af55/data/curriculum/*.js` + `j/2b10e90aebe237af55/index.html` + `js/app.js` + `js/ui.js`
- Method: direct file inspection + grep + Node structural checks (temp script, no project files modified) + `node tools/cur-validate.cjs`.
- Note: PowerShell terminal display showed mojibake for Japanese/Korean; byte-level Node checks confirmed no U+FFFD / no literal `???` in scoped data files.

## R1. D1 잔존 참조 제거
**PASS**

- Command: `Select-String -Path <scoped files> -Pattern "reading|reportage|renderReport"`
- Matches: only `reading` (legit field name), not `reportage`/`renderReport`.
  - `j/2b10e90aebe237af55/data/expressions.js:4` — `"reading":"..."` field in data.
  - `j/2b10e90aebe237af55/js/app.js:2029` — `hay(x.expr,x.reading,...)` (field access).
  - `j/2b10e90aebe237af55/js/app.js:2037` — `fmt(x.expr),x.reading||""` (field access).
  - `j/2b10e90aebe237af55/js/app.js:2143` — `hay:hay(x.expr,x.reading,...)` (field access).
- `reportage`: 0 matches. `renderReport`: 0 matches.

## R2. D2 스키마/필수 필드 (7종 점검)
**PASS**

Node structural load/check over all scoped data files (0 issues):

| File | Count | Required fields checked | Result |
|---|---:|---|---|
| `grammar.js` | 552 | `t, lv, ex, desc` + ex items `s, ko` | PASS (no missing, no empty ex, no dup `t`) |
| `patterns.js` | 698 | `pat, lv, mean, ex` + ex `s,ko` | PASS (no dup `pat`) |
| `expressions.js` | 604 | `expr, mean, ex` + ex `s,ko` | PASS (no dup `expr`) |
| `colloquial.js` | 61 | `t, lv, ex or forms` | PASS |
| `colloquial-2.js` | 14 | `t, lv, ex or forms` (SPOKEN.push form) | PASS |
| `pitch.js` | 23 | `t, lv, rule/forms/ex` | PASS |
| `conjugation.js` | 25 tables / 232 rows | `id, t, rows` | PASS (no dup `id`, no empty rows) |
| `pos-fukushi.js` | 20 | identifier (`w/t/head/k/...`) | PASS |
| `pos-josa.js` | 26 | identifier | PASS |
| `pos-keiyou-2.js` | 195 | identifier | PASS |
| `pos-noun.js` | 12 | identifier | PASS |
| `pos-other.js` | 17 | identifier | PASS |
| `pos-verb.js` | 9 | identifier | PASS |
| `pos-wasei.js` | 5 | identifier | PASS |
| `pos-words.js` | 724 | identifier | PASS |

- Broken furigana check (`[...]` balance / `[X|Y]` empty side): 0 issues.
- Duplicate key check (grammar `t`, patterns `pat`, expressions `expr`, conjugation `id`): 0 duplicates.
- Empty desc/rule/mean (where required): 0.

## R3. D2 깨진 문자 (명백한 것만)
**PASS**

- U+FFFD (replacement char) byte scan: 0 in all scoped data files (`grammar.js, conjugation.js, conjugation-ex.js, patterns.js, colloquial.js, colloquial-2.js, pitch.js, expressions.js`).
- Literal `???` scan: 0 matches in scoped data files.
- Empty example objects / missing `s` or `ko` in ex arrays: 0.
- `ko` field with Japanese kana/kanji but no Hangul (obvious wrong-language): 0.
- Broken char in desc/rule/mean/note fields: 0.
- (Note: the only `form_missing_f`-style finding was a checker false positive caused by colloquial `forms` being array tuples `[from,to,meaning]`, not `{f:...}` objects; removed after structure confirmation.)

## R4. D3 활용표 ↔ 예문 연결
**PASS**

Evidence (Node inspection):
- `conjugation.js`: 25 tables, 232 total rows.
- `conjugation-ex.js`: 25 keys (`Object.keys(CONJ_EX)`), matching all conjugation table IDs exactly.
  - Missing IDs in CONJ_EX: `[]`
  - Extra IDs in CONJ_EX: `[]`
- Row-level coverage: `rowsWithNoExCell = 0` (every row has at least one non-null example cell in conjugation-ex).
- `conjugation-ex.js` also applies examples back to tables at load (`CONJ.forEach(... c.exCells=CONJ_EX[c.id] ...)`, line tail confirmed).
- Rubric allows representative form/grammar presence in "curriculum(...) 또는 conjugation-ex"; conjugation-ex satisfies the explicit-coverage condition for all 25 tables / 232 rows. No weak row lacking representative example coverage found.

## R5. 커리큘럼/렌더 무결성
**PASS**

- `node tools/cur-validate.cjs` (run in `C:\Users\user\Downloads\japanese-pages`):
  - `파일 236 / 항목 236 / 레슨 1405 / 쪽 19683`
  - `target 참조 5302 / 고유 lesson id 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - Exit code 0.
- `index.html` resource references present:
  - `j/2b10e90aebe237af55/index.html:931` `data/colloquial.js`
  - `:932` `data/colloquial-2.js`
  - `:936` `data/pitch.js`
  - `:948` `data/patterns.js`
  - `:949` `data/grammar.js`
  - `:950` `data/expressions.js`
  - `:953` `data/conjugation.js`
  - `:954` `data/conjugation-ex.js`
  - `:969` `js/app.js`
  - `:970` `js/ui.js`

## Verdict
- R1: PASS
- R2: PASS
- R3: PASS
- R4: PASS
- R5: PASS

VERDICT: ALL_PASS
