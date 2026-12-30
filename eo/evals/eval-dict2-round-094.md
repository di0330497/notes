# eval-dict2 round-094

- Date: 2026-12-30
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: ripgrep for R1; Node `vm` independent-load + structural scan for R2/R3/R4; `node tools/cur-validate.cjs` + index.html script-ref existence check for R5. Temp scripts used only under `C:\Users\user\AppData\Local\Temp\opencode\` (no project files modified).

## R1. D1 잔재 제거 — PASS

- Command: `Select-String -Path <all scoped files> -Pattern '읽을거리|reportage|renderReport' -SimpleMatch`
- Result: 0 matches across index.html, app.js, ui.js, data files, pos-*.js, curriculum/*.js.
- Evidence: no output (exit 0) for all scoped groups.

## R2. D2 데이터/형식 무결성 (독립 로드/필수필드/빈예문/깨진 후리가나/중복키/빈 설명) — FAIL

### Load / counts (independent `vm` load, syntax)
| File | Var | Count | Load/Syntax | Missing req | Empty ex s/ko | Dup key | Empty desc | Broken furigana | Broken char/blob |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| grammar.js | GRAMMAR | 552 | OK | 0 | 0 | 0 (t) | 0 | 0 | 0 |
| patterns.js | PATS | 698 | OK | 0 | 0 | 0 (pat) | - | 0 | 0 |
| expressions.js | EXPR | 604 | OK | 0 | 0 | 0 (expr) | - | 0 | 0 |
| colloquial.js | SPOKEN | 61 | OK | 0 | 0 | 0 (t) | 0 | 0 | 0 |
| colloquial-2.js | SPOKEN (append) | +14 (combined 75) | Syntax OK (`node --check`); runtime standalone throws `ReferenceError: SPOKEN is not defined` (append-patch by design) | 0 | 0 | 0 | 0 | 0 | 0 |
| pitch.js | PITCH | 23 | OK | 0 | 0 | 0 (t) | 0 | 0 | 0 |
| conjugation.js | CONJ | 25 (232 rows) | OK | 0 | 0 | 0 (id) | 0 | 0 | 0 |
| pos-noun.js | POS_NOUN | 12 | OK | 0 | 0 | 0 (id) | 0 | 0 | 0 |
| pos-verb.js | POS_VERB | 9 | OK | 0 | 0 | 0 (id) | 0 | 0 | 0 |
| pos-fukushi.js | POS_ADV | 20 | OK | 0 | 0 | 0 (id) | 0 | 0 | 0 |
| pos-josa.js | POS_JOSA | 26 | OK | 0 | 0 | 0 (id) | 0 | 0 | 0 |
| pos-keiyou-2.js | POS_WORDS (append) | +195 (combined 919) | Syntax OK (`node --check`); runtime standalone throws `ReferenceError: POS_WORDS is not defined` at line 61 (unguarded push; append-patch) | 0 | 0 | 0 | 0 | 0 | 0 |
| pos-other.js | POS_OTHER | 17 | OK | 0 | 0 | 0 (id) | 0 | 0 | 0 |
| pos-wasei.js | POS_WASEI | 5 | OK | 0 | 0 | 0 (id) | 0 | **5 (all ex)** | **10 (qmark corruption)** |
| pos-words.js | POS_WORDS | 724 | OK | 0 | 0 | 0 (id) | 0 | 0 | 0 |

### FAIL evidence (R2 broken furigana / corrupted ex)
- `j/2b10e90aebe237af55/data/pos-wasei.js` — all 5 entries have broken furigana and corrupted example strings (every kanji/kana/Korean char replaced by literal `?` U+003F):
  - `[0] id=ws-seikatsu` ex[0].s = `"[?|???]?[??|???]???????"` (furigana left/right sides are `?`, not kanji/kana) ; ex[0].ko = `"? ??? ????"`
  - `[1] id=ws-mono` ex[0].s = `"[??|?????]?[??|???]?[??|????]????"` ; ex[0].ko = `"?? ??? ?????."`
  - `[2] id=ws-jukuji` ex[0].s = `"[??|??]?[??|???]????????"` ; ex[0].ko = `"?? ?? ??? ??????."`
  - `[3] id=ws-ateji` ex[0].s = `"[??|??]?[???|????]?[??|?????]?????"` ; ex[0].ko = `"??? ???? ?????."`
  - `[4] id=ws-doon` ex[0].s = `"[??|???]?[?|?]??[??|???]??????"` ; ex[0].ko = `"??? ?? ??? ???."`
- Rows in pos-wasei.js appear intact (e.g. row 0 starts `[具合|ぐあい]`, `ぐあい`, ...); corruption is concentrated in ex.s/ex.ko for all entries.

### Non-FAIL observation
- `colloquial-2.js` / `pos-keiyou-2.js` are append patches (not standalone data containers). `node --check` passes for both; runtime standalone load fails due to missing base var (by design / known pattern). Not counted as syntax-load FAIL under R2's stated "(문법 오류 0)" criterion, but noted.

## R3. D2 깨진 문자/일본어 잔존/비정상 제어문자 — FAIL

- Broken/corrupted content (obvious): `pos-wasei.js` entries ws-seikatsu/ws-mono/ws-jukuji/ws-ateji/ws-doon (all 5/5) — ex.s and ex.ko are `?`-replacement garbage (U+003F sequences), not valid Japanese/Korean text. See R2 evidence.
- U+FFFD replacement char: none found in scoped data files.
- Control chars (`\x00-\x08\x0B\x0C\x0E-\x1F`): none found.
- `ko` Japanese kana residue scan: no suspicious kana residue found in `ex.ko` fields of scoped files (grammar/patterns/expressions/colloquial/colloquial-2/pitch/pos-* scanned).
- Legit punctuation `?` (not corruption): `grammar.js[121].desc` contains `~じゃない?` / `~잖아요?` (intentional question punctuation in explanation); `conjugation.js[6].rows[7][3]` = `～てくんない?`; `pos-words.js[696].n` = `식당에서는 「ご[注文|ちゅうもん]は?」로 묻는다`. These are normal.

## R4. D3 활용/연결 커버리지 — PASS

- `conjugation.js`: 25 tables, 232 rows total (matches rubric "25표 232행").
- `conjugation-ex.js` (CONJ_EX): 25 keys, exact 1:1 match to all CONJ ids. No missing table.
- Per-table coverage (non-empty example cells / sample count): v-grp 4/4 rows 24 ex; v-g1 13/13 39 cells; v-g2 13/13 26; v-g3 13/13 26; v-onbin 6/6 18 cells/12 ex; v-jita 20/20 40; v-hojo 11/11 27/4; a-i 10/10 20; a-na 10/10 18/4; a-futsu 4/4 16; c-form 8/8 8/52; c-cond 4/4 4; c-juju 3/3 7/2; x-aux 11/11 22/27; k-tbl 13/13 49/18; k-baito 8/8 16/2; w-kosoado 8/8 32; w-counter 11/11 55/6; w-date 7/7 7/45; w-q 10/10 20/31; w-adv 15/15 15/6; w-cal-full 7/7 7/31; w-time-full 5/5 10/35; w-cnt-full 12/12 24/98; w-jukujikun 6/6 6/58.
- Weak/missing table coverage: none.

## R5. 커리큘럼/빌드 무결성 — PASS

- `node tools/cur-validate.cjs` (cwd `C:\Users\user\Downloads\japanese-pages`):
  - `FILES 236 / UNITS 236 / STEPS 1405 / ITEMS 19683`
  - `target refs 5302 / unique targets 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - Result: `✅ 통과`
- `j/2b10e90aebe237af55/index.html` script refs: 490 local script refs, 0 missing files (resolved with query-string stripped). Includes `js/app.js?v=...` and `js/ui.js?v=...` (both exist).

## Summary

| Item | Verdict | Key evidence |
|---|---|---|
| R1 잔재 제거 | PASS | 0 matches for 읽을거리/reportage/renderReport in scope |
| R2 데이터/형식 무결성 | **FAIL** | pos-wasei.js: 5/5 ex broken furigana + corrupted s/ko (`?` U+003F replacement) |
| R3 깨진 문자/일본어 잔존 | **FAIL** | pos-wasei.js: 10 corrupted fields (5 ex.s + 5 ex.ko), all entries affected |
| R4 활용/연결 커버리지 | PASS | 25/25 conj tables covered in conjugation-ex.js, 232 rows total, no weak table |
| R5 커리큘럼/빌드 무결성 | PASS | cur-validate ERRORS 0/WARNS 0; index 490 refs all exist |

VERDICT: FAIL(items: R2.pos-wasei-broken-furigana-corrupted-examples, R3.pos-wasei-questionmark-corrupted-s-ko)
