# eval-dict2 round-095

- 평가자: 서브에이전트(읽기 전용)
- 일시: 2026-04-15
- 루브릭: `eo/rubrics/rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`(8개), `j/2b10e90aebe237af55/data/curriculum/*.js`(236개), `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 이전 결과 참고: 없음 (독립 평가)
- 판정 원칙: 명백한 FAIL만 FAIL

## R1. D1 회귀 — PASS

- 명령: `Select-String -Path <범위 파일들> -Pattern "읽을거리|reportage|renderReport"`
- 결과: 매치 0건.
- 근거: `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`, 지정 data 파일 전체에서 해당 문자열 미검출.

## R2. D2 스키마/필수필드 (7종 공통) — PASS

Node로 각 데이터 파일을 로드해 구조/필수필드/빈 ex/빈 s·ko/중복 키를 점검함.

| 파일 | 로드/건수 | 필수필드 | 빈 ex/s/ko | 중복 키 | 결과 |
|---|---:|---|---|---|---|
| `grammar.js` (GRAMMAR) | 552 | t,lv,ex 존재 확인 | 0 | t 중복 0 | PASS |
| `patterns.js` (PATS) | 698 | pat,lv,mean,ex 존재 확인 | 0 | pat 중복 0 | PASS |
| `expressions.js` (EXPR) | 604 | expr,mean,ex 존재 확인 | 0 | expr 중복 0 | PASS |
| `colloquial.js` (SPOKEN) | 61 | t,lv,ex or forms 확인 | 0 | - | PASS |
| `colloquial-2.js` (SPOKEN.push 패치) | 61→병합 로드 성공 | t,lv,ex or forms 확인 | 0 | - | PASS |
| `pitch.js` (PITCH) | 23 | t,lv,rule/forms/ex 확인 | 0 | t 중복 0 | PASS |
| `conjugation.js` (CONJ) | 25표 / 232행 | id,t,rows 확인 | ex 있음(표별) | id 중복 0 | PASS |
| `conjugation-ex.js` (CONJ_EX) | 예문 오브젝트 857개 | s,ko 존재 확인 | 빈 s/ko 0 | - | PASS |
| `pos-words.js` | 765 | w,m,lv,ex 확인 | 0 | - | PASS |
| `pos-keiyou-2.js` (POS_WORDS.push 패치) | +49(병합 814) 로드 성공 | w,m,lv,ex 확인 | 0 | - | PASS |
| `pos-fukushi.js` | 20 | id/t/sec/head 등 공통키/구조 확인 | ex 내부 빈값 0 | - | PASS |
| `pos-josa.js` | 26 | 공통키/구조 확인 | 0 | - | PASS |
| `pos-noun.js` | 12 | 공통키/구조 확인 | 0 | - | PASS |
| `pos-other.js` | 17 | 공통키/구조 확인 | 0 | - | PASS |
| `pos-verb.js` | 9 | 공통키/구조 확인 | 0 | - | PASS |
| `pos-wasei.js` | 5 | 공통키/구조 확인 | 0 | - | PASS |

근거(실행): 임시 Node 점검 스크립트로 각 파일 로드/순회. `CONJ_TABLES=25`, `CONJ_ROWS=232`, `conjugation-ex TOTAL_EX 857 EMPTY_S 0 EMPTY_KO 0`.

## R3. D2 깨진 문자열 (명백한 오류) — FAIL

### FAIL 1 (명백): 전각/반각 괄호 불일치 (깨진 괄호)

동일 문자열이 grammar/patterns 양쪽에 존재하며, `（`(U+FF08, 전각 여는 괄호)와 `)`(U+0029, ASCII 닫는 괄호)가 짝이 맞지 않음.

1. `j/2b10e90aebe237af55/data/grammar.js` index 492, `t="～（よ)うにも～ない"`
   - `desc`도 동일한 `"～（よ)うにも～ない"` 토큰 포함 (`...「～（よ)うにも～ない」は...`)
   - 근거: `t`/`desc` 모두 ASCII `(` 0개, `)` 1개 / 전각 `（` 1개, `）` 0개.
2. `j/2b10e90aebe237af55/data/grammar.js` index 500, `t="～んとする → ～（よ)うとする（문어형）"`
   - `desc`도 `"～（よ)うとする（문어형）"` 토큰 포함.
   - 근거: 앞쪽 `（よ)`가 전각 열림 + ASCII 닫힘으로 불일치(뒤쪽 `（문어형）`은 정상 짝).
3. `j/2b10e90aebe237af55/data/patterns.js` index 636, `pat="～（よ)うにも～ない"` (동일 토큰).
4. `j/2b10e90aebe237af55/data/patterns.js` index 645, `pat="～んとする → ～（よ)うとする（문어형）"` (동일 토큰).

### 점검한 비FAIL 관찰

- 제어문자/치환문자(U+FFFD): 지정 data 파일 바이트/문자 스캔 결과 0.
- 깨진 후리가나 토큰(`[kanji|reading]` 빈칸/불균형): 자동 점검 0.
- `expressions.js`의 `mean`에 일본어가 괄호 안에 병기된 항목 다수(예: index 211 `expr="じゃんか" mean="~잖아 (じゃん보다 강한 항의·확인)"`, index 212 `expr="～てる" mean="~하고 있다 (ている의 축약)"`, index 342 `expr="まいっか"`, index 360 `expr="マジ"`). 이는 한국어 뜻 + 원형 일본어 어원/축약 설명의 병기 형태로, "ko에 일본어가 그대로 남은(미번역)" 명백한 FAIL로 보기 어려워 PASS 관찰로만 기록.
- `colloquial-2.js`는 `SPOKEN.push(...)` 패치 파일(독립 배열 아님)로 정상 로드/병합 확인.

## R4. D3 활용/교재 연결 — PASS

- `conjugation.js`: 25개 테이블, 총 232행 (스크립트 집계: `CONJ_TABLES=25`, `CONJ_ROWS=232`).
- 점검 방법: 각 행의 일본어 대표 토큰(행 셀에서 추출한 2+자 일본어 토큰, 일반형 제외) 중 최소 1개가 `curriculum/*.js` 전체 텍스트 또는 `conjugation-ex.js` JSON에 명시적으로 존재하는지 확인.
- 결과: `CONJ_MISS=0` (232행 모두 curriculum/conjugation-ex 중 어딘가에 대표 형태 흔적 존재).
- 약한 행(대표 토큰이 매우 일반적이라 간접 매칭된 가능성)은 있으나, 누락으로 단정할 명백한 FAIL 없음.

## R5. 커리큘럼/렌더 무결성 — PASS

- `node tools/cur-validate.cjs` 실행 결과:
  - `파일 236 / 수업 236 / 유닛 1405 / 줄 19683`
  - `target 참조 5302 / 고유 target 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `결과 PASS`
- `index.html` / `js/app.js` / `js/ui.js` 존재 확인(디렉터리 목록 확인).

## 종합

- PASS: R1, R2, R4, R5
- FAIL: R3 (전각/반각 괄호 불일치 4건, grammar 2 + patterns 2; 동일 토큰 중복)

VERDICT: FAIL(items: R3-grammar[492].t/desc mixed-paren, R3-grammar[500].t/desc mixed-paren, R3-patterns[636].pat mixed-paren, R3-patterns[645].pat mixed-paren)
