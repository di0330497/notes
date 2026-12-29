# eval-dict2-round-011 (D2 사전/문법/활용/문형)

- 일시: 2026-04-08
- 평가자: 서브에이전트(읽기 전용)
- 루브릭: `eo/rubrics/rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 이전 결과 참고: 안 함

## 요약

| 항목 | 결과 | 근거 |
|---|---|---|
| R1 D1 잔존 | PASS | `reportage`/`renderReport` 전역 검색 0건 |
| R2 D2 구조/필수필드 | PASS | 대상 데이터 파일 로드 성공, 필수필드/빈 예문/중복키 명백한 FAIL 없음 |
| R3 D2 내용 품질 | PASS | U+FFFD/깨진 surrogate/NUL/빈 후리가나 토큰/가나-잔존 ko 명백한 FAIL 없음 |
| R4 D3 활용표 커버리지 | PASS | 25표/232행, table id 기준 curriculum 또는 conjugation-ex 커버 누락 0 |
| R5 파이프라인/연결 무결 | PASS | `node tools/cur-validate.cjs` => ERRORS 0, WARNS 0; index.html 스크립트 참조 489건 중 누락 0 |

## R1. D1 잔존

- 검사: `j/2b10e90aebe237af55/data`, `j/2b10e90aebe237af55/js`, `j/2b10e90aebe237af55/index.html` 재귀에서 `reportage|renderReport` 검색.
- 결과: 매치 0건.
- 참고(FAIL 아님): `j/2b10e90aebe237af55/js/app.js:2029,2037,2143`에 `x.reading`/`reading` 필드 참조가 있으나, 이는 expressions 데이터 필드명 사용이며 삭제된 "읽을거리" 기능 잔존이 아님.
- 판정: **PASS**

## R2. D2 구조/필수필드

Node(vm)로 각 파일을 로드해 구조/필수필드/빈값/중복을 점검함.

| 파일 | 로드/개수 | 확인 포인트 | 결과 |
|---|---:|---|---|
| `data/grammar.js` | GRAMMAR 552 | `t,lv,ex` 존재, ex 항목 `s/ko` 비어있음 0, `t` 중복 0 | PASS |
| `data/patterns.js` | PATS 698 | `pat,lv,mean,ex` 존재, ex `s/ko` 비어있음 0, `pat` 중복 0 | PASS |
| `data/expressions.js` | EXPR 604 | `expr,mean,ex` 존재, ex `s/ko` 비어있음 0, `expr` 중복 0 | PASS |
| `data/pitch.js` | PITCH 23 | `t,lv` 존재, `rule/forms/ex` 중 최소 1개 존재, `t` 중복 0 | PASS |
| `data/colloquial.js` | SPOKEN 61 | `t,lv` 존재, `ex/forms` 존재, `t` 중복 0 | PASS |
| `data/colloquial-2.js` | SPOKEN.push 14 | 독립 전역 배열이 아니라 `SPOKEN.push(...)` 증분 파일. `SPOKEN=[]` 전제 로드 시 14건 추가, `t/ex/forms` 및 ex `s/ko` 결손 0 | PASS (증분 구조) |
| `data/conjugation.js` | CONJ 25표 / rows 232 | `id,t,rows` 존재, row 배열 비어있음 0, `id` 중복 0 | PASS |
| `data/conjugation-ex.js` | CONJ_EX 키 25 / 예문 857 | 예문 객체 `s/ko` 비어있음 0 | PASS |
| `data/pos-fukushi.js` | POS_ADV 20 | 헤드워드(`w/t/head`) 비어있음 0, ex 구조 이상 0 | PASS |
| `data/pos-josa.js` | POS_JOSA 26 | 동일 | PASS |
| `data/pos-keiyou-2.js` | POS_WORDS.push 195 | 독립 전역 배열이 아니라 `POS_WORDS.push(...)` 증분 파일. `POS_WORDS=[]` 전제 로드 시 195건 추가, 헤드워드/ex 결손 0 | PASS (증분 구조) |
| `data/pos-noun.js` | POS_NOUN 12 | 동일 | PASS |
| `data/pos-other.js` | POS_OTHER 17 | 동일 | PASS |
| `data/pos-verb.js` | POS_VERB 9 | 동일 | PASS |
| `data/pos-wasei.js` | POS_WASEI 5 | 동일 | PASS |
| `data/pos-words.js` | POS_WORDS 724 | 동일 | PASS |
| `data/curriculum/*.js` | 236파일 / push 항목 1405 | `CURRICULUM=[]`/`CURRICULUM_META={}` 전제 로드 실패 0 | PASS |

- 판정: **PASS**

## R3. D2 내용 품질

- 깨진 문자: `U+FFFD`, lone surrogate, NUL 스캔 결과 명백한 FAIL 0건.
- 후리가나: `[...]` 대괄호 불균형/빈 토큰(`[|...]`, `[...|]`) 검사에서 명백한 FAIL 0건.
- ko 일본어 잔존: ko/meaning 계열 필드에서 가나(`\u3040-\u30FF\uFF66-\uFF9D`) 잔존 명백한 FAIL 0건.
- 참고(FAIL 아님): `data/pos-keiyou-2.js`의 `m`(뜻) 필드에 일본어 읽기 병기가 괄호로 포함된 항목이 있음(예: `POS_WORDS[46].m` "[한자어·아테지] 목욕 (격식: ゆ)", `POS_WORDS[47].m` "[한자어·아테지] 오늘 (격식: きょう)" 등 14건 확인). 이는 한국어 뜻 + 일본어 읽기 주석 형태의 의도적 표기이며, ko 번역이 일본어로 남은 케이스가 아니므로 명백한 FAIL로 보지 않음.
- 빈 설명(desc/rule/mean/note): 빈 문자열 명백한 FAIL 0건.
- 판정: **PASS**

## R4. D3 활용표 커버리지

- 기준: `conjugation.js` 25표, 232행.
- 확인: 각 표 `id`가 `conjugation-ex.js`의 CONJ_EX 키로 존재하는지, 또는 curriculum 텍스트에 id/표 제목이 존재하는지 점검.
- 결과:
  - tables=25, rows=232
  - missingTables=[] (table-level 커버 누락 없음)
  - weakRows=[] (table 미커버 상태에서의 행 단위 미발견 없음)
  - CONJ_EX 키 수=25, CONJ_EX 예문 수=857
- 판정: **PASS** (명백한 미커버 표/행 없음)

## R5. 파이프라인/연결 무결

- `node tools/cur-validate.cjs` 실행 결과:
  - `파일 236 / 단원 236 / 줄수 1405 / 글자 19683`
  - `target 참조 5302 / 고유 head 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `✅ 통과`
- `j/2b10e90aebe237af55/index.html` 스크립트 `src` 참조: 489건, 쿼리스트립 후 실제 파일 누락 0건.
- 판정: **PASS**

## FAIL 항목

- 없음 (명백한 FAIL 기준).

VERDICT: ALL_PASS
