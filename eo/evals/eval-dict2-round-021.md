# eval-dict2 round-021

- Date: 2026-12-29
- Scope: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Rubric: `eo/rubrics/rubric-dict-v2.md`
- Note: read-only evaluation only. No source files modified.

## R1. D1 제거 (읽을거리/reportage/renderReport 잔존 참조)
- Command: `rg -n "읽을거리|reportage|renderReport" <scoped files + curriculum/*.js + index/app/ui>`
- Result: no matches (rg exit 1, no output).
- Verdict: **PASS**

## R2. D2 스키마/필수 필드
- Method: Node load/parse of each scoped data file (actual var names handled: `GRAMMAR`, `PATS`, `EXPR`, `SPOKEN`, `SPOKEN.push` for colloquial-2, `PITCH`, `CONJ`, `CONJ_EX`, pos `POS_*` / `POS_WORDS.push` for pos-keiyou-2, curriculum `CURRICULUM.push`).
- Counts loaded: grammar 552, patterns 698, expressions 604, colloquial 61, colloquial-2 14, pitch 23, conjugation 25, conjugation-ex 25 keys, pos-fukushi 20, pos-josa 26, pos-keiyou-2 195, pos-noun 12, pos-other 17, pos-verb 9, pos-wasei 5, pos-words 724, curriculum files 236 / units 1405.
- Required-field checks (per rubric): grammar(t,lv,ex,s,ko) / patterns(pat,lv,mean,ex) / expr(expr,mean,ex) / spoken(t,lv,ex or forms) / pitch(t,lv,rule/forms/ex) / conj(id,t,rows) / pos identifiable(w/t/id)+structure / curriculum(id,title,lines,s,ko) — no missing required fields found.
- Empty ex `s/ko`: 0.
- Duplicate keys: grammar `t` 0, patterns `pat+lv` 0, expr `expr+cat` 0, conj `id` 0.
- Broken chars (U+FFFD/control): 0.
- Empty desc/rule/mean/note (present-but-empty): 0.
- Broken furigana/markup check (unbalanced `[]`, empty side, bracket token missing pipe): 4 **obvious FAILs** (kanji-containing bracket token with no `|reading`, not matched by renderer's kana-only highlight fallback `app.js:46,56`, so it will render as literal broken bracket text):
  1. `j/2b10e90aebe237af55/data/curriculum/sub-133.js` `cur-1070` line[3].s — `[買うより]` in `"[甘い|あまい]パンを{[買うより]}、[軽い|かるい]おにぎりを[選ぶ|えらぶ]ほうが[楽|らく]ですね。"`
  2. `j/2b10e90aebe237af55/data/curriculum/sub-133.js` `cur-1072` line[1].s — `[並べる]` in `"うん。[荷物|にもつ]を[並べる]{にあたって}、[棚|たな]の[高さ|たかさ]を[測った|はかった]よ。"`
  3. `j/2b10e90aebe237af55/data/curriculum/sub-50.js` `cur-587` line[3].s — `[結構]` in `"[分|わ]かる。[昨日|きのう]の[先生|せんせい]の[一言|ひとこと]も、[私|わたし]も[結構]{[頭|あたま]に[来|き]}たよ。..."`
  4. `j/2b10e90aebe237af55/data/curriculum/sub-56.js` `cur-612` line[3].s — `[店長]` in `"へえ、{[偉|えら]}そうな[店長]なんだ。[味|あじ]はかたよってるかも。"`
- False-positive note: 63 other "bracket token missing pipe" hits were kana-only tokens like `[す]`, `[ない]`, `[ぴったり]` used as intentional highlight markup; renderer supports them (`js/app.js` line 46: `s.replace(/\[([\u3040-\u30FF\u30FC]{1,14})\]/g,'<em class="g">$1</em>')`). Not counted as FAIL.
- Verdict: **FAIL** (4 broken kanji-bracket markups)

## R3. D2 내용 품질 (명백한 오류)
- ko Japanese residue scan: 204 ko strings contain CJK kanji chars, but 0 contain hiragana/katakana (`[\u3040-\u30ff]`). Sampled cases are Korean explanations that explicitly reference a kanji character being taught (e.g. `cur-076` line[4].ko `"좋네요, 그걸로 할게요. ……어, 鯒(코치)라고 읽나요?"`, `cur-356` line[2].ko, `sub-45` `cur-567` line[10].ko). Not untranslated Japanese sentence residue; not marked FAIL.
- Broken chars / mojibake: 0.
- Empty required text in examples: 0.
- Verdict: **PASS** (no obvious FAIL)

## R4. D3 활용/예문 ↔ 본문 연결
- conjugation tables: 25. Total rows: 232 (matches rubric).
- conjugation-ex coverage: 232/232 rows have at least one non-empty example cell in `conjugation-ex.js` (by table id + row index). No row without explicit ex coverage.
- Curriculum target cross-check not required for rows already explicitly covered by conjugation-ex; no weak/uncovered row found.
- Verdict: **PASS**

## R5. 커리큘럼/참조 무결성
- `node tools/cur-validate.cjs`: `PASS` (파일 236 / 단원 236 / 대화 1405 / 줄 19683 / target 참조 5302 / 고유 항목 2948 / ERRORS 0 / WARNS 0).
- `index.html` script refs: 489 refs, 0 missing (querystring stripped before existence check).
- Verdict: **PASS**

## Summary
- R1 PASS
- R2 FAIL (4 broken kanji bracket markups missing `|reading`)
- R3 PASS
- R4 PASS (25 tables / 232 rows, 232/232 conjugation-ex row coverage)
- R5 PASS (cur-validate PASS, ERRORS 0; index script refs 489/489 exist)

VERDICT: FAIL(items: R2 broken furigana/markup 4 cases - curriculum/sub-133.js cur-1070 line[3].s [買うより], curriculum/sub-133.js cur-1072 line[1].s [並べる], curriculum/sub-50.js cur-587 line[3].s [結構], curriculum/sub-56.js cur-612 line[3].s [店長])
