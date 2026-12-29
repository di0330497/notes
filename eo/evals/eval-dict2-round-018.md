# eval-dict2 round-018 (Evaluator, read-only)

- Date: 2026-12-29
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope inspected: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js` (noun/verb/fukushi/josa/keiyou-2/other/wasei/words), `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: ripgrep for R1; Node loader (actual UTF-8 file read, array/object extraction) for R2/R3/R4 data checks; `node tools/cur-validate.cjs` for R5. No project files modified.

## R1. D1 정리 — PASS
- Command: `rg -in "readings|reportage|renderReport"` over all scoped data/js/html files (including curriculum dir).
- Result: **0 matches** (exit code 1, no output).

## R2. D2 스키마/필수 필드 — PASS
Loaded counts (Node parse OK):
- `grammar.js`: 552 entries
- `patterns.js`: 698
- `expressions.js`: 604
- `colloquial.js`: 61, `colloquial-2.js`: 14 (push-style SPOKEN)
- `pitch.js`: 23
- `conjugation.js`: 25 tables, 232 rows total
- `conjugation-ex.js`: object (loaded)
- `pos-noun.js`: 12, `pos-verb.js`: 9, `pos-fukushi.js`: 20, `pos-josa.js`: 26, `pos-keiyou-2.js`: 195, `pos-other.js`: 17, `pos-wasei.js`: 5, `pos-words.js`: 724

Required-field checks (명백한 누락만):
- grammar(t,lv,ex with s/ko): no missing t/lv/ex, no empty ex. PASS.
- patterns(pat,lv,mean,ex): no missing pat/lv/mean/ex. PASS.
- expr(expr,mean,ex): no missing expr/mean/ex. PASS.
- spoken(t,lv,ex or forms/pairs/rows): no missing t/lv/content. PASS.
- pitch(t,lv,rule/forms/ex): no missing t/lv/content. PASS.
- conj(id,t,rows): no missing id/t/rows. PASS.
- pos 항목(w/t/head 등 존재 키): no entry missing an identifying key; no empty desc/mean/note/rule where present. PASS.
- Duplicate key check (grammar t, patterns pat, expr expr, conj id): **0 duplicates** detected. PASS.

## R3. D2 깨진 문자 — FAIL
Automated scan (U+FFFD/control/unpaired-surrogate) found no encoding-corruption bytes, and furigana bracket balance check found no broken furigana. However, 명백한 `ko` 일본어 잔존(가나/한자) found:

1. **FAIL (명백)** — `j/2b10e90aebe237af55/data/conjugation.js:41` (`conj[0] id=v-grp t="동사 3그룹 판별"`, `ex[0].ko`)
   - `ko`: `"帰る는 2그룹처럼 보이지만 帰ります다. 帰れます가 아니고."`
   - Evidence: Japanese kanji/kana (`帰る`, `帰ります`, `帰れます`) remain in `ko` field (should be Korean-only explanation).

2. **FAIL (명백)** — `j/2b10e90aebe237af55/data/pos-keiyou-2.js:43` (`pos-keiyou-2.js[40] w="紛らわしい"`, `ex[0].ko`)
   - `ko`: `"'見(보다)'와 '診(진찰하다)'은 훈독이 같아서 헷갈리기 쉽다."`
   - Evidence: Japanese kanji (`見`, `診`) remain in `ko` field.

Other R3 checks: empty s/ko in ex = 0, broken furigana = 0, broken chars (U+FFFD/control/surrogate) = 0, empty desc/rule/mean/note = 0.

## R4. D3 커버리지 & 연결 정합 — PASS
- conjugation.js: **25 tables / 232 rows** confirmed.
- Coverage heuristic: extracted Japanese tokens per row and checked presence in `curriculum/*.js` + `conjugation-ex.js` blob. Initial heuristic flagged 4 rows as "no token extracted" due to length>=2 filter on single-char kana; manual verification showed all 4 have representative forms present:
  - `v-grp` ri2 (`書く/飲む/買う/乗る/5단`) — tokens present; table id present.
  - `v-g1` ri0 (`書く`, 사전형) — present.
  - `v-g1` ri7 (`書け`, 명령형) — present.
  - `v-jita` ri5 (`出る/出す`, 자동사/타동사) — present.
- Table IDs `v-grp`, `v-g1`, `v-jita` all present in curriculum/conj-ex blob. No weak-row missing coverage identified.

## R5. 유효성검사/기본 동작 — PASS
- `node tools/cur-validate.cjs` (run from `C:\Users\user\Downloads\japanese-pages`): `파일 236 / 원소 236 / 항목 1405 / 줄 19683`, `target 참조 5302 / 고유 대상 2948`, **ERRORS 0**, **WARNS 0**, `통과`.
- `index.html` exists (`j/2b10e90aebe237af55/index.html`); referenced JS present (`js/app.js`, `js/ui.js` exist). No R1 remnant references.

## Verdict
- R1 PASS / R2 PASS / R3 **FAIL** / R4 PASS / R5 PASS

VERDICT: FAIL(items: R3-ko-japanese-residue:conjugation.js:41(id=v-grp,ex[0].ko), R3-ko-japanese-residue:pos-keiyou-2.js:43(pos-keiyou-2.js[40],ex[0].ko))
