# eval-dict2-round-006

- 평가자: Evaluator (read-only)
- 루브릭: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`(noun/verb/josa/other/keiyou-2/fukushi/wasei/words), `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 이전 결과 참고 없음. 명백한 FAIL만 FAIL.

## R1. D1 정리 (읽을거리/reportage/renderReport 잔존 참조)

- 판정: **PASS**
- 근거:
  - `rg -in "reportage|renderReport"` 를 범위 파일 + `data/curriculum` 전체에 실행한 결과: 매치 0건 (exit code 1, 출력 없음).
  - 확인 대상: `index.html`, `js/app.js`, `js/ui.js`, `data/grammar.js`, `data/conjugation.js`, `data/conjugation-ex.js`, `data/patterns.js`, `data/colloquial.js`, `data/colloquial-2.js`, `data/pitch.js`, `data/expressions.js`, `data/pos-noun.js`, `data/pos-verb.js`, `data/pos-josa.js`, `data/pos-other.js`, `data/pos-keiyou-2.js`, `data/pos-fukushi.js`, `data/pos-wasei.js`, `data/pos-words.js`, `data/curriculum/*`.

## R2. D2 스키마/무결성 (7종 코어)

- 판정: **PASS** (명백한 FAIL 없음)
- 검사 방법: Node `vm`으로 각 데이터 파일을 UTF-8 로드 후 필드/중복/빈 예문 전수 점검.
- 개수/키 확인:
  - `grammar.js` `GRAMMAR`: 552개. 필수 필드(`t,lv,ex`) 전수 존재. `ex[].s/ko` 빈값 0. `t` 중복 0.
  - `patterns.js` `PATS`: 698개. 필수 필드(`pat,lv,mean,ex`) 전수 존재. `ex[].s/ko` 빈값 0. `pat` 중복 0.
  - `expressions.js` `EXPR`: 604개. 필수 필드(`expr,mean,ex`) 전수 존재. `ex[].s/ko` 빈값 0. `expr` 중복 0.
  - `colloquial.js` + `colloquial-2.js` `SPOKEN`: 75개. 필수 필드(`t,lv`) 전수 존재, 각 항목에 `ex` 또는 `forms` 존재(없음 0).
  - `pitch.js` `PITCH`: 23개. 필수 필드(`t,lv`) 전수 존재, `rule/forms/ex` 중 최소 1개 존재(없음 0).
  - `conjugation.js` `CONJ`: 25개. 필수 필드(`id,t,rows`) 전수 존재. `id` 중복 0.
  - `conjugation-ex.js` `CONJ_EX`: 키 25개, 예문 엔트리 857개 점검. `s/ko` 누락 0.
  - `pos-noun.js` `POS_NOUN` 12, `pos-verb.js` `POS_VERB` 9, `pos-josa.js` `POS_JOSA` 26, `pos-other.js` `POS_OTHER` 17, `pos-fukushi.js` `POS_ADV` 20, `pos-wasei.js` `POS_WASEI` 5(의존 `POS_WCAT`는 `pos-words.js` 선로드 후 검증), `pos-words.js` `POS_WORDS` 724. 각 항목 식별 필드(`w/t/id/head/pat/expr` 중 하나) 누락 0. `ex` 있는 항목의 빈 `s/ko` 0.
- 로드 참고: `pos-keiyou-2.js`는 `POS_WORDS.push(...)`로 `pos-words.js`에 데이터 추가(의존 로드). `pos-wasei.js`는 `Object.assign(POS_WCAT,...)`로 `pos-words.js`의 `POS_WCAT`에 의존. 의존 순서 반영 시 로드/스키마 오류 0.

## R3. D2 내용 품질 (명백한 결함만)

- 판정: **PASS** (명백한 FAIL 없음)
- 근거:
  - `ko`에 일본어 가나/한자 문자(히라가나/가타카나/CJK) 잔존 예문: 0건 (grammar/patterns/expressions/spoken/pitch/conjugation-ex/pos-* ex.ko 전수 스캔).
  - 깨진 문자/대체문자(`U+FFFD`) / 제어문자: 0건 (점검 대상 텍스트 필드 s/ko/desc/rule/mean/note/tip/n 등).
  - 빈 설명/규칙 ex의 한국어 설명(`ko` 누락/빈값): 0건.
  - `desc/rule/mean/note` 등 설명 필드의 깨진 문자: 0건.
  - 주의: PowerShell 콘솔 출력에서 한글이 깨져 보이는 현상은 콘솔 인코딩 표시 문제였으며, UTF-8 파일 로드 기준 점검에서는 깨진 문자 흔적이 확인되지 않음.

## R4. D3 커리큘럼 ↔ 활용표 연결

- 판정: **FAIL**
- 근거(명백):
  - `conjugation.js` 표 수: 25, 총 행 수: 232. (기대치 25표/232행과 일치)
  - `conjugation-ex.js`에 25개 표 ID 모두 존재(예문 857개 확인). => 대표 형태/문법의 conjugation-ex 측 존재는 확인됨.
  - 그러나 `curriculum/*.js` 로드 결과 `CURRICULUM` 1405개 항목의 `targets/tags/points/id/s` 등 전체 JSON 블롭에서 25개 conjugation 표 ID가 **모두 미검출**(0/25).
  - curriculum targets 총 1개, tags 총 3557개 중 conjugation 관련 식별자(`v-grp/v-g1/.../conj` 등) 매칭 0개.
  - 루브릭 R4 요건 "각 표의 curriculum 매핑이 최소 1개 존재" 미충족.
- 미매핑 표 ID (25/25): `v-grp, v-g1, v-g2, v-g3, v-onbin, v-jita, v-hojo, a-i, a-na, a-futsu, c-form, c-cond, c-juju, x-aux, k-tbl, k-baito, w-kosoado, w-counter, w-date, w-q, w-adv, w-cal-full, w-time-full, w-cnt-full, w-jukujikun` (모두 conjugation-ex에는 존재하나 curriculum 매핑 없음).
- 행 단위 약한 연결 FAIL은 별도 단정하지 않음(대표 형태의 curriculum 측 명시 매핑 자체가 부재한 상태).

## R5. 커리큘럼/빌드 정합성

- 판정: **PASS**
- 근거:
  - `node tools/cur-validate.cjs` 실행 결과:
    - `=== 커리큘럼 검증 ===`
    - `파일 236 / 소스 236 / 유닛 1405 / 줄 19683`
    - `target 참조 5302 / 고유 소스 2948`
    - `ERRORS 0`
    - `WARNS 0`
    - `통과`
  - (참고) index.html/js 로드 구조 자체는 본 라운드에서 실행/브라우저 렌더 검증은 하지 않았고, R1 잔존참조 grep 및 R5 검증기 통과를 근거로 기록.

## 종합

- R1 PASS / R2 PASS / R3 PASS / R4 FAIL / R5 PASS

VERDICT: FAIL(items: R4-conjugation-curriculum-mapping-missing-all-25-tables)
