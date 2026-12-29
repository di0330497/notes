# eval-dict2-round-008

- Date: 2026-12-29
- Scope: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: read-only static checks + Node(vm) load/scan + `node tools/cur-validate.cjs`

## R1. D1 제거 (읽을거리)
- Grep (`reportage|renderReport|readables|D\.READ|읽을거리`) on scoped data files + `index.html` + `js/app.js` + `js/ui.js` + `data/curriculum/*.js`: **0 matches**.
- Result: **PASS**

## R2. D2 스키마/필수필드 (7종)
Node(vm) load counts (all files loaded without load error):
- `grammar.js` GRAMMAR: 552
- `patterns.js` PATS: 698
- `expressions.js` EXPR: 604
- `colloquial.js`+`colloquial-2.js` SPOKEN: 75
- `pitch.js` PITCH: 23
- `conjugation.js` CONJ: 25 (rows total 232)
- `conjugation-ex.js` CONJ_EX: present (per-table row arrays match CONJ rows)
- POS: POS_WORDS 1027, POS_WASEI 5, POS_ADV 20, POS_JOSA 26, POS_NOUN 12, POS_VERB 9, POS_OTHER 17

Checks:
- Required fields present (grammar: t/lv/ex/s/ko; patterns: pat/lv/mean/ex; expr: expr/mean/ex; spoken: t/lv and ex or forms; pitch: t/lv and rule/forms/ex/pairs/cases; conj: id/t/rows; pos: w/t/head/id present): **0 missing**.
- Empty ex s/ko: **0**.
- Duplicate keys (grammar.t / patterns.pat / expr.expr / conj.id): **0**.
- Broken furigana/token scan (unbalanced `[]`, malformed `[X|Y]` token, empty `[]`): **FAIL** (see below).

Evidence (FAIL):
- `j/2b10e90aebe237af55/data/pitch.js` — PITCH[1] (`t="H/L 표기 읽기"`, bas/pmark) `forms[4] = ["[ ]","액센트가 걸린 범위","[雨が]"]` : `forms[4][0]` is an empty bracket token `[ ]` (broken markup).
- `j/2b10e90aebe237af55/data/conjugation.js` — CONJ[24] (`id="w-jukujikun"`, `t="숙자훈·아테지 특수 60선 총람"`) `forms[1]` is an unclosed furigana token (`"{[明日|あし"` fragment) and `forms[2]` is an orphan closing fragment (`"たす]}"`): split/broken furigana token across two array entries.

Observation (non-FAIL): `pos-words.js` has 6 possible duplicate `w+r` pairs (warn only; rubric R2 duplicate-key rule applies to grammar.t/patterns.pat/expr.expr/conj.id, not pos w+r): `きらきら`(@15/@178 dup idx), `どきどき`, `どさどさ`, `その`, `ちょっと`, `下手`.

Result: **FAIL** (broken furigana/markup tokens in pitch.js, conjugation.js)

## R3. D2 내용 품질 (명백 오류만)
- Broken chars scan (U+FFFD, control chars except \n\r\t, lone surrogates) across all scoped data objects: **0**.
- Empty `desc/rule/mean/note` string fields (when present): **0**.
- Empty ex entries (missing/empty `s` or `ko`): **0**.
- `ko` Japanese residue heuristic (ko field containing Japanese kana/kanji/CJK chars with jp>=kr count): **0 flagged** (note: console codepage mangled a naive inline re-test; file-based check with proper escapes found 0).
- Broken furigana/markup tokens: **2 locations / 3 bad entries** (same evidence as R2) — `pitch.js` PITCH[1].forms[4][0] empty bracket; `conjugation.js` CONJ[24].forms[1-2] split token.

Result: **FAIL** (명백한 깨진 후리가나/의심 토큰)

## R4. D3 활용표 ↔ 커리큘럼/예문 링크
- Conjugation tables: **25**; total rows: **232** (per-table: v-grp=4, v-g1=13, v-g2=13, v-g3=13, v-onbin=6, v-jita=20, v-hojo=11, a-i=10, a-na=10, a-futsu=4, c-form=8, c-cond=4, c-juju=3, x-aux=11, k-tbl=13, k-baito=8, w-kosoado=8, w-counter=11, w-date=7, w-q=10, w-adv=15, w-cal-full=7, w-time-full=5, w-cnt-full=12, w-jukujikun=6).
- `CONJ_EX` row coverage: every CONJ id has matching `exRows == rows` (232/232). Representative row forms/grammar have explicit per-row example cells in `conjugation-ex.js`.
- Curriculum linkage signal: all 25 CONJ ids/titles found by text presence in `data/curriculum/*.js` (0 missing by id/title). `tools/cur-validate.cjs` reports target refs 5302 / unique refs 2948, ERRORS 0.
- No obvious missing-row/contamination found by structural check; weak matching accepted per rubric.

Result: **PASS**

## R5. 커리큘럼/렌더 무결성
- `node tools/cur-validate.cjs` (run in `C:\Users\user\Downloads\japanese-pages`):
  - 파일 236 / 유닛 236 / 항목 1405 / 줄 19683
  - target 참조 5302 / 고유 참조 2948
  - ERRORS 0
  - WARNS 0
  - => PASS
- `index.html` script `src` refs: 489, missing after stripping querystring: **0** (`js/app.js`, `js/ui.js` refs included/resolved in project context).

Result: **PASS**

## Summary
- R1 PASS
- R2 FAIL (broken furigana/markup tokens)
- R3 FAIL (broken furigana/markup tokens)
- R4 PASS
- R5 PASS

VERDICT: FAIL(items: R2.broken-furigana[pitch.js:PITCH[1].forms[4][0] empty-bracket; conjugation.js:CONJ[id=w-jukujikun].forms[1-2] split-token], R3.broken-token[same-locations])
