# eval-dict2-round-032

- 일시: 2026-12-30
- 평가자: Evaluator (read-only 검사)
- 루브릭: `eo/rubrics/rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 이전 결과 참고: 금지(미참고)

## 실행한 검사

- R1: `rg -in "reportage|renderReport|읽을거리"` 대상 범위 전체 검색 (exit code 1, 매치 0)
- R2/R3: Node(vm)로 각 데이터 파일 로드 후 필수필드/빈예문/깨진 후리가나(괄호·파이프 균형)/중복키/빈 설명/깨진 문자(U+FFFD·제어문자)/ko 일본어 잔존·미번역 영어 단어 휴리스틱 점검
- R4: `conjugation.js` 25표/232행과 `conjugation-ex.js` 키 대조 + curriculum 텍스트/targets/tags 포함 여부 확인
- R5: `node tools/cur-validate.cjs` 실행, `index.html` 스크립트 참조 확인

## 항목별 판정

| 항목 | 결과 | 근거 |
|---|---|---|
| R1. D1 잔재 | PASS | `rg -in "reportage|renderReport|읽을거리" j/2b10e90aebe237af55/{js,index.html,data/grammar.js,data/conjugation.js,data/conjugation-ex.js,data/patterns.js,data/colloquial.js,data/colloquial-2.js,data/pitch.js,data/expressions.js,data/pos-*.js,data/curriculum}` 매치 0건. |
| R2. D2 스키마/필수 필드 | PASS | 로드 성공: grammar 552, patterns 698, expressions 604, conjugation 25, conjugation-ex 25 keys, colloquial 61, colloquial-2 14, pitch 23, pos-fukushi(POS_ADV) 20, pos-josa 26, pos-keiyou-2 195, pos-noun 12, pos-other 17, pos-verb 9, pos-wasei 108, pos-words 724. 필수필드 누락/빈 ex/배열 구조 오류 0건. 중복키 0건(grammar `t`, patterns `pat`, expr `expr`, conj `id` 각 유일). 참고: 초기 스크립트에서 `pos-fukushi.js`를 `POS_ADV` 이름으로 못 잡아 `NO_ARRAY_FOUND` 오탐 1건 발생했으나, 재확인 시 `POS_ADV` 20항목 정상 로드/구조 이상 없음. |
| R3. D2 내용 품질 | PASS (명백 FAIL 없음) | 깨진 문자(U+FFFD/제어문자) 0건, 깨진 HTML 태그/깨진 후리가나(괄호·중괄호·파이프 불균형) 0건, 빈 desc/rule/mean/note 0건(스캔 기준), 예문 ko의 일본어 잔존/미번역 영어 단어 명백 사례 0건. 참고(비FAIL): `pos-words.js`/`pos-keiyou-2.js`의 `m` 필드에 `(~ない)`, `(격식: きのう)` 같은 용법/독음 주석성 일본어가 포함된 항목이 휴리스틱에 걸림(예: `pos-words.js` `あまり` m="그다지 (~ない)", `pos-keiyou-2.js` `昨日` m="[읽자만·아테지] 어제 (격식: きのう)"). 예문 ko 미번역이 아닌 의미 주석 패턴으로 판단되어 명백 FAIL로 보지 않음. |
| R4. D3 커리큘럼 ↔ 활용 연결 | PASS | `conjugation.js` 25표 232행 확인(`v-grp` 4, `v-g1` 13, `v-g2` 13, ... 합계 232). `conjugation-ex.js` 25키가 conj id와 1:1 일치(누락/추가 0). 표 단위 커버리지: 25/25가 curriculum 또는 conjugation-ex에 명시적 연결(누락 0). 행 단위 휴리스틱에서 84/232 "약한 행"이 잡혔으나, 샘플 확인 결과 대부분 규칙/분류 설명 행(예: `v-grp` row0 "3그룹 (불규칙)...", row1 "う로 끝나면..." )으로 대표 활용형 문자열 매칭 노이즈이며, 표/예문 커버리지는 충족. 명백한 미연결 행 FAIL 근거 없음. |
| R5. 커리큘럼/빌드 정합 | PASS | `node tools/cur-validate.cjs` 결과: `파일 236 / 유닛 236 / 항목 1405 / 줄 19683 / target 참조 5302 / 고유 참조 2948 / ERRORS 0 / WARNS 0 / 통과`. `index.html`에 대상 데이터 스크립트 참조 존재: grammar.js(949), conjugation.js(953), conjugation-ex.js(954), patterns.js(948), colloquial.js(931), colloquial-2.js(932), pitch.js(936), expressions.js(950), pos-fukushi/josa/other/verb/noun/words/keiyou-2/wasei(937-944), curriculum 00-manifest+cur/sub/ret 파일들(693~). `js/app.js`, `js/ui.js` 존재 확인. |

## FAIL 목록 (명백한 것만)

- 없음

## 메모

- R1 검색은 PowerShell `rg` 종료코드 1(매치 없음)로 확인.
- R2/R3는 브라우저 전역 선언(`const`) 로드를 위해 VM epilogue 캡처 방식 사용. 초기 로더가 `POS_ADV`를 캡처하지 못한 오탐 1건을 별도 확인으로 해소.
- R4 행-레벨 휴리스틱은 설명형 행을 대표형으로 오인식할 수 있어 보수적으로 해석함(표-레벨 연결은 완전).

VERDICT: ALL_PASS
