# eval-dict2 round-097

- 일시: 2026-12-30 (로컬 실행)
- 평가자: subagent (read-only)
- 루브릭: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`(7개: fukushi/josa/keiyou-2/noun/other/verb/wasei/words), `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 이전 결과 참고 없음. 명백한 FAIL만 FAIL.

## R1. D1 잔재
- 검사: `reportage` / `renderReport` 문자열을 범위 내 전체 파일(grammar/conjugation/conjugation-ex/patterns/colloquial/colloquial-2/pitch/expressions/pos-*.js/curriculum/*.js/index.html/js/app.js/js/ui.js)에서 PowerShell `Select-String -SimpleMatch`로 검색.
- 결과: **NO_HITS** (두 패턴 모두 0건).
- 판정: **PASS**

## R2. D2 구조/필수 필드
- 검사 방법: Node `vm`으로 각 데이터 파일을 로드(동일 컨텍스트, `pos-words.js` -> `pos-keiyou-2.js` 순서로 실제 index.html 로드 순서 반영) 후 항목 수/필수필드/빈값/중복/예문 구조 점검.
- 로드 결과(항목 수):
  - `grammar.js`: 552 항목(플랫 스키마: `ch,cn,t,lv,desc,ex,rel`)
  - `patterns.js` (PATS): 698
  - `expressions.js` (EXPR): 604
  - `colloquial.js`+`colloquial-2.js` (SPOKEN, colloquial-2가 SPOKEN 확장): 61 -> 75
  - `pitch.js` (PITCH): 23
  - `conjugation.js` (CONJ): 25 테이블 / 232행
  - `conjugation-ex.js` (CONJ_EX): 25키 / 232행 셀 구조 / 실예문 857개(null 셀 336개 제외) 
  - `pos-fukushi.js` 20, `pos-josa.js` 26, `pos-noun.js` 12, `pos-other.js` 17, `pos-verb.js` 9, `pos-wasei.js` 5, `pos-words.js` 919 (pos-keiyou-2.js가 POS_WORDS에 push하는 구조 포함)
- 필수 필드:
  - grammar: `t,lv,ex` 누락 0, ex 비어있음 0, ex 내 s/ko 빈값 0
  - patterns: `pat,lv,mean,ex` 누락 0, mean 빈값 0, ex 내 s/ko 빈값 0
  - expressions: `expr,mean,ex` 누락 0, mean 빈값 0, ex 내 s/ko 빈값 0
  - colloquial(SPOKEN): `t,lv` 누락 0, `ex` 또는 `forms` 없는 항목 0, ex 항목 s/ko 빈값 0
  - pitch: `t,lv` 누락 0, `rule/forms/ex` 모두 없는 항목 0
  - conjugation: `id,t,rows` 누락 0, row 구조 이상 0
  - pos-*.js: 대표키(w/t/head/id/pat/expr/forms/k/name) 없는 객체 0, ex 내 s/ko 빈값 0
- 중복 키(루브릭 지정): grammar `t` 중복 0, patterns `pat` 중복 0, expressions `expr` 중복 0, conjugation `id` 중복 0.
- 참고(비FAIL): `pos-words.js` 내 `w+r` 동일 항목 5쌍 발견(예: `あらあら|あらあら` idx 15/333, `おす|おす` 177/437 등) — 루브릭 R2의 중복키 기준(grammar t/patterns pat/expr expr/conj id)에 해당하지 않아 FAIL로 집계하지 않음.
- 판정: **PASS**

## R3. D2 내용 품질 (명백 오류)
- 깨진 문자(U+FFFD/제어문자): grammar/patterns/expressions/colloquial/pitch/conjugation/conjugation-ex/pos-* 전수 검사 0건.
- 빈 desc/rule/mean: grammar `desc` 빈 문자열 0, patterns/expressions `mean` 빈값 0, pitch `rule` 빈 문자열 0.
- ex 빈 객체/빈 s/ko: 위 R2 검사와 동일하게 0건(단, conjugation-ex는 null 셀 336개가 구조적으로 존재하나 실예문 객체 857개는 모두 s/ko 존재).
- 깨진 후리가나/괄호 불균형: ex.s의 `{}`/`[]` 불균형, 빈 토큰(`{}`/`[]`) 검사 0건.
- ko 일본어 문자(명백한 혼입): 전수 스캔 결과 **1건(명백)**.
  - FAIL: `j/2b10e90aebe237af55/data/pos-keiyou-2.js:43` (`w:"紛らわしい"`, ex[0])
    - `s`: `「まぐろ」と「みる」は[訓読み|くんよみ]が[同|おな]じで{[紛|まぎ]らわしい}。` (일본어 예문, 정상)
    - `ko`: `'マグロ(보다)'と '診る(진찰하다)'は 読み方が同じで紛らわしい。` → 한국어 번역 필드에 일본어 문장(카나/한자)이 그대로 들어 있고 한국어는 괄호 주석 일부만 남아 있음(명백한 ko 혼입/오입력).
- 참고(비FAIL): `expressions.js`의 `mean` 65건, `pos-words/pos-keiyou-2`의 `m` 41건에서 일본어 표기(`~ない` 등)가 괄호 병기로 포함됨. 이는 의미 설명의 용법 주석으로 보이며, 루브릭 문구의 "ko에 일본어 문자..."(ko 필드) 및 "명백한 혼입" 기준에 해당하지 않는 것으로 판단.
- 판정: **FAIL (명백한 ko 일본어 혼입 1건)**

## R4. D3 활용/연결 커버
- conjugation: 25테이블 / 232행 확인 (`node` 로드, 테이블 id: `v-grp,v-g1,v-g2,v-g3,v-onbin,v-jita,v-hojo,a-i,a-na,a-futsu,c-form,c-cond,c-juju,x-aux,k-tbl,k-baito,w-kosoado,w-counter,w-date,w-q,w-adv,w-cal-full,w-time-full,w-cnt-full,w-jukujikun`).
- conjugation-ex: 동일 25키 존재, 행 수 1:1 대응(각 테이블 rows == exRows). 실예문이 있는 행 88/232, 실예문 없는 행 144/232.
- curriculum 커버(약한 매칭): curriculum 236개 JS 파일 전체에서 s/targets/points/tags 등 텍스트를 수집한 haystack(4,154,616 chars) 기준으로, conjugation-ex 예문이 없는 144행의 대표 라벨/일본어 토큰/테이블 힌트를 부분문자열 매칭한 결과 **144/144 발견, missing 0**.
  - 근거 예: `v-g1/v-g2/v-g3`(기본형/ます형/ない형/て형/た형/가능형/의지형/명령형/금지형/조건ば형/수동형/사역형/사역수동형) -> curriculum 내 동사 활용 문형 다수 존재; `a-i/a-na/a-futsu` -> い/な형용사·보통체 커리큘럼 토큰 존재; `k-tbl/k-baito/w-*` -> 카타카나/외래어/こそあど/조수사/의문사/부사 토큰 존재.
- 대표 행 curriculum 예문 포함 여부: conjugation-ex 실예문 행 88개는 예문 존재로 확인, 나머지 144개는 curriculum 텍스트 토큰 매칭으로 대표 형태/문법 노출 확인(약한 매칭 허용 기준 충족).
- 판정: **PASS** (완전 누락/명백 오매핑 없음)

## R5. 커리큘럼/참조 무결
- `node tools/cur-validate.cjs` 실행 결과 (C:\Users\user\Downloads\japanese-pages):
  - `파일 236 / 유효 236 / 스킵 1405 / 줄 19683`
  - `target 참조 5302 / 고유 한자 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `→ 통과`
- index.html 참조 무결: `j/2b10e90aebe237af55/index.html`의 로컬 `src/href` 491건 점검, missing 0.
- 판정: **PASS**

## 종합
- R1 PASS / R2 PASS / R3 **FAIL** / R4 PASS / R5 PASS
- 명백 FAIL 1건: `pos-keiyou-2.js:43` (`紛らわしい` ex[0].ko) — ko 필드에 일본어 문장이 들어간 명백한 혼입.

VERDICT: FAIL(items: R3 pos-keiyou-2.js:43 key=紛らわしい ex[0].ko 일본어 혼입(ko 필드가 일본어 문장))