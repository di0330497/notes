# Evaluation: rubric-dict-v2 (Round 060)

- Date: 2026-04-11
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope (per rubric): `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`
- Prior evals: not consulted (per instruction).

## R1. D1 정리 완료
- Command: `Select-String -Path <scope files> -Pattern "읽을거리|reportage|renderReport"`
- Result: **no matches** (exit 0, no output).
- Verdict: **PASS**

## R2. D2 스키마/필수 필드/빈 예문 (7개 영역)
Method: Node `vm` load of each data file in isolation (colloquial-1+2 loaded together since colloquial-2 pushes into `SPOKEN`). Checked required fields, non-empty `ex` with non-empty `s/ko`, broken furigana markup (unbalanced/empty brackets), duplicate keys, empty desc.

| File / area | Count | Required fields check | ex s/ko empty | Broken furigana | Duplicate keys | Empty desc/placeholder |
|---|---:|---|---:|---:|---:|---:|
| grammar.js (`GRAMMAR`) | 552 | t,lv,ex present | 0 | 0 | 0 (t) | 0 |
| patterns.js (`PATS`) | 698 | pat,lv,mean,ex present | 0 | 0 | 0 (pat) | 0 |
| expressions.js (`EXPR`) | 604 | expr,mean,ex present | 0 | 0 | 0 (expr) | 0 |
| colloquial.js+colloquial-2.js (`SPOKEN`) | 75 | t,lv and ex/forms/rows present | 0 | 0 | n/a (no key rule) | 0 |
| pitch.js (`PITCH`) | 23 | t,lv and rule/forms/ex/rows present | 0 | 0 | n/a | 0 |
| conjugation.js (`CONJ`) | 25 tables / 232 rows | id,t,rows present | 0 (ex checked where present) | 0 | 0 (id) | 0 |
| conjugation-ex.js (`CONJ_EX`) | 25 keys / 857 leaf examples | s,ko present per leaf | 0 | 0 | n/a | n/a |
| pos-verb.js (`POS_VERB`) | 9 | identifying field present | 0 (ex where present) | 0 | n/a | 0 |
| pos-fukushi.js (`POS_ADV`) | 20 | identifying field present | 0 | 0 | n/a | 0 |
| pos-josa.js (`POS_JOSA`) | 26 | identifying field present | 0 | 0 | n/a | 0 |
| pos-noun.js (`POS_NOUN`) | 12 | identifying field present | 0 | 0 | n/a | 0 |
| pos-other.js (`POS_OTHER`) | 17 | identifying field present | 0 | 0 | n/a | 0 |
| pos-words.js (`POS_WORDS`) | 724 | identifying field (w/t/head/rows) present | 0 | 0 | n/a | 0 |
| pos-keiyou-2.js (push into `POS_WORDS`) | 195 | identifying field present | 0 | 0 | n/a | 0 |
| pos-wasei.js (`POS_WASEI`) | 5 | identifying field present | 0 | 0 | n/a | 0 |
| curriculum/*.js | 236 files | static check: no empty `s`/`ko` | 0 | n/a (static) | n/a | n/a |

Notes:
- `pos-keiyou-2.js` uses `if(typeof POS_WORDS!=="undefined") POS_WORDS.push(...)` (push-style); validated by loading with pre-defined `POS_WORDS=[]`.
- `colloquial-2.js` appends to `SPOKEN`; validated in combined load.
- No load/parse errors for any scoped data file.

Verdict: **PASS**

## R3. D2 내용 품질 (명백한 FAIL만)
Checks: (a) `ko` contains JP/CN/Hanja => FAIL; (b) broken char (U+FFFD) => FAIL; (c) missing example in ex => FAIL; (d) desc/rule/mean/note placeholder-only => FAIL.

Findings (obvious):
- **FAIL (R3-a, ko CJK)** `conjugation.js` `CONJ[0]` id=`v-grp` (`동사 3그룹 구별`), `ex[0].ko`: `"帰る는 2그룹처럼 보이지만 帰ります나 帰れます가 아니다"` — Korean `ko` field contains Japanese kanji/kana (`帰る`, `帰ります`, `帰れます`). File: `j/2b10e90aebe237af55/data/conjugation.js` (around the `v-grp` entry ex[0]).

Non-FAIL observations (not counted as FAIL; rubric R3-a names `ko` specifically):
- `pos-verb.js` entries [0..2], `pos-josa.js` [7,23], `pos-noun.js` [6], `pos-other.js` [1] have Japanese script inside `mean` (Korean explanation) fields (e.g. `ます形・て形`, `する・くる`, `つまるところ`, `などに`). These are `mean`, not `ko`; not flagged as R3 FAIL under the rubric's stated `ko` criterion. Recorded for transparency only.

Other R3 checks:
- U+FFFD broken chars: 0 across scoped data files (including 236 curriculum files).
- Empty `s`/`ko` in examples: 0.
- Empty `s`/`ko` in curriculum JS (static): 0.
- Placeholder-only desc/mean/rule: 0.

Verdict: **FAIL** (1 obvious item)

## R4. D3 활용/연결 표 대표 커버
- conjugation.js: **25 tables, 232 rows** (confirmed by load).
- conjugation-ex.js: **25 keys, 857 leaf examples**. Every conj table id has a matching `CONJ_EX` key; for every table, `exRows == rows` and `leafEx > 0`.

| table id | rows | exRows | leafEx |
|---|---:|---:|---:|
| v-grp | 4 | 4 | 24 |
| v-g1 | 13 | 13 | 39 |
| v-g2 | 13 | 13 | 26 |
| v-g3 | 13 | 13 | 26 |
| v-onbin | 6 | 6 | 25 |
| v-jita | 20 | 20 | 60 |
| v-hojo | 11 | 11 | 44 |
| a-i | 10 | 10 | 20 |
| a-na | 10 | 10 | 20 |
| a-futsu | 4 | 4 | 16 |
| c-form | 8 | 8 | 52 |
| c-cond | 4 | 4 | 16 |
| c-juju | 3 | 3 | 15 |
| x-aux | 11 | 11 | 43 |
| k-tbl | 13 | 13 | 57 |
| k-baito | 8 | 8 | 24 |
| w-kosoado | 8 | 8 | 32 |
| w-counter | 11 | 11 | 58 |
| w-date | 7 | 7 | 45 |
| w-q | 10 | 10 | 37 |
| w-adv | 15 | 15 | 42 |
| w-cal-full | 7 | 7 | 31 |
| w-time-full | 5 | 5 | 35 |
| w-cnt-full | 12 | 12 | 99 |
| w-jukujikun | 6 | 6 | 58 |

- Missing table mapping in conjugation-ex: **0**.
- Row-level structural gap (exRows < rows): **0**.
- A furigana-aware token heuristic was attempted but discarded as unreliable for this markup; structural table/row alignment + non-empty leaf evidence used instead. No obvious uncovered row found.

Verdict: **PASS**

## R5. 커리큘럼/참조 무결성
- Command: `node tools/cur-validate.cjs` (cwd: `C:\Users\user\Downloads\japanese-pages`)
- Result:
  - `파일 236 / 소스 236 / 타겟 1405 / 항목 19683`
  - `target 참조 5302 / 고유 head 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `통과`
- Verdict: **PASS**

## Summary
| Item | Verdict | Evidence |
|---|---|---|
| R1 D1 정리 | PASS | `읽을거리|reportage|renderReport` grep: 0 matches across scope |
| R2 스키마/필수/빈예문 | PASS | All scoped data files loaded; required fields present; ex s/ko non-empty; no broken furigana; no dup keys (grammar.t/patterns.pat/expr.expr/conj.id); no empty desc |
| R3 내용 품질 | **FAIL** | `conjugation.js` `v-grp` ex[0].ko contains Japanese (`帰る/帰ります/帰れます`) — R3-a ko CJK |
| R4 활용/연결 표 | PASS | 25 tables / 232 rows; 25/25 conjugation-ex keys; exRows==rows for all; 857 leaf examples; 0 missing mapping |
| R5 커리큘럼/참조 | PASS | `node tools/cur-validate.cjs` => ERRORS 0, WARNS 0 |

VERDICT: FAIL(items: R3)
