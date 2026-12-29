# eval-dict2-round-012

- Date: 2026-12-29
- Scope: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Method (read-only): ripgrep for R1; Node load/scan for R2/R3 (required fields, empty ex s/ko, duplicate keys, broken chars/surrogates/U+FFFD, unbalanced []/{}, broken furigana pipes, ko field with no hangul but Japanese); Node structural check for R4; `node tools/cur-validate.cjs` for R5; index.html script-link existence check.

## R1. D1 정리
- **PASS**
- Evidence: `rg -n "reportage|renderReport|readables|읽을거리" j/2b10e90aebe237af55/data j/2b10e90aebe237af55/index.html j/2b10e90aebe237af55/js` => no matches (exit code 1, no output).

## R2. D2 구조/필수 필드
- **PASS** (no obvious FAIL)
- Loaded/checked counts:
  - `grammar.js` (GRAMMAR): 552 entries
  - `patterns.js` (PATS): 698 entries
  - `expressions.js` (EXPR): 604 entries
  - `colloquial.js` + `colloquial-2.js` (SPOKEN, colloquial-2 pushes into SPOKEN): 75 entries total
  - `pitch.js` (PITCH): 23 entries
  - `conjugation.js` (CONJ): 25 tables
  - `conjugation-ex.js` (CONJ_EX): 25 keyed entries (object map)
  - `pos-noun.js` (POS_NOUN): 12
  - `pos-verb.js` (POS_VERB): 9
  - `pos-fukushi.js` (POS_ADV): 20
  - `pos-josa.js` (POS_JOSA): 26
  - `pos-other.js` (POS_OTHER): 17
  - `pos-wasei.js` (POS_WASEI): 5
  - `pos-words.js` + `pos-keiyou-2.js` append (POS_WORDS): 919
  - `curriculum/*.js`: 236 files, 1405 dialogues
- Required-field checks (per rubric): grammar(t,lv,ex,s,ko); patterns(pat,lv,mean,ex); expressions(expr,mean,ex); spoken(t,lv,ex or forms/pairs/rows); pitch(t,lv,rule/forms/ex); conj(id,t,rows); pos head field (w/t/head/k/word/head array) present. No missing/empty required fields found.
- Empty ex item with missing s/ko: 0.
- Duplicate keys: grammar `t` 0, patterns `pat` 0, expressions `expr` 0, conjugation `id` 0, curriculum dialogue `id` 0.

## R3. D2 내용 품질 (명백한 FAIL만)
- **PASS** (no obvious FAIL)
- Broken chars scan (U+FFFD, NULL, lone surrogate): 0.
- Furigana/markup balance scan (unbalanced `[]`/`{}`, empty pipe `|]`/`[|`/`|}`/`{|}`): 0.
- `ko` field obvious Japanese-leak check (ko has no Hangul but contains Kana/CJK, length>2): 0 in ex.ko / dialogue line ko.
- Empty `desc` (grammar): 0. Empty `goal`/line `s`/line `ko` in curriculum: 0.
- Spot-checked flagged-by-heuristic cases manually (Japanese terms quoted inside Korean desc/mean, e.g. `pos-josa.js` `js-made` mean/desc quoting `まで/までに/から`; `pos-noun.js[8]` desc quoting `ユニットバス`; `pos-verb.js[1..2]` desc quoting conjugation forms): treated as intentional glossary/grammar references, not "ko에 일본어 문장/설명이 그대로 남은 경우" (not FAIL).

## R4. D3 활용/교재 연결
- **PASS** (no obvious FAIL)
- `conjugation.js`: 25 tables, 232 rows total (matches rubric).
- Table-level coverage: every conjugation table id exists in `conjugation-ex.js` (v-grp,v-g1,v-g2,v-g3,v-onbin,v-jita,v-hojo,a-i,a-na,a-futsu,c-form,c-cond,c-juju,x-aux,k-tbl,k-baito,w-kosoado,w-counter,w-date,w-q,w-adv,w-cal-full,w-time-full,w-cnt-full,w-jukujikun) — missing 0.
- Row-level coverage: for all 25 tables, conjugation-ex numeric row-key count == conjugation table row count (mismatches 0). This provides explicit conjugation-ex coverage for all 232 rows.
- Curriculum linkage: `tools/cur-validate.cjs` reports target refs 5302 / unique target keys 2948, ERRORS 0 (see R5). No weak-row FAIL identified.

## R5. 연결/참조 무결성
- **PASS**
- `node tools/cur-validate.cjs` result: `파일 236 / 대화 236 / 줄 1405 / 줄수합계 19683 / target 참조 5302 / 고유 키 2948 / ERRORS 0 / WARNS 0 / PASS`.
- `index.html` script links present for all scoped data files: `data/colloquial.js`, `data/colloquial-2.js`, `data/pitch.js`, `data/pos-josa.js`, `data/pos-fukushi.js`, `data/pos-other.js`, `data/pos-verb.js`, `data/pos-noun.js`, `data/pos-words.js`, `data/pos-keiyou-2.js`, `data/pos-wasei.js`, `data/patterns.js`, `data/grammar.js`, `data/expressions.js`, `data/conjugation.js`, `data/conjugation-ex.js`, curriculum manifest + curriculum scripts, and `js/app.js`, `js/ui.js`.
- Curriculum script refs in index.html: 235 refs, missing files 0.

VERDICT: ALL_PASS
