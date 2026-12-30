# eval-dict2-round-084

- 평가자: Evaluator (read-only)
- 루브릭: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 이전 결과 참고: 없음

## R1. D1 정리 — PASS
- 검사: `rg -n "읽을거리|reportage|renderReport"` (scope: 지정된 data 파일들 + curriculum + index.html + js/app.js + js/ui.js)
- 결과: 매치 0건 (exit code 1, 출력 없음)
- 근거: 잔존 참조 없음.

## R2. D2 구조/필드 무결성 — PASS
- 로드 방식: Node `vm`으로 각 데이터 파일을 로드해 전수 점검(브라우저 전역 `const` 구조 그대로 평가).
- 로드 결과/개수:
  - `grammar.js` GRAMMAR=552
  - `conjugation.js` CONJ=25
  - `conjugation-ex.js` CONJ_EX keys=25
  - `patterns.js` PATS=698
  - `colloquial.js` + `colloquial-2.js` (SPOKEN push) SPOKEN=75
  - `pitch.js` PITCH=23
  - `expressions.js` EXPR=604
  - pos-*: POS_NOUN=12, POS_VERB=9, POS_JOSA=26, POS_OTHER=17, POS_WASEI=5, POS_WORDS=1027 (총 1096)
  - curriculum/*.js 236개 파일, CURRICULUM 항목 1405, 로드 오류 0
- 필수 필드 점검(명백한 누락만 FAIL):
  - grammar: `t,lv,ex` 필수 + ex[].s/ko 비어있음 0
  - patterns: `pat,lv,mean,ex` 필수 + ex[].s/ko 비어있음 0
  - expressions: `expr,mean,ex` 필수 + ex[].s/ko 비어있음 0
  - spoken(colloquial): `t,lv` 필수 + `ex or forms` 존재 확인 + ex[].s/ko 비어있음 0
  - pitch: `t,lv` 필수 + `rule/forms/ex` 존재 확인 + ex[].s/ko 비어있음 0
  - conjugation: `id,t,rows` 필수
  - pos-*: 식별자(w/t/head/id/pat/expr 중 하나) 존재 확인, ex 있는 경우 ex[].s/ko 비어있음 0
- 중복 키: grammar.t / patterns.pat / expressions.expr / conjugation.id 중복 0
- 근거: R2 명백한 FAIL 0건.

## R3. D2 내용 오류 — FAIL
- 검사: 깨진 문자(U+FFFD/제어문자/깨진 surrogate), ko의 일본어/CJK 잔존(U+3040-30FF,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF), 빈 desc/rule/mean/note, ex.s 후리가나 괄호 불균형/빈 토큰/비가나 reading 패턴.
- 데이터 파일(grammar/conjugation/conjugation-ex/patterns/colloquial/colloquial-2/pitch/expressions/pos-*) 결과:
  - FAIL 1건 (명백): `conjugation.js` `id=v-grp`, `t="動詞 3グループ 見分け"` (CONJ[0]) 의 `ex[0].ko`에 일본어/한자 잔존.
    - 위치: `j/2b10e90aebe237af55/data/conjugation.js` CONJ[0] (`id=v-grp`) `ex[0]`
    - s: `[知|し]らなかった。カレンダーに入れておくね。`
    - ko: `'帰る'는 2그룹처럼 보이지만 '帰ります'가 맞다. '帰れます'가 아니다` (ko 내 한자 `帰` 등 CJK 문자 포함)
- curriculum 추가 점검(범위에 curriculum 포함되어 확인):
  - CJK_IN_KO 204건 발견 (curriculum lines[].ko 내 한자/CJK 문자). 대표 예:
    - `cur-076` line 4 ko: CJK U+9BD2 포함 (`"좋네요. 그걸로 할게요. 임(과장)님이라고 하나요?"` 텍스트 내 한자 문자 존재)
    - `cur-100` line 2 ko: CJK U+5869 포함 (`"아, 보고 싶다. 그러고 보니 마코토씨 알아? 그 사람인데."` 문맥의 한자 문자 존재)
    - `cur-255` line 2 ko: CJK U+59DA(姚) 포함 (`"봤어요. 아, 맞다. 저기에 姚라는 한자가 보이는데, 이름이다 보니 알 수 있을까 봐요."`)
    - `cur-275` line 6 ko: CJK U+5C71(山) 포함 (`"읽을 수 있어. 小山은 '코야마'랑 '오야마'죠."`)
    - `cur-368` line 0 ko: CJK U+5141(允) 포함 (이름 한자 설명 문맥)
  - 비고: curriculum 쪽 다수는 이름/한자 설명 문맥이지만, 루브릭 R3은 "ko에 일본어/중국어/깨진 문자가 있으면 명백한 FAIL 0"으로 규정.
- 깨진 문자/빈 desc·rule·mean·note/깨진 후리가나: 지정 데이터 파일에서 명백한 FAIL 0건.

## R4. D3 활용/교재 연결 — PASS
- conjugation 구조: 25표, 총 232행 (각 표 rows 수 합계 = 232, 표별 exCells 수 = rows 수 일치).
  - v-grp 4, v-g1 13, v-g2 13, v-g3 13, v-onbin 6, v-jita 20, v-hojo 11, a-i 10, a-na 10, a-futsu 4, c-form 8, c-cond 4, c-juju 3, x-aux 11, k-tbl 13, k-baito 8, w-kosoado 8, w-counter 11, w-date 7, w-q 10, w-adv 15, w-cal-full 7, w-time-full 5, w-cnt-full 12, w-jukujikun 6
- conjugation-ex 명시 존재 점검: 232/232 행에 대해 비어있지 않은 exCell 존재(누락/빈 셀 0). 따라서 각 행의 대표 형태/문법은 conjugation-ex에 명시적으로 존재.
- curriculum 빈 항목 점검: 1405개 항목 중 title/lines 없는 빈 항목 0. (관찰: targets가 빈 배열/undefined인 항목 70개 존재 예: `cur-427` targets=[], `cur-2001` targets=undefined; 단 lines/points/tags 등 콘텐츠는 존재하며 cur-validate PASS이므로 "빈 curriculum 항목 자체" FAIL로 판단하지 않음)
- 근거: 약한 행(대표 형태/문법 미존재) 0건.

## R5. 엔진/렌더 무결성 — PASS
- `node tools/cur-validate.cjs` 실행 결과:
  - `=== 커리큘럼 검증 ===`
  - `파일 236 / 항목 236 / 유닛 1405 / 줄 19683`
  - `target 참조 5302 / 고유 항목 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `✅ 통과`
- `j/2b10e90aebe237af55/index.html` 스크립트 참조 점검: 총 490개 src 참조, 쿼리스트링 제거 후 로컬 파일 기준 누락 0.

## 종합
- R1 PASS
- R2 PASS
- R3 FAIL (명백한 ko 내 CJK/일본어 잔존: conjugation.js v-grp ex[0].ko + curriculum 다수 ko 라인)
- R4 PASS
- R5 PASS

VERDICT: FAIL(items: R3-ko-cjk-residue-conjugation-v-grp-ex0, R3-ko-cjk-residue-curriculum-204-lines)
