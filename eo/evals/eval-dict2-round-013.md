# eval-dict2-round-013

- Date: 2026-12-29
- Evaluator: subagent (read-only)
- Rubric: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- Scope: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js` (8 files), `j/2b10e90aebe237af55/data/curriculum/*.js` (236 files), `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `js/ui.js`
- Note: 이전 결과 참고 금지, 명백한 FAIL만 FAIL.

## R1. D1 잔재 — PASS

- 검사: PowerShell `Select-String -Path <scope files> -Pattern "읽을거리|reportage|renderReport"` (regex)
- 대상에 `index.html`, `js/app.js`, `js/ui.js`, 지정 data 파일 전체 포함.
- 결과: 매치 0건 (출력 없음).
- 근거: `j/2b10e90aebe237af55/index.html` 내 해당 문자열 없음, `j/2b10e90aebe237af55/js/app.js`/`js/ui.js` 없음.

## R2. D2 스키마/필수필드 (7종 공통) — PASS

Node로 각 데이터 파일을 로드하여 필수필드/빈 ex/중복키를 전수 점검(임시 스크립트, 읽기 전용).

| 파일 | 건수 | 필수필드 | 빈 ex.s/ko | 중복키 |
|---|---:|---|---|---|
| `grammar.js` (GRAMMAR) | 552 | `t,lv,ex` 전원 존재 | 0 | `t` 중복 0 |
| `patterns.js` (PATS) | 698 | `pat,lv,mean,ex` 전원 존재 | 0 | `pat` 중복 0 |
| `expressions.js` (EXPR) | 604 | `expr,mean,ex` 전원 존재 | 0 | `expr` 중복 0 |
| `conjugation.js` (CONJ) | 25 | `id,t,rows` 전원 존재, rows 비어있음 0 | 예시 ex 있는 항목(v-grp) 정상 | `id` 중복 0 |
| `conjugation-ex.js` (CONJ_EX) | 25 keys | id-keyed map, 각 값 배열 존재 | s/ko 빈값 0 | id 키 25개(중복 구조 아님) |
| `colloquial.js` (SPOKEN) | 61 | `t,lv` 전원 존재, `ex` or `forms` 존재 | 0 | `t` 중복 0 |
| `colloquial-2.js` (SPOKEN.push) | +14 | `t,lv` 전원 존재, `ex` or `forms` 존재 | 0 | (추가분 점검) |
| `pitch.js` (PITCH) | 23 | `t,lv` 전원 존재, `rule/forms/ex` 중 하나 이상 존재 | 0 | `t` 중복 0 |
| `pos-noun.js` | 12 | id/t/head 키 존재 | ex 있는 항목 정상 | id 중복 0 |
| `pos-verb.js` | 9 | id/t/head 키 존재 | ex 있는 항목 정상 | id 중복 0 |
| `pos-wasei.js` | 5 | id/t/head 키 존재 | ex 있는 항목 정상 | id 중복 0 |
| `pos-words.js` | 724 | w 키 존재 | ex 있는 항목 정상 | - |
| `pos-fukushi.js` | 20 | id/t/head 키 존재 | ex 있는 항목 정상 | id 중복 0 |
| `pos-josa.js` | 26 | id/t/head 키 존재 | ex 있는 항목 정상 | id 중복 0 |
| `pos-keiyou-2.js` (POS_WORDS.push) | 195 | w 키 존재 | ex 있는 항목 정상 | - |
| `pos-other.js` | 17 | id/t/head 키 존재 | ex 있는 항목 정상 | id 중복 0 |
| `curriculum/*.js` | 236 files / 1405 items | id/title/lines 존재, targets key/kind 존재 | ko 빈값 0 | (id 중복 별도 검출기 없음/미발견) |

- 명백한 필수필드 누락/빈 ex/중복키(규정 대상) 0건.

## R3. D2 내용 품질 (명백한 오염만) — PASS

- 깨진 문자(U+FFFD/제어문자): 전수 스캔 0건.
- 깨진 후리가나/빈 루비/불균형 괄호(`[]`, `{}`, `[]|]`, `[|]`): 전수 스캔 0건 (grammar/patterns/expr/conj/colloquial/pitch/pos/curriculum/conj-ex 포함).
- 빈 설명(desc/rule/mean/note) 문자열: 빈 문자열(`""`/공백만) 0건.
- ko 일본어 잔존 토막 검사: 자동 탐지 히트가 있었으나 명백한 FAIL로 판정하지 않음.
  - `conjugation.js` `conj[0] id=v-grp ex[0]` ko: `帰る는 2그룹처럼 보이지만 帰ります다. 帰れます가 아니고.` — 활용형을 설명하기 위해 일본어 형태를 의도적으로 인용한 교육용 텍스트.
  - `pos-keiyou-2.js` `[40] w=紛らわしい ex[0]` ko: `'見(보다)'와 '診(진찰하다)'은 훈독이 같아서 헷갈리기 쉽다.` — 한자/읽기 설명을 위한 의도적 인용.
  - `curriculum` 다수(예: `cur/cur-26.js[0] id=cur-100 line[2]`, `cur/sub-41.js[0] id=cur-551 line[6]` 등) — 한자/표현을 가르치는 맥락에서 일본어 문자를 인용/설명하는 ko. 번역 누락/잔존 토막이 아니라 교수 목적의 명시적 표기.
- 판정: 위 사례는 "명백한 잔존 토막"이 아니므로 FAIL 아님(애매/의도적 → PASS).

## R4. D3 커버리지 ↔ 실제 형태 — PASS

- `conjugation.js` 테이블 수: 25, 총 rows: 232 (루브릭 명시 수치와 일치).
- `conjugation-ex.js` (CONJ_EX): 25개 키가 conj id와 1:1 대응, 각 키의 예시 행 수가 해당 테이블 row 수와 동일(모든 행 filled).

| # | id | rows | exRows | filled |
|---:|---|---:|---:|---:|
| 1 | v-grp | 4 | 4 | 4 |
| 2 | v-g1 | 13 | 13 | 13 |
| 3 | v-g2 | 13 | 13 | 13 |
| 4 | v-g3 | 13 | 13 | 13 |
| 5 | v-onbin | 6 | 6 | 6 |
| 6 | v-jita | 20 | 20 | 20 |
| 7 | v-hojo | 11 | 11 | 11 |
| 8 | a-i | 10 | 10 | 10 |
| 9 | a-na | 10 | 10 | 10 |
| 10 | a-futsu | 4 | 4 | 4 |
| 11 | c-form | 8 | 8 | 8 |
| 12 | c-cond | 4 | 4 | 4 |
| 13 | c-juju | 3 | 3 | 3 |
| 14 | x-aux | 11 | 11 | 11 |
| 15 | k-tbl | 13 | 13 | 13 |
| 16 | k-baito | 8 | 8 | 8 |
| 17 | w-kosoado | 8 | 8 | 8 |
| 18 | w-counter | 11 | 11 | 11 |
| 19 | w-date | 7 | 7 | 7 |
| 20 | w-q | 10 | 10 | 10 |
| 21 | w-adv | 15 | 15 | 15 |
| 22 | w-cal-full | 7 | 7 | 7 |
| 23 | w-time-full | 5 | 5 | 5 |
| 24 | w-cnt-full | 12 | 12 | 12 |
| 25 | w-jukujikun | 6 | 6 | 6 |

- 누락된 conj id / 빈 exRows: 0.
- 루브릭 조건("curriculum(...) 또는 conjugation-ex 내에 명시적으로 존재") 중 conjugation-ex 측이 25표/232행 전수 명시적 존재로 충족. curriculum 측 교차 참조는 별도 전수 증명하지 않았으나 "또는" 조건으로 미충족 FAIL 없음.

## R5. 엔진/라우트/UI 연결 — PASS

- `node tools/cur-validate.cjs` 실행 결과 (C:\Users\user\Downloads\japanese-pages):
  - `파일 236 / 항목 236 / 행수 1405 / 줄 19683`
  - `target 참조 5302 / 고유 참조 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `PASS`
- `index.html` 스크립트 참조 확인:
  - 데이터: `data/colloquial.js`, `data/colloquial-2.js`, `data/pitch.js`, `data/pos-josa.js`, `data/pos-fukushi.js`, `data/pos-other.js`, `data/pos-verb.js`, `data/pos-noun.js`, `data/pos-words.js`, `data/pos-keiyou-2.js`, `data/pos-wasei.js`, `data/patterns.js`, `data/grammar.js`, `data/expressions.js`, `data/conjugation.js`, `data/conjugation-ex.js` 참조 확인.
  - curriculum: `data/curriculum/00-manifest.js` 및 `cur-*.js`/`sub-*.js`/`ret-*.js` 다수 참조 확인.
  - 앱: `js/app.js`, `js/ui.js` 참조 확인 (index.html L969-L970).
- R1 잔재 문자열도 index/app/ui에서 0건.

## 판정

- R1 PASS / R2 PASS / R3 PASS / R4 PASS / R5 PASS
- 명백한 FAIL 항목 없음.

VERDICT: ALL_PASS
