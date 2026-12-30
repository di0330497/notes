# eval-dict2 round-072 (rubric-dict-v2)

- Date: 2026-12-30
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope (checked): `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-fukushi.js`, `pos-josa.js`, `pos-keiyou-2.js`, `pos-noun.js`, `pos-other.js`, `pos-verb.js`, `pos-wasei.js`, `pos-words.js`, `j/2b10e90aebe237af55/data/curriculum/*.js` (presence/validator), `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: ripgrep for R1; Node (vm load, UTF-8) full scan for R2/R3/R4 structure checks; `node tools/cur-validate.cjs` for R5.

## R1. D1 정리 (읽을거리/reportage/renderReport 잔존)
- Command: `rg -n "읽을거리|reportage|renderReport" j/2b10e90aebe237af55/data j/2b10e90aebe237af55/js j/2b10e90aebe237af55/index.html`
- Result: no matches (exit code 1, empty output).
- **PASS**

## R2. D2 스키마/필수필드 (7종)
Loaded counts (Node vm):
- `grammar.js` (GRAMMAR): 552 entries
- `conjugation.js` (CONJ): 25 entries
- `conjugation-ex.js` (CONJ_EX): 25 table keys
- `patterns.js` (PATS): 698 entries
- `colloquial.js` + `colloquial-2.js` (SPOKEN): 75 entries
- `pitch.js` (PITCH): 23 entries
- `expressions.js` (EXPR): 604 entries
- `pos-noun.js` (POS_NOUN): 12, `pos-fukushi.js` (POS_ADV): 20, `pos-josa.js` (POS_JOSA): 26, `pos-verb.js` (POS_VERB): 9, `pos-wasei.js` (POS_WASEI): 5, `pos-other.js` (POS_OTHER): 17, `pos-words.js` (POS_WORDS, includes pos-keiyou-2 push): 1027

Checks (all passed unless noted):
- Required fields present: grammar(t,lv,ex) OK; patterns(pat,lv,mean,ex) OK; expr(expr,mean,ex) OK; spoken(t,lv and ex/forms/rows) OK; pitch(t,lv and rule/forms/ex/rows/desc present) OK; conj(id,t,rows) OK; pos entries have identifying field (w/t/head/id) OK.
- Empty ex / empty `s` / empty `ko`: none found across scanned files.
- Duplicate keys: grammar `t` none, patterns `pat` none, expr `expr` none, conj `id` none.
- conjugation-ex structural check: 25 keys, every row/cell example object has non-empty `s` and `ko`, no `s===ko`.
- **PASS** (no obvious missing-field/empty/duplicate FAIL)

## R3. D2 내용 품질 (명백한 FAIL만)
Checks performed:
- `ko` contains Japanese kana/furigana tokens: scanned all ex.ko in scope.
- Broken brackets/furigana in `s` (unbalanced `[]/{}/()`, empty ruby side in `[x|y]`): none found.
- Broken chars (U+FFFD / control chars): none found.
- `s === ko`: none found.
- desc/rule/mean/note broken char/placeholder: no broken chars found (no obvious placeholder strings detected).

Findings:
- **FAIL (obvious)** `j/2b10e90aebe237af55/data/conjugation.js` — `CONJ` id `v-grp` (`동사 3그룹 구별`), `ex[0]`:
  - `s`: `"[帰|かえ]るは2グループっぽいけど{[帰|かえ]ります}。[帰|かえ]れますじゃなくて。"` (OK)
  - `ko`: `"帰る는 2그룹처럼 보이지만 帰ります다. 帰れます가 아니고."`
  - Evidence: ko contains Japanese tokens left in place (帰る/帰ります/帰れます; kana present). This is Japanese text/token residue in `ko` (R3: "ko에 일본어 문장 후리가나/토큰이 남은 채").
- Note (non-FAIL): POS/other `desc/mean` entries intentionally include Japanese form references (e.g. ～ない, を, です) as explanatory notation; not treated as FAIL per "깨진 문자/플레이스홀더" and "명백한 FAIL만".

## R4. D3 활용/커리큘럼 정합
- `conjugation.js` tables: 25, total rows: 232 (matches rubric).
  - Row counts by id: v-grp 4, v-g1 13, v-g2 13, v-g3 13, v-onbin 6, v-jita 20, v-hojo 11, a-i 10, a-na 10, a-futsu 4, c-form 8, c-cond 4, c-juju 3, x-aux 11, k-tbl 13, k-baito 8, w-kosoado 8, w-counter 11, w-date 7, w-q 10, w-adv 15, w-cal-full 7, w-time-full 5, w-cnt-full 12, w-jukujikun 6.
- `conjugation-ex.js` (CONJ_EX): same 25 keys present; per-table row count matches conjugation.js for all 25; every row has at least one non-null example cell with example(s) (0 weak rows by this check).
- Curriculum reference sanity: `node tools/cur-validate.cjs` passes (see R5), indicating curriculum s/targets/points/tags references resolve against current data.
- Weak-row FAILs (명백한 누락): none found.
- **PASS**

## R5. 커리큘럼/참조 무결성
- `node tools/cur-validate.cjs` (cwd `C:\Users\user\Downloads\japanese-pages`): `FILES 236 / ENTRIES 236 / ITEMS 1405 / LINKS 19683 / target refs 5302 / unique ref keys 2948 / ERRORS 0 / WARNS 0 / PASS`
- `index.html` script/data refs present (spot-checked): `data/colloquial.js`, `data/colloquial-2.js`, `data/pos-*.js` (josa/fukushi/other/verb/noun/words/keiyou-2/wasei), `data/patterns.js`, `data/grammar.js`, `data/expressions.js`, `data/conjugation.js`, `data/conjugation-ex.js`, curriculum `data/curriculum/00-manifest.js` + `cur-01..cur-22.js`, `js/app.js`, `js/ui.js`.
- **PASS**

## Summary
- R1 PASS
- R2 PASS
- R3 **FAIL** (1 obvious item)
- R4 PASS
- R5 PASS

VERDICT: FAIL(items: R3 conjugation.js v-grp#ex0 ko Japanese-token residue)
