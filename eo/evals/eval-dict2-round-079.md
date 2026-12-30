# eval-dict2 round-079

- Date: 2026-12-30
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope (rubric): `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial*.js,pitch*.js,expressions.js,pos-*.js}` + `curriculum/*.js` + `index/ui/app`
- Scope (actual checked): `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-noun.js`, `pos-verb.js`, `pos-fukushi.js`, `pos-josa.js`, `pos-keiyou-2.js`, `pos-other.js`, `pos-wasei.js`, `pos-words.js`, `j/2b10e90aebe237af55/data/curriculum/*.js` (236 files), `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Note: `pitch*.js` in scope matches only `pitch.js` (no other pitch files present). `colloquial*.js` matches `colloquial.js`, `colloquial-2.js`.

## R1. D1 제거
- Command: `Select-String -Path index.html,js/app.js,js/ui.js,data/*.js,data/curriculum/*.js -Pattern "reportage|renderReport|readables|DIALOGUE_READABLES"`
- Result: **0 matches**.
- Verdict: **PASS**

## R2. D2 스키마/필수 필드 (7개 축)
Method: Node `vm` load (shared context for dependency order: colloquial -> colloquial-2, pos-words -> pos-keiyou-2, conjugation -> conjugation-ex). Checked load success, required fields, empty ex s/ko, duplicate keys.

| File | Load | Count | Required fields | Empty ex s/ko | Duplicates | Verdict |
|---|---:|---:|---|---|---|---|
| `grammar.js` | OK | 552 | `t,lv,ex` present on all; ex items require `s,ko` | 0 | `t` duplicates 0 | PASS |
| `patterns.js` | OK | 698 | `pat,lv,mean,ex` present | 0 | `pat` duplicates 0 | PASS |
| `expressions.js` | OK | 604 | `expr,mean,ex` present | 0 | `expr` duplicates 0 | PASS |
| `conjugation.js` | OK | 25 tables | `id,t,rows` present | top-level `ex` checked: 0 empty | `id` duplicates 0 | PASS |
| `conjugation-ex.js` | OK | 25 keys (matches CONJ ids) | rows/cells structure valid; ex cells require `s,ko` | 0 | n/a | PASS |
| `colloquial.js` | OK | 61 | `t,lv,(ex or forms)` present | 0 | n/a | PASS |
| `colloquial-2.js` | OK (extends SPOKEN) | +14 (total SPOKEN 75) | `t,lv,(ex or forms)` present | 0 | n/a | PASS |
| `pitch.js` | OK | 23 | `t,lv,(rule/forms/ex)` present | 0 | n/a | PASS |
| `pos-noun.js` | OK | 12 (POS_NOUN) | `w/t/head` 최소 1개 present | 0 ex arrays checked | n/a | PASS |
| `pos-verb.js` | OK | 9 (POS_VERB) | `w/t/head` 최소 1개 present | 0 | n/a | PASS |
| `pos-fukushi.js` | OK | 20 (POS_ADV) | `w/t/head` 최소 1개 present | 0 | n/a | PASS |
| `pos-josa.js` | OK | 26 (POS_JOSA) | `w/t/head` 최소 1개 present | 0 | n/a | PASS |
| `pos-keiyou-2.js` | OK (pushes POS_WORDS) | (extends POS_WORDS) | rows/desc checked | 0 | n/a | PASS |
| `pos-other.js` | OK | 17 (POS_OTHER) | `w/t/head` 최소 1개 present | 0 | n/a | PASS |
| `pos-wasei.js` | OK | 5 (POS_WASEI) | `w/t/head` 최소 1개 present | 0 | n/a | PASS |
| `pos-words.js` | OK | 919 (POS_WORDS, incl. keiyou-2 push) | `w/t/head` 최소 1개 present | 0 | n/a | PASS |
| `curriculum/*.js` | OK | 236 files / 1405 units loaded individually | load-only sanity (structure validated by R5) | n/a | n/a | PASS |

- Verdict: **PASS**

## R3. D2 내용 품질 (명백한 오류)
Checks: broken chars (`U+FFFD` / control chars), furigana bracket balance (`[]`, `{}`) and empty tokens, placeholder desc/rule/mean, ko Japanese residue (`[\u3040-\u30ff\u3400-\u9fff...]`) in ex.ko.

| Check | Result | Evidence |
|---|---|---|
| 깨진 문자(U+FFFD/제어문자) | 0 | Node scan across all scoped data files: 0 |
| 깨진 후리가나(괄호 불균형/빈 토큰) | 0 | Balanced `[]`/`{}` scan over all ex.s + empty-token check: 0 |
| 빈 설명/플레이스홀더(`...`/`…`) | 0 | desc/rule/mean placeholder check: 0 |
| ko 일본어/한자/가나 잔존 | **1 FAIL** | `j/2b10e90aebe237af55/data/conjugation.js:41` (`conj[0] id=v-grp`, ex[0]). `s`: `"[帰|かえ]るは2グループっぽいけど{[帰|かえ]ります}。[帰|かえ]れますじゃなくて。"` `ko`: `"帰る는 2그룹처럼 보이지만 帰ります다. 帰れます가 아니고."` — ko field contains Japanese kanji/kana (`帰る`, `帰ります`, `帰れます`) mixed into Korean explanation. |

- Verdict: **FAIL** (1 obvious case)

## R4. D3 활용표 × 학습 연결
- conjugation.js: **25 tables / 232 rows** (matches rubric).
- conjugation-ex.js: **25 keys**, all matching CONJ ids. Per-table covered rows (row has any non-null ex cell) == table row count for all 25 tables:
  - `v-grp` 4/4, `v-g1` 13/13, `v-g2` 13/13, `v-g3` 13/13, `v-onbin` 6/6, `v-jita` 20/20, `v-hojo` 11/11, `a-i` 10/10, `a-na` 10/10, `a-futsu` 4/4, `c-form` 8/8, `c-cond` 4/4, `c-juju` 3/3, `x-aux` 11/11, `k-tbl` 13/13, `k-baito` 8/8, `w-kosoado` 8/8, `w-counter` 11/11, `w-date` 7/7, `w-q` 10/10, `w-adv` 15/15, `w-cal-full` 7/7, `w-time-full` 5/5, `w-cnt-full` 12/12, `w-jukujikun` 6/6.
- Every row has an explicit example presence in conjugation-ex (s/ko validated, no empty). This satisfies rubric condition "curriculum(... ) 또는 conjugation-ex 내에 명시적으로 존재하는지" for all rows.
- Weak/uncovered rows: **0**.
- Verdict: **PASS**

## R5. 커리큘럼/참조 무결성
- Command: `node tools/cur-validate.cjs` (cwd: `C:\Users\user\Downloads\japanese-pages`)
- Output:
  - `파일 236 / 유닛 236 / 대사 1405 / 줄 19683`
  - `target 참조 5302 / 고유 key 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `통과`
- Verdict: **PASS**

## Summary

| Item | Verdict | Evidence |
|---|---|---|
| R1 D1 제거 | PASS | reportage/renderReport/readables/DIALOGUE_READABLES = 0 matches in scope |
| R2 D2 스키마/필수필드 | PASS | all 16 data files + 236 curriculum files load; required fields present; empty ex 0; dup keys 0 (grammar.t/patterns.pat/expr.expr/conj.id) |
| R3 D2 내용 품질 | FAIL | conjugation.js:41 conj[0] v-grp ex[0] ko contains Japanese residue (`帰る/帰ります/帰れます`) |
| R4 D3 활용표×학습 연결 | PASS | 25 tables / 232 rows; conjugation-ex covers 232/232 rows (all non-null ex cells) |
| R5 커리큘럼/참조 무결성 | PASS | `node tools/cur-validate.cjs` => ERRORS 0, WARNS 0 |

VERDICT: FAIL(items: R3-ko-japanese-residue conjugation.js:41 conj[0] id=v-grp ex[0].ko)
