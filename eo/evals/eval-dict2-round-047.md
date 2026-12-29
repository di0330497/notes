# eval-dict2 round-047 (rubric-dict-v2)

- Date: 2026-03-31
- Scope: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Rubric: `eo/rubrics/rubric-dict-v2.md`
- Method: read-only inspection. Node `vm` load/shape checks for data files (UTF-8). Raw UTF-8 text scan for U+FFFD/control chars. Furigana bracket/pipe balance check on `s/t/text/q/reading` fields. Curriculum loaded by executing each `.js` in sandbox with `CURRICULUM=[]` (235/236 loaded; `00-manifest.js` is meta, not a CURRICULUM array). `node tools/cur-validate.cjs` executed. No project files modified except this report.

## R1. D1 정합성 (읽을거리/reportage/renderReport 잔존 참조 0)
- PASS.
- Evidence: PowerShell `Select-String -Path <all scoped files> -Pattern '읽을거리|reportage|renderReport'` => `TOTAL_HITS=0`.

## R2. D2 구조/필드 무결성 (7개 사전)
- FAIL (obvious broken furigana in 2 example strings).
- Loaded/counts (Node vm):
  - `grammar.js` `GRAMMAR` 552 entries: required `t,lv,ex` present; ex has `s/ko` non-empty; no duplicate `t`; 0 issues.
  - `patterns.js` `PATS` 698 entries: required `pat,lv,mean,ex` present; ex has `s/ko`; no duplicate `pat`; 0 issues.
  - `expressions.js` `EXPR` 604 entries: required `expr,mean,ex` present; ex has `s/ko`; no duplicate `expr`; 0 issues.
  - `colloquial.js` `SPOKEN` 61 entries: required `t,lv` present; has `ex` or `forms`; no duplicate `(sec,t)` key; 0 issues.
  - `colloquial-2.js` appends to `SPOKEN` (verified by loading colloquial.js then colloquial-2.js: total SPOKEN becomes 75). No standalone `SPOKEN2` const by design; not a data-shape FAIL.
  - `pitch.js` `PITCH` 23 entries: required `t,lv` present; has `rule/forms/ex`; 0 issues.
  - `conjugation.js` `CONJ` 25 tables: required `id,t,rows` present; no duplicate `id`; rows non-empty arrays; 0 structural issues.
  - `pos-*.js` (7 files): `POS_ADV` 20, `POS_JOSA` 26, `POS_NOUN` 12, `POS_OTHER` 17, `POS_VERB` 9, `POS_WASEI` 5, `POS_WORDS` 724 loaded; required identifying fields/rows/items present; no duplicate ids.
  - `pos-keiyou-2.js` is a push-append file (`POS_WORDS.push(...)`, 195 entries pushed, 0 bad shape) rather than a standalone const array; script-detection limitation only.
- FAIL evidence (broken furigana, `|` outside `[]` because kanji|reading pair is wrapped in `{}` instead of `[]`):
  - `j/2b10e90aebe237af55/data/pos-fukushi.js` line 165, `POS_ADV[5] id=fk-hyouka t=판단 · 평가 부사` ex[0].s: `{一応|いちおう}` should be `[一応|いちおう]` (actual text contains `... {一応|いちおう} [並|なら] ...`).
  - `j/2b10e90aebe237af55/data/pos-fukushi.js` line 189, `POS_ADV[6] id=fk-joutai t=상태 부사(様態副詞)` ex[0].s: `{偶然|ぐうぜん}` should be `[偶然|ぐうぜん]` (actual text contains `... {偶然|ぐうぜん} [先輩|せんぱい] ...`).
- Non-FAIL note: same words are correctly formatted in rows at line 163 (`[一応|いちおう]`) and line 183 (`[偶然|ぐうぜん]`); only the two example `s` strings are broken.

## R3. D2 내용 오류 (명백한 것만)
- PASS (no obvious content corruption found).
- Broken chars: no `U+FFFD` replacement chars and no C0 control chars found in scanned scoped data files (including curriculum raw scan).
- Empty desc/rule/mean: no empty-string desc/rule/mean detected by checks (grammar desc present; pattern mean present; spoken rule present where required; pitch rule/forms/ex present).
- ko Japanese residue check:
  - Automated heuristic flagged `conjugation.js` `CONJ[0] id=v-grp t=동사 3그룹 판별` ex[0].ko: contains `帰る/帰ります/帰れます` as pedagogical mentions inside a Korean explanation. Reviewed as intentional teaching text, not residue sentence; **not a FAIL**.
  - Curriculum ko/hint/ans/tr fields contain many intentional Japanese grammar tokens/readings (pedagogical notation). Refined residue check (no-hangul Japanese ko, or long >=10 kana run in hangul-containing ko) found 0 cases across 235 loaded curriculum files / 1405 entries.
- Empty examples / empty s/ko: none detected in grammar/patterns/expressions/spoken/pitch/pos rows+examples; no empty `lines[].s` / `lines[].ko` detected in curriculum entries.
- Curriculum IDs: 1405 entries, 1405 unique IDs, 0 duplicates (`cur-*`/`ret-*`/`sub-*` as loaded).

## R4. D3 활용표 × 학습 추적
- PASS (token-presence check; no weak rows).
- Conjugation: 25 tables, 232 rows (matches R4 scope).
- Method: for each row, extracted Japanese tokens (kana/kanji sequences) and checked presence in `data/conjugation-ex.js` + all `data/curriculum/*.js` corpus text. Weak = no representative token found.
- Result: `weakCount=0 / totalRows=232`.
- Evidence summary by table: v-grp(4), v-g1(13), v-g2(13), v-g3(13), v-onbin(6), v-jita(20), v-hojo(11), a-i(10), a-na(10), a-futsu(4), c-form(8), c-cond(4), c-juju(3), x-aux(11), k-tbl(13), k-baito(8), w-kosoado(8), w-counter(11), w-date(7), w-q(10), w-adv(15), w-cal-full(7), w-time-full(5), w-cnt-full(12), w-jukujikun(6) all had token presence.

## R5. 커리큘럼/빌드 정합성
- PASS.
- `node tools/cur-validate.cjs` (run in `C:\Users\user\Downloads\japanese-pages`): `파일 236 / 소스 236 / 유닛 1405 / 줄 19683 / target 참조 5302 / 고유 항목 2948 / ERRORS 0 / WARNS 0 / 결과 통과`.
- Index/script presence (scope sanity): `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js` exist.

## Verdict
- R1 PASS, R2 FAIL, R3 PASS, R4 PASS, R5 PASS.
- Obvious failures only: 2 broken furigana example strings in `pos-fukushi.js` (fk-hyouka line 165, fk-joutai line 189).

VERDICT: FAIL(items: R2.pos-fukushi.fk-hyouka.ex0.s-broken-furigana(line165,{一応|いちおう}->[一応|いちおう]), R2.pos-fukushi.fk-joutai.ex0.s-broken-furigana(line189,{偶然|ぐうぜん}->[偶然|ぐうぜん]))
