# eval-dict2 round-041

- 대상: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`
- 루브릭: `eo/rubrics/rubric-dict-v2.md`
- 방식: 읽기 전용 점검 (Node 로드/필드 검사 + grep + cur-validate 실행)

## R1. D1 잔재
- 검사: scope 전체에서 `읽을거리|reportage|renderReport` grep.
- 결과: 매치 0건.
- 판정: **PASS**

## R2. D2 스키마/필수필드 (7개 카테고리)
- 로드/스키마 확인:
  - `grammar.js` `GRAMMAR` array(552) — `t,lv,ex` 존재 확인, ex 항목 `s/ko` 비어있음 0.
  - `patterns.js` `PATS` array(698) — `pat,lv,mean,ex` 존재, ex `s/ko` 비어있음 0.
  - `expressions.js` `EXPR` array(604) — `expr,mean,ex` 존재, ex `s/ko` 비어있음 0.
  - `colloquial.js + colloquial-2.js` `SPOKEN` array(75 top-level) — `t/lv` 및 `ex/forms` 존재 확인.
  - `pitch.js` `PITCH` array(23) — `t,lv` 및 `rule/forms/ex` 존재 확인.
  - `conjugation.js` `CONJ` array(25 tables, 232 rows) — `id,t,rows` 존재, id 중복 0.
  - `pos-*.js` 8파일 로드 확인: `pos-fukushi.js` POS_ADV(20), `pos-josa.js` POS_JOSA(26), `pos-keiyou-2.js` POS_WORDS 패치(+195), `pos-noun.js` POS_NOUN(12), `pos-other.js` POS_OTHER(17), `pos-verb.js` POS_VERB(9), `pos-wasei.js` POS_WASEI(5), `pos-words.js` POS_WORDS(724). 식별필드(w/t/head/id 등) 및 ex 구조 확인.
- 중복키 점검: grammar `t`, patterns `pat`, expr `expr`, conj `id` 중복 0.
- 명백한 스키마 누락/빈 ex/빈 s|ko: 없음(아래 R3의 깨진 데이터 1건은 데이터 파손으로 별도 기재).
- 판정: **PASS** (명백한 필수필드 누락 없음)

## R3. D2 데이터 무결성 (깨진 문자/잔존/혼입)
- 깨진 문자/모지바케 토큰 스캔(스코프 데이터 파일): `conjugation.js`, `pitch.js`, `pos-keiyou-2.js`, `pos-wasei.js`에서 `???`/`[?]` 계열 깨진 토큰 확인. 그 외 grammar/patterns/expressions/colloquial/colloquial-2/conjugation-ex/나머지 pos 파일에서는 해당 패턴 0.
- 명백한 FAIL 사례:
  1. `pitch.js` (PITCH) `s`(일본어 예문 필드)에 한글 설명 혼입 (R3 "각 ex의 일본어 쪽에 한글이 섞인 행"):
     - idx=6 `t="복합어의 액센트 원리"` ex[0].s = `"[複合語|ふくごうご]は「앞 + 뒤」를 따로 읽고, ..."`
     - idx=7 `t="동사·형용사 활용과 액센트"` ex[0].s = `"활용형마다 H/L을 따로 외우기보다, ..."`
     - idx=9 `t="의문문 — 끝 상승"` ex[0].s = `"예/아니오 질문은 끝을 올리고, ..."`
     - idx=11 `t="열거·나열"` ex[0].s = `"「[本|ほん]も[読|よ]むし、...」は、각 항목을 같은 높이로 유지한다."`
     - idx=14 `t="말끝 흐리기·완곡"` ex[0].s = `"「[少し|すこし]お[時間|じかん]いいですか…↑」は、올린 채 멈춰 ..."`
  2. `pitch.js` (PITCH) ex `s/ko` 깨진 문자(모지바케/`?` 치환):
     - idx=15 `t="놀람·의심·분노·애교"` ex[0].s / ex[0].ko 깨짐 (`[?|??]...` / `?? '??'? ...`)
     - idx=19 `t="자기 점검 체크리스트"` ex[0].s / ex[0].ko 깨짐
     - idx=20 `t="외래어의 액센트"` ex[0].s / ex[0].ko 깨짐
  3. `conjugation.js` `CONJ` table `w-jukujikun` (`숙자훈(熟字訓) · 아테지(当て字) 필수 60선 총람`) `forms` 깨진 항목 2개:
     - `"{[??|???]}"`
     - `"{[??|??]}"`
  4. `pos-wasei.js` `POS_WASEI` 5개 항목 전부 ex[0].s / ex[0].ko 깨진 문자:
     - w=`"몸과 마음 — 具合 · 都合 · 遠慮 · 迷惑"` ex[0].s=`"[?|???]?[??|???]???????"`, ko=`"? ??? ????"`
     - w=`"사물과 자리 — 台所 · 蛇口 · 引き出し"` ex[0].s/ko 깨짐
     - w=`"숙자훈 — 글자와 읽기가 따로 노는 말"` ex[0].s/ko 깨짐
     - w=`"아테지 — 뜻을 버리고 소리만 빌린 말"` ex[0].s/ko 깨짐
     - w=`"동형이의 — 한자는 같은데 뜻이 다르다"` ex[0].s/ko 깨짐
  5. `pos-keiyou-2.js` POS_WORDS 패치 항목 1개 완전 파손 (w/r/m/ex.s/ex.ko 모두 깨짐):
     - w=`"?????"`, r=`"??????"`, m=`"???? ???? ??"`, ex[0].s=`"?[?|?]????[?|?]???[??|???]??[?|??]??{[?|????]??}?"`, ex[0].ko=`"'??'? '????'? ??? ??? ???? ??."`
- 판정: **FAIL** (깨진 문자/한글 혼입 명백)

## R4. D3 활용/교재 커버리지
- `conjugation.js` 25표 232행 확인 (ids: v-grp,v-g1,v-g2,v-g3,v-onbin,v-jita,v-hojo,a-i,a-na,a-futsu,c-form,c-cond,c-juju,x-aux,k-tbl,k-baito,w-kosoado,w-counter,w-date,w-q,w-adv,w-cal-full,w-time-full,w-cnt-full,w-jukujikun).
- `conjugation-ex.js` 25개 테이블 키 일치, 행 수 일치(모든 표 conj rows == ex rows), 각 행에 예문 셀(비-null) 존재: weak row 0건.
- curriculum 존재(`data/curriculum/*.js` 236파일, cur-validate 대상) 및 conjugation-ex 행 단위 예문 존재로 대표 형태/문법의 명시 근거 확인.
- 판정: **PASS** (명백한 누락 행 없음)

## R5. 밸리데이터/참조 무결성
- `node tools/cur-validate.cjs` (C:\Users\user\Downloads\japanese-pages): `파일 236 / 원소 236 / 섹션 1405 / 문 19683 / target 참조 5302 / 고유 대상 2948 / ERRORS 0 / WARNS 0 / 결과 통과`.
- `index.html` 스크립트/링크 참조 무결성: 493개 ref 중 querystring 제거 후 실제 파일 기준 missing 0.
- 판정: **PASS**

## 총평
- R1 PASS, R2 PASS, R3 FAIL, R4 PASS, R5 PASS.
- 명백한 FAIL은 R3의 깨진 문자/모지바케 및 일본어 예문 필드 한글 혼입(총 16개 항목: pitch 8, conjugation forms 2, pos-wasei 5, pos-keiyou-2 1).

VERDICT: FAIL(items: R3)
