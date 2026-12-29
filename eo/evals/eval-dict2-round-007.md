# eval-dict2-round-007

- 날짜: 2026-12-29
- 평가자: Evaluator (read-only)
- 루브릭: `eo/rubrics/rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`(fukushi/josa/keiyou-2/noun/other/verb/wasei/words), `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 이전 결과 참고: 없음 (독립 평가)

## R1. D1 정리 — PASS
- 검사: `rg -n "읽을거리|reportage|renderReport"` 를 지정 범위(data 7종+pos-*, curriculum/*.js, index.html, js/app.js, js/ui.js) 전체에 실행.
- 결과: 매치 0건 (exit code 1, 출력 없음).
- 근거: 읽을거리/reportage/renderReport 잔존 참조 없음.

## R2. D2 스키마/필수 필드 — PASS
Node로 각 데이터 파일을 UTF-8 로드 후 필수 필드/빈 예문/중복 키 점검.

| 파일/변수 | 건수 | 필수 필드 | 빈 예문 | 중복 키 |
|---|---:|---|---|---|
| `grammar.js` (GRAMMAR) | 552 | t,lv,ex 존재 확인 OK | ex[].s/ko 비어있음 0 | t 중복 0 |
| `patterns.js` (PATS) | 698 | pat,lv,mean,ex OK | ex[].s/ko 비어있음 0 | pat 중복 0 |
| `expressions.js` (EXPR) | 604 | expr,mean,ex OK | ex[].s/ko 비어있음 0 | expr 중복 0 |
| `colloquial.js` (SPOKEN) | 61 | t,lv,ex or forms OK | ex[].s/ko 비어있음 0 | (루브릭 대상 키 아님) |
| `colloquial-2.js` (SPOKEN.push 증분) | +14 (합계 75) | t,lv,ex or forms OK | ex[].s/ko 비어있음 0 | - |
| `pitch.js` (PITCH) | 23 | t,lv,rule/forms/ex OK | ex[].s/ko 비어있음 0 | - |
| `conjugation.js` (CONJ) | 25표 / 232행 | id,t,rows OK (행/셀 타입·빈셀 0) | N/A | id 중복 0 |
| `pos-fukushi.js` (POS_ADV) | 20 | 식별필드(w/t/head/word/pat/expr/id) OK | ex 있는 항목 비어있음 0 | - |
| `pos-josa.js` (POS_JOSA) | 26 | 식별필드 OK | ex 있는 항목 비어있음 0 | - |
| `pos-keiyou-2.js` (POS_WORDS 증분 push) | +195 | 식별필드(w) OK | ex[].s/ko 비어있음 0 | - |
| `pos-noun.js` (POS_NOUN) | 12 | 식별필드 OK | ex 있는 항목 비어있음 0 | - |
| `pos-other.js` (POS_OTHER) | 17 | 식별필드 OK | ex 있는 항목 비어있음 0 | - |
| `pos-verb.js` (POS_VERB) | 9 | 식별필드 OK | ex 있는 항목 비어있음 0 | - |
| `pos-wasei.js` (POS_WASEI) | 5 | 식별필드 OK | ex 있는 항목 비어있음 0 | - |
| `pos-words.js` (POS_WORDS) | 724 | 식별필드 OK | ex 있는 항목 비어있음 0 | - |

- 로드 메모: `colloquial-2.js`는 `SPOKEN.push(...)` 증분 파일, `pos-keiyou-2.js`는 `POS_WORDS.push(...)` 증분 파일, `pos-wasei.js`는 `POS_WASEI` 정의 후 `Object.assign(POS_WCAT,...)` 사용. 실제 로드 순서 의존 구조이며, 내용 검증은 해당 의존 컨텍스트로 수행함(콘텐츠 FAIL 아님).
- 명백한 FAIL: 없음.

## R3. D2 내용 무결성 — PASS (메모 1건)
- 깨진 문자(U+FFFD/`�`): 지정 범위 데이터 파일 원문 스캔 결과 0건.
- 빈 설명/규칙/뜻(desc/rule/mean/note 등 문자열 필드가 존재하지만 빈 문자열): 0건.
- 깨진 후리가나: `ex.s` 대상 괄호 불균형 `[]/{}`/빈 괄호/가나누락 패턴 검사 0건.
- `ko` 일본어/중국어 잔존: 전수 검사에서 1건 검출(아래 메모). 그 외 0건.

메모 (비의도 잔존 FAIL로 보지 않음):
- `data/pos-keiyou-2.js` 증분 항목 +40 (`w:"紛らわしい"`, `r:"まぎらわしい"`, `m:"비슷해서 헷갈리기 쉽다"`)의 `ex[0].ko` = `'見る(보다)'와 '診察する(진찰하다)'는 훈독이 같아서 헷갈리기 쉽다.`
  - 일본어 문자(U+898B `見`, U+8A3A `診` 등)가 포함되어 있으나, 설명 대상 일본어 어휘를 인용한 의도적 표기로 판단됨(문맥상 명백한 비의도 잔존 아님). 루브릭 "명백한 줄만 FAIL" 기준으로 FAIL 미적용.

## R4. D3 커리큘럼 ↔ 활용표 연결 — PASS
- `conjugation.js`: 25표, 232행 확인 (`tables=25 totalRows=232`).
- `conjugation-ex.js` (CONJ_EX): 25개 키 확인 (`v-grp,v-g1,v-g2,v-g3,v-onbin,v-jita,v-hojo,a-i,a-na,a-futsu,...`).
- 표/행 대응: CONJ 25개 id가 CONJ_EX에 모두 존재(누락 id 0), 행 수 완전 일치(불일치 0).
- 예시 셀 점검: 총 852셀 중 구조적 null 336셀(헤더/비대상 칸), 비정상 예시 객체(빈 배열/필수 s/ko 누락/타입 오류) 0건.
- 판정 근거: 모든 활용표 행이 대응하는 CONJ_EX 행을 가지며, 대표 형태 열에 명시적 예시(s/ko)가 존재. 루브릭의 "curriculum(...) 또는 conjugation-ex 안에 명시적으로 존재" 조건을 conjugation-ex 측에서 충족.
- curriculum 확인: `data/curriculum/*.js` 236개 파일 존재 확인(매니페스트 `00-manifest.js` 포함). R4 연결 요건은 conjugation-ex 대응으로 충족되어 추가 약한 행 FAIL 없음.

## R5. 커리큘럼/참조 무결성 — PASS
- `node tools/cur-validate.cjs` 실행 결과:
  - `파일 236 / 자원 236 / 항목 1405 / 줄 19683`
  - `target 참조 5302 / 고유 표현 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `=> 통과`
- `index.html` 스크립트 참조: `<script src=...>` 489개 추출, 쿼리스트링 제거 후 실파일 존재 확인 결과 누락 0건.
- `js/app.js`, `js/ui.js` 존재 확인(범위 내).

## 종합
- R1 PASS / R2 PASS / R3 PASS(메모 1, 명백 FAIL 없음) / R4 PASS / R5 PASS

VERDICT: ALL_PASS
