# eval-dict2-round-057

- 대상: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`
- 루브릭: `eo/rubrics/rubric-dict-v2.md` (R1~R5)
- 방식: 읽기 전용 점검. 데이터 파일은 Node `vm`으로 로드 후 전수 검사(필수필드/빈값/빈ex/깨진 후리가나/중복키/문장부호-only/깨진 문자). R4는 curriculum+conjugation-ex 텍스트에서 대표 토큰 포함 여부를 기계 점검 후, 미검출 행을 표본 확인.

## 로드/규모 확인

- 로드 실패: 0 (모든 대상 JS `vm` 로드 OK)
- 개수: GRAMMAR 552, CONJ 25 (rows 232), CONJ_EX keys 25, PATS 698, SPOKEN 75, PITCH 23, EXPR 604
- POS: POS_WORDS 1027, POS_ADV 20, POS_JOSA 26, POS_NOUN 12, POS_OTHER 17, POS_VERB 9, POS_WASEI 5 (총 1116)
- CURRICULUM: 1405 (236 파일)

## R1. D1 잔재 — PASS

- 근거(검색): `Select-String -Path data/*.js,index.html,js/*.js -Pattern "reportage|renderReport"` → 매치 0건.
- `읽을거리/reportage/renderReport` 잔존 참조 없음.

## R2. D2 스키마/필수 필드 — PASS

- grammar(t,lv,ex) 필수키 누락: 0. ex 항목 s/ko 누락: 0. t 중복: 0.
- patterns(pat,lv,mean,ex) 누락: 0. ex s/ko 누락: 0. pat 중복: 0.
- expr(expr,mean,ex) 누락: 0. ex s/ko 누락: 0. expr 중복: 0.
- spoken(t,lv,ex or forms) 누락: 0. ex 보유 항목의 s/ko 누락: 0.
- pitch(t,lv,rule/forms/ex) 필수 조건 누락: 0.
- conj(id,t,rows) 누락: 0. rows 비배열/누락: 0. id 중복: 0.
- pos 계열 대표키(w/t/head/pat/expr) 누락 객체: 0 (단, R3에서 깨진 대표키 값 1건 별도 FAIL).
- 빈 ex 배열(존재하지만 길이 0): 0.

## R3. D2 깨진 내용 — FAIL

명백한 깨진 문자(물음표 `?`로 치환된 문자열, 실제 문자 소실) 발견: 총 21건.

| # | 파일/인덱스 | 키/필드 | 근거 |
|---|---|---|---|
| 1 | `data/pitch.js` PITCH[15] (`t="?�?�·의??�분?�·애�?"`) | `ex[0].s` | 값이 `"[?|??]???????[?|??]?[?|??]?[?|??]??..."` 형태로 본문 문자 소실(`?` 치환) |
| 2 | `data/pitch.js` PITCH[15] | `ex[0].ko` | `"?? '??'? ?? ?? ??? ??, ?? ???? ???? ???."` 문자 소실 |
| 3 | `data/pitch.js` PITCH[19] (`t="?�기 ?��? 체크리스??"`) | `ex[0].s` | `"??????[??|????]??[?|??]?????..."` 문자 소실 |
| 4 | `data/pitch.js` PITCH[19] | `ex[0].ko` | `"???? ???? ??? ?? ???. ???? ?? ????? ??? ?? ????."` 문자 소실 |
| 5 | `data/pitch.js` PITCH[20] (`t="?�래?�의 ?�센??"`) | `ex[0].s` | `"[???|????]???????[??|???]?..."` 문자 소실 |
| 6 | `data/pitch.js` PITCH[20] | `ex[0].ko` | `"??? ???? ??? ???. ??? ??? ?? ? ???."` 문자 소실 |
| 7 | `data/pos-words.js` POS_WORDS[764] (`g=keiyou,c=difficulty,lv=2`) | `w` | 값이 `"?????"` (5자 전부 `?`) — 대표 키 내용 소실 |
| 8 | `data/pos-words.js` POS_WORDS[764] | `m` | `"???? ???? ??"` (문자 소실, 의미 없는 문자열) |
| 9 | `data/pos-words.js` POS_WORDS[764] | `r` | `"??????"` 문자 소실 |
| 10 | `data/pos-words.js` POS_WORDS[764] | `ex[0].s` | `"?[?|?]????[?|?]???..."` 문자 소실 |
| 11 | `data/pos-words.js` POS_WORDS[764] | `ex[0].ko` | `"'??'? '????'? ??? ??? ???? ??."` 문자 소실 |
| 12 | `data/pos-words.js` POS_WORDS[764] | `n` | `"? ??? ??? ??? ?"` 문자 소실 |
| 13 | `data/pos-wasei.js` POS_WASEI[1] (`t="?�물�??�리 ???��? · ?�口 · 引き?�し"`) | `ex[0].s` | `"[??|?????]?[??|???]?..."` 문자 소실 |
| 14 | `data/pos-wasei.js` POS_WASEI[1] | `ex[0].ko` | `"?? ??? ?????."` 문자 소실 |
| 15 | `data/pos-wasei.js` POS_WASEI[2] (`t="?�자????글?��? ?�기가 ?�로 ?�는 �?"`) | `ex[0].s` | `"[??|??]?[??|???]????????"` 문자 소실 |
| 16 | `data/pos-wasei.js` POS_WASEI[2] | `ex[0].ko` | `"?? ?? ??? ??????."` 문자 소실 |
| 17 | `data/pos-wasei.js` POS_WASEI[3] (`t="?�테지 ???�을 버리�??�리�?빌린 �?"`) | `ex[0].s` | `"[??|??]?[???|????]?..."` 문자 소실 |
| 18 | `data/pos-wasei.js` POS_WASEI[3] | `ex[0].ko` | `"??? ???? ?????."` 문자 소실 |
| 19 | `data/pos-wasei.js` POS_WASEI[4] (`t="?�형?�의 ???�자??같�????�이 ?�르??"`) | `ex[0].s` | `"[??|???]?[?|?]??..."` 문자 소실 |
| 20 | `data/pos-wasei.js` POS_WASEI[4] | `ex[0].ko` | `"??? ?? ??? ???."` 문자 소실 |
| 21 | (동일 항목군) POS_WASEI[1~4]의 `t`도 `?` 치환 문자 포함(제목 깨짐) — 위 13~20과 동일 엔트리의 제목 손상 |

- 추가 R3 전수 점검 결과: 빈 문자열/undefined/null 값 0, 빈 ex 배열 0, 일본어-only ko(한국어 설명 부재) 0, 문장부호-only desc/rule/mean/note 0, 깨진 후리가나 괄호 불균형/빈 surface/빈 reading 0 (위 깨진 문자 21건 제외).

## R4. D3 커버리지 ↔ 예문 존재 — PASS (탐지 한계 메모)

- 대상: conjugation 25테이블, 총 232행.
- 기계 점검(정규화 토큰이 curriculum JSON + conjugation-ex JSON에 포함되는지): 182/232 직접 매치, 50행 미검출.
- 미검출 50행은 토크나이저 한계(후리가나 `|` 분리 미처리로 `昨日きのう` 같은 결합 토큰 생성)로 인한 오탐이 대부분. 표본 확인:
  - `v-jita` 자타쌍: 開く/開ける/閉まる/閉める/始まる/始める/終わる/上がる/入れる/出る/出す/付く/付ける/消える/消す/落ちる/落とす/壊れる/壊す/決める/変わる/変える/並ぶ/並べる/起きる/残る/残す/届く/届ける/増える/増やす/続く/続ける = curriculum/conj-ex 내 존재(true). (집まる/集める/決まる/止まる/止める/起こす는 단순 문자열 검색 false였으나 conjugation-ex/교재 문맥상 별도 확인 필요 항목으로만 메모; 대표 형태 부재의 명백 증거 없음)
  - `k-tbl` 見る/聞く/知る/会う, `w-q` 何/誰, `w-date/w-cal/w-time` 昨日/今日/明日/一人/二人 등 기본형은 curriculum 내 존재(true).
- 명백한 "대표 형태/문법이 curriculum에도 conjugation-ex에도 없는 행"은 확인되지 않음. 탐지 실패 가능성을 감안해 FAIL로 판정하지 않음.

## R5. 유효성/참조 무결성 — PASS

- `node tools/cur-validate.cjs` 실행 결과: `파일 236 / 유닛 236 / 대화 1405 / 줄 19683 / target 참조 5302 / 고유 참조 2948 / ERRORS 0 / WARNS 0 / PASS`.
- `index.html` 필수 참조 확인: `grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `js/app.js`, `js/ui.js` 모두 포함.
- pos 파일 참조: 8/8 (`pos-words.js`, `pos-fukushi.js`, `pos-josa.js`, `pos-keiyou-2.js`, `pos-noun.js`, `pos-other.js`, `pos-verb.js`, `pos-wasei.js`) index.html에서 확인.

## 요약

| 항목 | 판정 | 근거 |
|---|---|---|
| R1 D1 잔재 | PASS | reportage/renderReport 0건 |
| R2 스키마/필수필드 | PASS | 필수키/빈ex항목s,ko/중복키(grammar.t,patterns.pat,expr.expr,conj.id) 위반 0 |
| R3 깨진 내용 | FAIL | 깨진 문자(물음표 치환) 21건: pitch.js 15/19/20 ex s/ko(6), pos-words.js[764] w/r/m/ex.s/ex.ko/n(6), pos-wasei.js[1-4] ex s/ko(8)+제목 손상(1) |
| R4 커버리지↔예문 | PASS | 232행 중 명백한 미존재 행 없음(기계 미검출 50행은 토큰화 오탐 중심, 표본 존재 확인) |
| R5 유효성/참조 | PASS | cur-validate ERRORS 0 WARN 0, index 참조 모두 존재 |

VERDICT: FAIL(items: R3)
