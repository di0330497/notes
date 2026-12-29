# eval-dict2 round-033

- Date: 2026-04-16
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`

## R1. D1 정리 (읽을거리/reportage/renderReport 잔존 참조)

- 검사: scope 전체에 대해 `reportage|renderReport|읽을거리` grep.
- 결과: 매치 0건.
- 판정: **PASS**

## R2. D2 스키마/필수 필드 (7개 축)

Node(vm)로 각 데이터 파일을 로드해 구조/필수필드/빈 예문/중복키를 점검.

| 파일/축 | 로드 | 건수 | 필수필드/빈 ex/중복키 |
|---|---:|---:|---|
| grammar.js (`GRAMMAR`) | OK | 552 | 필수필드(t,lv,ex) OK, 빈 ex.s/ko 0, 중복 t 0 |
| patterns.js (`PATS`) | OK | 698 | 필수필드(pat,lv,mean,ex) OK, 빈 ex.s/ko 0, 중복 pat 0 |
| expressions.js (`EXPR`) | OK | 604 | 필수필드(expr,mean,ex) OK, 빈 ex.s/ko 0, 중복 expr 0 |
| colloquial.js+colloquial-2.js (`SPOKEN`) | OK | 75 | 필수필드(t,lv,ex or forms) OK, 빈 ex/forms 0 |
| pitch.js (`PITCH`) | OK | 23 | 필수필드(t,lv,rule/forms/ex) OK, 빈 ex 0 |
| conjugation.js (`CONJ`) | OK | 25 | 필수필드(id,t,rows) OK, 빈 rows 0, 중복 id 0 |
| conjugation-ex.js (`CONJ_EX`) | OK | 25 keys | 키 구조 OK. 셀 형식은 배열[{s,ko}] 또는 단일 객체{s,ko} 혼용(정상 데이터 형태). 빈 s/ko 0 |
| pos-*.js (POS_ADV/JOSA/NOUN/OTHER/VERB/WASEI/WORDS) | OK | 20/26/12/17/9/5/724 | 기본키(w/t/head 등) 존재, 빈 ex.s/ko 0 |
| curriculum/*.js (`CURRICULUM`) | OK | 1405 | id 누락 0, 중복 id 0, 빈 line.s/ko 0 |

참고(비FAIL): pos-keiyou-2.js는 `POS_WORDS.push(...)`를 사용하므로 pos-words.js 이후 로드가 필요하며, 실제 `index.html` 로드 순서(942: pos-words.js → 943: pos-keiyou-2.js)는 정상. 알파벳 순서 단독 로드 시에만 ReferenceError가 나며 데이터 자체 결함은 아님.

판정: **PASS** (명백한 필수필드 누락/빈 예문/중복키 없음)

## R3. D2 깨진 문자열 (명백한 FAIL만)

점검: 깨진 문자(U+FFFD/제어문자), 깨진 후리가나(`[...]` 불일치/표기·읽기 오류/stray `|`), ko 일본어잔존.

명백한 FAIL:

1. `j/2b10e90aebe237af55/data/pitch.js` — `PITCH[15]` (t="뉘앙스·의문·감정·당황") `ex[0].s`
   - `[폭|ほば]` : 후리가나 표기측이 일본어가 아닌 한글 '폭'(U+D3ED). 실제 문맥은 "같은 「ね？」도 ..."인데 표기가 깨져 한글 문자로 치환됨. (코드포인트 확인)
2. `j/2b10e90aebe237af55/data/pitch.js` — `PITCH[19]` (t="자기 점검 체크리스트") `ex[0].s`
   - `[분|ぶん]` 표기측이 한글 '분'(U+BD84), `[나|とな]` 표기측이 한글 '나'(U+B098) 등 복수 토큰의 표기측이 일본어가 아닌 한글로 치환됨. 또한 `[?...]` 형태의 불완전/깨진 후리가나 토큰이 섞여 있음(괄호/표기 구조 손상).
3. `j/2b10e90aebe237af55/data/pitch.js` — `PITCH[20]` (t="외래어의 악센트") `ex[0].s`
   - `[本語|ほんご]`의 표기측 선두가 한글 '本'이 아닌 깨진 조합(표기측이 일본어 한자 '本'이 아니라 한글 '본'(U+BCF8) 등으로 치환), `[어|ごん]` 표기측 한글 '어'(U+C5B4), `[르|が]` 표기측 한글 '르'(U+B974) 등 복수 토큰이 동일하게 손상. 후리가나 구조가 전반적으로 깨짐.
4. `j/2b10e90aebe237af55/data/pos-fukushi.js` — `POS_ADV[5]` (t="판단 · 추량 부사") `ex[0].s`
   - 유효하지 않은 stray `|` 존재(유효한 `[x|y]` 제거 후에도 `|` 잔존, pipe 5개). 후리가나 마크업 깨짐.
5. `j/2b10e90aebe237af55/data/pos-fukushi.js` — `POS_ADV[6]` (t="상태 부사(擬態語系)") `ex[0].s`
   - 유효하지 않은 stray `|` 존재(유효한 `[x|y]` 제거 후에도 `|` 잔존, pipe 5개). 후리가나 마크업 깨짐.
6. `j/2b10e90aebe237af55/data/pos-wasei.js` — `POS_WASEI[0]` ex[0].s
   - 깨진 후리가나 토큰 2개: `[?|???]` (left=U+003F, right=U+003F,U+003F,U+003F), `[??|???]` (left=U+003F,U+003F, right=U+003F,U+003F,U+003F). 리터럴 `?` 문자로 치환된 명백한 데이터 손상.
7. `j/2b10e90aebe237af55/data/pos-wasei.js` — `POS_WASEI[1]` ex[0].s
   - 깨진 후리가나 토큰 3개: `[??|?????]`, `[??|???]`, `[??|????]` (모두 left/right가 리터럴 `?` U+003F).
8. `j/2b10e90aebe237af55/data/pos-wasei.js` — `POS_WASEI[2]` ex[0].s
   - 깨진 후리가나 토큰 2개: `[??|??]`, `[??|???]` (리터럴 `?`).
9. `j/2b10e90aebe237af55/data/pos-wasei.js` — `POS_WASEI[3]` ex[0].s
   - 깨진 후리가나 토큰 3개: `[??|??]`, `[???|????]`, `[??|?????]` (리터럴 `?`).
10. `j/2b10e90aebe237af55/data/pos-wasei.js` — `POS_WASEI[4]` ex[0].s
    - 깨진 후리가나 토큰 3개: `[??|???]`, `[?|?]`, `[??|???]` (리터럴 `?`).

비FAIL(검토했으나 보류): curriculum `ko` 필드에서 일본어가 괄호/인용으로 함께 표기된 사례 52건(예: `cur-382 line 4`, `cur-543 line 4`, `cur-1039 line 9` 등)은 일본어 학습 설명의 의도적 병기(원어 제시)로 판단되어 "명백한 FAIL"에서 제외.

판정: **FAIL** (깨진 후리가나/깨진 문자 — pitch.js 3건, pos-fukushi.js 2건, pos-wasei.js 5개 항목 13토큰)

## R4. D3 활용/교재 연결

- conjugation 테이블: 25개, 총 행: 232개.
- conjugation-ex 키: 25개(테이블 id와 1:1 대응), 모든 행에 예문 셀 존재(232/232 rows covered).
- 표별 커버리지: v-grp 4/4, v-g1 13/13, v-g2 13/13, v-g3 13/13, v-onbin 6/6, v-jita 20/20, v-hojo 11/11, a-i 10/10, a-na 10/10, a-futsu 4/4, c-form 8/8, c-cond 4/4, c-juju 3/3, x-aux 11/11, k-tbl 13/13, k-baito 8/8, w-kosoado 8/8, w-counter 11/11, w-date 7/7, w-q 10/10, w-adv 15/15, w-cal-full 7/7, w-time-full 5/5, w-cnt-full 12/12, w-jukujikun 6/6.
- 모든 행이 conjugation-ex에서 명시적 예문으로 커버됨(약한 행 없음).

판정: **PASS**

## R5. 유효성/연결 상태

- `node tools/cur-validate.cjs` 실행 결과: `파일 236 / 단원 236 / 항목 1405 / 줄 19683 / target 참조 5302 / 고유 키 2948 / ERRORS 0 / WARNS 0 / ✅ 통과`
- `j/2b10e90aebe237af55/index.html` 로드 확인:
  - 데이터 JS: grammar.js, conjugation.js, conjugation-ex.js, patterns.js, colloquial.js, colloquial-2.js, pitch.js, expressions.js, pos-josa/fukushi/other/verb/noun/words/keiyou-2/wasei.js 모두 `<script src=...>`로 로드됨.
  - 앱 JS: `js/app.js`, `js/ui.js` 로드됨.
  - curriculum: `data/curriculum/00-manifest.js` 및 `cur-*.js`/`sub-*.js`/`ret-*.js` 로드됨.

판정: **PASS**

## Summary

- R1: PASS
- R2: PASS
- R3: FAIL (명백한 깨진 후리가나/깨진 문자: pitch.js 3 entries, pos-fukushi.js 2 entries, pos-wasei.js 5 entries/13 tokens)
- R4: PASS
- R5: PASS

VERDICT: FAIL(items: R3.pitch.js:PITCH[15,19,20].ex[0].s broken-furigana, R3.pos-fukushi.js:POS_ADV[5,6].ex[0].s stray-pipe, R3.pos-wasei.js:POS_WASEI[0-4].ex[0].s broken-furigana-literal-question-marks)
