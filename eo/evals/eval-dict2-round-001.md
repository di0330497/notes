# eval-dict2-round-001 (rubric-dict-v2)

- Date: 2026-12-29
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js` (8 files), `j/2b10e90aebe237af55/data/curriculum/*.js` (236 files), `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- Method: rubric read; scope grep; Node load+전수 점검 script (temp, read-only); `node tools/cur-validate.cjs`; index.html ref existence check.
- Note: 이전 결과 참고 없음. 명백한 FAIL만 FAIL.

## R1. D1 정리 (읽을거리/reportage/renderReport 잔존 참조)
- PASS
- Evidence: scope 전체에 대해 `읽을거리`, `reportage`, `renderReport` 단순 문자열 검색(Select-String -SimpleMatch) 결과 0건.
  - Checked: data 7종+pos-*.js(8)+curriculum/*.js(236)+index.html+js/app.js+js/ui.js

## R2. D2 데이터/형식 무결성 (7개 전체)
- FAIL
- Load/shape (Node eval load):
  - `grammar.js` GRAMMAR: 552 items OK
  - `patterns.js` PATS: 698 items OK
  - `expressions.js` EXPR: 604 items OK
  - `colloquial.js`+`colloquial-2.js` SPOKEN: 75 items OK (colloquial-2.js는 SPOKEN.push 구조)
  - `pitch.js` PITCH: 23 items OK
  - `conjugation.js` CONJ: 25 items OK
  - `conjugation-ex.js` CONJ_EX: 25 keys OK
  - `pos-noun.js` POS_NOUN: 12, `pos-verb.js` POS_VERB: 9, `pos-fukushi.js` POS_ADV: 20, `pos-josa.js` POS_JOSA: 26, `pos-other.js` POS_OTHER: 17, `pos-wasei.js` POS_WASEI: 5 (+pushed POS_WORDS 108), `pos-words.js`+`pos-keiyou-2.js` POS_WORDS: 919 total OK
- Required fields / empty ex s/ko / duplicate keys (checked): no obvious missing required fields found for grammar(t,lv,ex,s,ko), patterns(pat,lv,mean,ex), expr(expr,mean,ex), spoken(t,lv,ex/forms/rows/pairs/items), pitch(t,lv,rule/forms/ex/rows/pairs), conj(id,t,rows), pos table entries(t,rows), pos words(w,r,m,ex). No empty ex s/ko found. No duplicate keys found for grammar t / patterns pat / expr expr / conj id.
- Obvious FAIL (broken furigana/brace):
  1. `j/2b10e90aebe237af55/data/pos-wasei.js` (POS_WORDS.push block, 37th pushed word, w=`[乙女|おとめ]`) ex[0].s = `{[乙女|おとめ]}の[心|こころ]}は[複雑|ふくざつ]だ。` — extra `}` after `[心|こころ]` (brace imbalance: `}` closes with no matching `{`). Source confirms: `...}の[心|こころ]}は...` (should be `{[心|こころ]}` or equivalent balanced form).
- Non-FAIL note (false positive ruled out): pitch[10] t="확인·동의·재촉" ex[0].ko and pitch[15] t="놀람·의심·분노·애교" ex[0].ko contain fullwidth `？` inside quoted Japanese examples within Korean explanation text (e.g. `「あしただよね↑？」는 확인...`). This is quoted Japanese inside Korean explanation, not Japanese sentence replacing ko; not counted as FAIL.

## R3. D2 내용 오류 (명백한 것만)
- FAIL
- Broken char / broken furigana / ko Japanese residue (obvious): only the R2 brace issue above (pos-wasei pushed word `[乙女|おとめ]` ex[0]) is a clear structural break. No U+FFFD/control-char broken chars found by scan. No obvious ko-Japanese-sentence residue found (pitch `？` cases were quoted-example false positives).
- Empty description/note (explicit empty string):
  1. `pos-words.js` + `pos-keiyou-2.js` POS_WORDS entries: 447 / 919 entries have explicit `n:""` (empty note string). 472 have non-empty `n`, 0 missing `n`. Examples (all explicit empty `n`): `pos_words[2] w="かなり"`, `pos_words[6] w="わりと"`, `pos_words[7] w="比較的"`, `pos_words[8] w="相当"`, `pos_words[10] w="極めて"`. (Systematic: empty note field present but blank.)

## R4. D3 활용표 ↔ 예문 연결
- PASS
- Evidence (Node check over actual CONJ/CONJ_EX/CURRICULUM data):
  - Conjugation tables: 25. Total rows: 232.
  - CONJ_EX coverage: 232/232 rows have at least one non-null example cell with valid `{s,ko}` (noExRows=0).
  - Weak rows (no conj-ex example AND no curriculum text/target/point/tag mention heuristic): 0.
- Conclusion: 모든 활용행에 conj-ex 예문이 존재하여 대표 형태/문법의 명시적 예문 연결이 확인됨. curriculum 측 추가 매칭은 보조 확인이며, 약한 행(무예문+무언급) 0건.

## R5. 빌드/회귀/진입점
- PASS
- `node tools/cur-validate.cjs` (run in `C:\Users\user\Downloads\japanese-pages`):
  - `파일 236 / 단원 236 / 항목 1405 / 줄 19683`
  - `target 참조 5302 / 고유 키 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - 결과: `✅ 통과`
- index.html internal refs/js/css/data refs: 493 refs checked (query stripped), 0 missing.

## Summary
- R1 PASS / R2 FAIL / R3 FAIL / R4 PASS / R5 PASS
- Obvious FAIL items:
  - R2/R3: `data/pos-wasei.js` pushed POS_WORDS entry w=`[乙女|おとめ]` (37th pushed) ex[0].s has unbalanced `}` (`{[乙女|おとめ]}の[心|こころ]}は[複雑|ふくざつ]だ。`).
  - R3: `pos-words.js`+`pos-keiyou-2.js` 447/919 POS_WORDS entries have explicit empty `n:""` (note field blank).

VERDICT: FAIL(items: R2.pos-wasei-pushed[37]{w:[乙女|おとめ]}-unbalanced-brace, R3.pos-words-empty-note-n-447/919)