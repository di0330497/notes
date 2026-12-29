# eval-dict2-round-003

- 평가자: 서브에이전트 (읽기 전용)
- 날짜: 2026-03-17
- 루브릭: `C:\Users\user\Downloads\japanese-pages\eo\rubrics\rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`
- 이전 결과 참고: 없음 (독립 평가)

## 검사 방법 (요약)
- R1: PowerShell `Select-String -SimpleMatch`로 범위 파일 전수 grep (`읽을거리|reportage|renderReport`).
- R2/R3: Node `vm`으로 각 데이터 파일 로드 후 필수필드/빈예문/중복키/깨진 후리가나(`[]` 불균형)/깨진 문자(U+FFFD/NULL)/ko 일본어 잔존/빈 설명 점검. ko 일본어 잔존은 "한글 없는 ko에 일본 문자 존재" 기준으로 재검증.
- R4: `conjugation.js` 25표 232행 vs `conjugation-ex.js` 키/행 예문 셀 존재 여부 + curriculum 전체 텍스트 휴리스틱(행 라벨/핵심형) 확인.
- R5: `node tools/cur-validate.cjs` 실행, `index.html`의 로컬 `src/href` 참조 파일 존재 확인(쿼리스트링 제거 후).

## 데이터 규모 (로드 확인)
- grammar: 552 항목
- patterns: 698 항목
- expressions: 604 항목
- colloquial.js(SPOKEN): 61 항목, colloquial-2.js는 SPOKEN에 push 구조(병합 후 120 항목 확인)
- pitch: 23 항목
- conjugation: 25표 / 232행, conjugation-ex: 25키
- pos 파일: 8개 (`pos-fukushi.js` 20, `pos-josa.js` 26, `pos-keiyou-2.js` POS_WORDS push 24, `pos-noun.js` 12, `pos-other.js` 17, `pos-verb.js` 9, `pos-wasei.js` POS_WASEI 23 + POS_WORDS push 구간 존재, `pos-words.js` 724)
- curriculum: 236개 파일 로드, `CURRICULUM` 항목 1405개 (cur-validate 기준)

## R1. D1 잔존 참조
- 판정: **PASS**
- 근거: 범위 파일 전체에서 `읽을거리`, `reportage`, `renderReport` 문자열 매치 0건.

## R2. D2 스키마/필수 필드
- 판정: **FAIL**
- 근거:
  - `j/2b10e90aebe237af55/data/pos-wasei.js:1-109`는 `const POS_WASEI = [...]`를 선언하지만, `pos-wasei.js:111`에서 `POS_WORDS.push(`를 호출함. Node `vm` 단독 로드 시 `ReferenceError: POS_WORDS is not defined` (pos-wasei.js:111). 동일 파일 내 데이터 구조가 혼재(자기 const 배열 + 외부 전역 push)하며 단독 로드 불가.
- 확인된 PASS 성격 항목:
  - grammar(t,lv,ex) 필수 필드 누락 0, ex의 s/ko 빈값 0, 중복 `t` 0.
  - patterns(pat,lv,mean,ex) 필수 필드 누락 0, ex s/ko 빈값 0, 중복 `pat+lv` 0.
  - expressions(expr,mean,ex) 필수 필드 누락 0, ex s/ko 빈값 0, 중복 `expr+cat` 0.
  - colloquial(SPOKEN 병합본) t/lv 누락 0, ex/forms/rows/pairs/items/parts/blocks/scenes 대체 구조 없는 항목 0.
  - pitch(t,lv,rule/forms/ex/rows/items/pairs 중 하나) 누락 0.
  - conjugation(id,t,rows) 누락 0, rows 빈 배열 0, 중복 id 0.
  - pos-*.js 중 `pos-keiyou-2.js`는 `POS_WORDS.push` 구조(자체 const 없음)이나 POS_WORDS 제공 시 24개 항목 로드 가능; 그 외 pos 파일은 선언 const 로드 가능.

## R3. D2 내용 품질 (명백한 오류만)
- 판정: **PASS**
- 근거:
  - 깨진 문자(U+FFFD/NULL 바이트) 범위 파일 스캔 0건.
  - 예문 후리가나 괄호 불균형(`[`/`]` 개수 불일치) 0건 (ex.s 대상 점검).
  - ko 일본어 잔존 전수 점검: 예문 ko 3832개 수집, "한글 문자 없음 + 일본어 문자(가나/한자) 있음"인 ko 0건. 일본어 문자를 포함하지만 한글 설명이 함께 있는 사례는 인용 토큰(예: `grammar[1]` ko `'오바아상(할머니)'는 'あ'를 두 개 세어 발음합니다.'`, `grammar[25]` ko `'가에루(돌아가다)'는 'る' 앞이 え단이지만 1그룹입니다.'`, `pitch[0]` ko `「きょう」는 2모라...`)로 확인되어 미번역 잔존 FAIL로 보지 않음.
  - 빈 desc/mean/rule 등 명백한 빈 설명 문자열 0건.

## R4. D3 활용/커리큘럼 커버리지
- 판정: **PASS (약한 관찰 있음, 명백한 FAIL 없음)**
- 근거:
  - conjugation 총 25표 / 232행 확인 (`conjugation.js`).
  - `conjugation-ex.js` 25개 테이블 키 모두 존재. 행 단위로 예문 셀이 있는 행 88/232.
  - curriculum 1405개 항목 로드 후 행 라벨/핵심형 텍스트 휴리스틱 매칭: ex로 직접 커버 88행, curriculum 텍스트 휴리스틱 커버 123행, 휴리스틱 미매칭 21행.
  - 휴리스틱 미매칭 21행 샘플: `v-onbin[5] 예외 [行|い]く`, `v-jita[7] [消|き]える`, `v-jita[10] [集|あつ]まる`, `v-hojo[10] ～ていただく`, `a-i[0/5/9]`, `a-na[0/1/6]`, `x-aux[9] ～べきだ`, `k-baito[2/4/5/7]`, `w-kosoado[3-7]`, `w-counter[10]`.
  - 미매칭 샘플 재확인: `消える/集まる/いただく/べき/預かり/こっち/そっち/あっち/どっち/こんな/そんな/あんな/どんな/こう/そう/ああ/どう/あいつ/こいつ/そいつ/どいつ/行く` 등 관련 형태는 curriculum에 존재. `集まっ/あつま/ご苦労/お預かり/とんでもない`도 존재. 다만 `とんでもございません` 정확 문자열과 `ご苦労様` 정확 문자열은 curriculum 텍스트 검색에서 미검출(관련형 `とんでもない`, `ご苦労`는 존재). conjugation-ex의 해당 baito 행도 예문 셀 없음(`k-baito` 8행 중 exCovered 1).
  - 결론: 테이블/대부분 행의 대표형은 curriculum 또는 conjugation-ex에서 확인되나, baito 일부 행은 "정확한 대표 표현 문자열" 기준으로는 약함. 명백한 전면 미커버로 단정하기 어려워 PASS(약한 관찰)로 판정.

## R5. 빌드/검증/참조 무결성
- 판정: **PASS**
- 근거:
  - `node tools/cur-validate.cjs` 실행 결과: `파일 236 / 단원 236 / 항목 1405 / 줄 19683 / target 참조 5302 / 고유 참조 2948 / ERRORS 0 / WARNS 0 / 결과 PASS`.
  - `index.html` 로컬 스크립트 src 489건 + 로컬 href 1건 존재 확인(쿼리스트링 제거 후 검사): 누락 0건.
  - 참고: `index.html`은 `pos-words.js`, `pos-keiyou-2.js`, `pos-wasei.js`를 로드하지 않음(미참조). 이는 R5의 "존재 참조 무결성" 위반은 아니나, R2에서 지적한 `pos-wasei.js` 구조 문제와 함께 정리 필요.

## 총평
- 명백한 FAIL 1건: `pos-wasei.js`의 혼재 구조/미정의 전역(`POS_WORDS`) 참조로 단독 로드 실패.
- 그 외 R1/R3/R5는 명백한 FAIL 없음. R4는 약한 관찰( baito 일부 정확 표현 문자열 커버 약함 )이 있으나 전면 FAIL 근거 부족.

VERDICT: FAIL(items: R2.pos-wasei.js 구조 혼재/미정의 POS_WORDS 참조(단독 로드 ReferenceError, j/2b10e90aebe237af55/data/pos-wasei.js:111))