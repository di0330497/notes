# eval-dict2-round-064

- Date: 2026-12-30
- Evaluator: read-only (no source files modified)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope checked: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js` (8 files), `j/2b10e90aebe237af55/data/curriculum/*.js` (236 files incl. manifest), `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: ripgrep for R1; Node(vm) UTF-8 load + structural/field checks for R2/R3/R4; `node tools/cur-validate.cjs` for R5; index.html script-src existence check (query string stripped).

## R1. D1 흔적
- **PASS**
- Evidence: `rg -n "reportage|renderReport|readables"` over scoped data/curriculum/index/js returned **0 matches**.
- Note (out of scope): `j/2b10e90aebe237af55/build/continuity/CONTENT-PLAN-2026.md:145` contains a planning mention of `data/reportage-*.js` (not a runtime/data/index/js reference; not counted as FAIL).

## R2. D2 스키마/필수필드 (7종 대표)
- **FAIL**
- Loaded counts (Node vm, UTF-8): grammar=552, patterns=698, expressions=604, spoken(SPOKEN)=75, pitch=23, conjugation(CONJ)=25, conjugation-ex keys=25, POS total=1008 (`POS_NOUN 12, POS_VERB 9, POS_FUKUSHI 20, POS_JOSA 26, POS_OTHER 17, POS_WASEI 5, POS_WORDS 919`), curriculum lessons(CURRICULUM)=1405.
- Required-field/empty checks: grammar(t,lv,ex,s,ko) / patterns(pat,lv,mean,ex) / expr(expr,mean,ex) / spoken(t,lv,ex or forms) / pitch(t,lv,rule/forms/ex) / conj(id,t,rows) / POS word field present => **no missing required fields detected** outside the corrupted entries below.
- Duplicate-key check: grammar `t`, patterns `pat`, expressions `expr`, conjugation `id` => **0 duplicates**.
- Broken/invalid data (obvious):
  1. `data/pitch.js` — `PITCH[6] t=복합어의 액센트 원리 ex[0]` : `s`/`ko` are corrupted to `?`-only strings (no Japanese in `s`; `s` length 89 with 56 `?`, `ko` length with 29 `?`). Same corruption pattern for `PITCH[7] ex[0]`, `PITCH[9] ex[0]`, `PITCH[11] ex[0]`, `PITCH[14] ex[0]`, `PITCH[15] ex[0]`, `PITCH[19] ex[0]`, `PITCH[20] ex[0]`, `PITCH[22] ex[0]` (18 corrupted s/ko fields total).
  2. `data/pos-wasei.js` — `POS_WASEI[0] w=몸과 마음 — 具合 · 都合 · 遠慮 · 迷惑 ex[0]`, `POS_WASEI[1] ex[0]`, `POS_WASEI[2] ex[0]`, `POS_WASEI[3] ex[0]`, `POS_WASEI[4] ex[0]` : `s`/`ko` corrupted to `?` strings (no Japanese; 10 corrupted fields).
  3. `data/pos-words.js` — `POS_WORDS[764]` : `w/r/m/n/ex[0].s/ex[0].ko` all corrupted (`?` strings; e.g. `w` len 5 all `?`, `ex.s` 32 `?`, `ex.ko` 20 `?`). Entry is unusable/broken.
  4. `data/conjugation.js` — `CONJ[24] id=w-jukujikun t=숙자훈(熟字訓)·아테지(当て字) 읽기` : `forms[0..3]` corrupted (`?` strings, 4/5/5/5 question marks; forms length 59, only first 4 affected).

## R3. D2 내용 품질 (명백한 실패만)
- **FAIL** (same corrupted entries; counted as obvious data corruption, not console-display mojibake)
- Evidence (Node UTF-8 string inspection; actual codepoints are U+003F `?` sequences):
  - `data/pitch.js`: 9 example objects with corrupted `s`+`ko` (PITCH indices 6,7,9,11,14,15,19,20,22). Example hex (PITCH[6].ex[0].s begins `005b 003f 003f 003f 007c ...`) confirms literal `?` chars, not Japanese.
  - `data/pos-wasei.js`: 5 example objects with corrupted `s`+`ko` (POS_WASEI[0]-[4]).
  - `data/pos-words.js`: POS_WORDS[764] all text fields corrupted (`w/r/m/n/ex.s/ex.ko`).
  - `data/conjugation.js`: CONJ[24] (`w-jukujikun`) `forms[0]-[3]` corrupted.
- Not counted as FAIL (per rubric "명백한 FAIL만 / 학습용 한자/형태 인용은 FAIL 아님"): Korean `desc/mean` fields that pedagogically mention Japanese forms/kana (e.g. `い형용사`, `ます형·て형`, `～られる`, `ない`, `する/来る`, particle names) — these are instructional references, not stray untranslated residue.

## R4. D3 커버리지 ↔ 실제 형태
- **PASS**
- Evidence: conjugation tables = **25**, total rows = **232** (matches rubric).
- Method: for each row, extracted Japanese tokens (>=2 chars) and checked presence in curriculum corpus (all `CURRICULUM` lessons loaded, corpus 2,077,307 chars) or `CONJ_EX` corpus (35,927 chars).
- Result: **0 rows** missing representative token in both curriculum and conjugation-ex. (A naive first pass missed curriculum due loader-scope; corrected pass used `CURRICULUM` array directly.)

## R5. 커리큘럼/빌드 무결성
- **PASS**
- `node tools/cur-validate.cjs` (run in `C:\Users\user\Downloads\japanese-pages`):
  - `파일 236 / 수업 236 / 유닛 1405 / 줄 19683`
  - `target 참조 5302 / 고유 대상 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `✅ 통과`
- `j/2b10e90aebe237af55/index.html`: 490 `<script src=...>` refs checked; **0 missing** after stripping `?v=` query (includes `js/app.js`, `js/ui.js`, all scoped data/curriculum refs).
- `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js` exist.

## Summary / Verdict
- R1 PASS / R2 FAIL / R3 FAIL / R4 PASS / R5 PASS
- Blocking issues (obvious): corrupted `?` data in `pitch.js` (PITCH[6,7,9,11,14,15,19,20,22] ex s/ko), `pos-wasei.js` (POS_WASEI[0-4] ex s/ko), `pos-words.js` (POS_WORDS[764] entire entry), `conjugation.js` (CONJ[24] w-jukujikun forms[0-3]).
VERDICT: FAIL(items: R2,R3 - corrupted/question-mark data in pitch.js PITCH[6,7,9,11,14,15,19,20,22] ex s/ko; pos-wasei.js POS_WASEI[0-4] ex s/ko; pos-words.js POS_WORDS[764] w/r/m/n/ex; conjugation.js CONJ[24] w-jukujikun forms[0-3])
