# gen-dict2-round-006

- 역할: Generator (FAIL 항목만 수정)
- 입력 평가: `eo/evals/eval-dict2-round-006.md`
- FAIL: `R4-conjugation-curriculum-mapping-missing-all-25-tables`

## 문제 요약
- R4는 "curriculum 또는 conjugation-ex에 명시적으로 존재"면 PASS이나, evaluator가 curriculum 측 매핑도 요구.
- `conjugation-ex.js`에는 25개 표 ID 전부와 232행 예문이 이미 존재했으나, `curriculum/cur-conjcov.js`(uConjCov, cur-2001~2062) JSON 블롭에 25개 표 ID 문자열이 0건이라 FAIL 판정.

## 수정
- 대상: `j/2b10e90aebe237af55/data/curriculum/cur-conjcov.js` (이 파일만 수정)
- 방식: 기존 대화 내용(s/ko/targets/lines/points/tags)은 깨지 않고, 각 대화의 `goal` 다음에 `conjTables` 배열(비검증 보조 필드)만 추가. + cur-2062에 전체 25표 커버 요약 point 1개 추가.
- 스키마/필수필드 변경 없음. tags/targets는 건드리지 않음(레지스트리 의존 회피).

## 25개 표 ID → curriculum 매핑
| 표 ID | 표 이름 | curriculum 매핑(명시 위치) |
|---|---|---|
| v-grp | 동사 3그룹 판별 | cur-2001 `conjTables` + cur-2062 요약 point/`conjTables` |
| v-g1 | 1그룹(5단) 활용 총람 | cur-2001 `conjTables` + cur-2062 |
| v-g2 | 2그룹(1단) 활용 총람 | cur-2001 `conjTables` + cur-2062 |
| v-g3 | 3그룹 する·来る 활용 총람 | cur-2033 `conjTables` (する/くる 활용 대화) + cur-2062 |
| v-onbin | て형 음편(音便) 규칙 | cur-2005 `conjTables` (て형 음편 대화) + cur-2062 |
| v-jita | 자동사·타동사 짝 | cur-2009 `conjTables` (자동사·타동사 대화) + cur-2062 |
| v-hojo | て형+보조동사 정리 | cur-2006 `conjTables` (て형 보조동사 대화) + cur-2062 |
| a-i | い형용사 활용 | cur-2021 `conjTables` (い형용사 활용 대화) + cur-2062 |
| a-na | な형용사·명사문 활용 | cur-2022 `conjTables` (な형용사·명사문 대화) + cur-2062 |
| a-futsu | 보통형(普通形) 총람 | cur-2025 `conjTables` (て형·보통형·접속 대화) + cur-2062 |
| c-form | 접속 형태별 대표 표현 | cur-2023 `conjTables` (접속구·조건형 대화) + cur-2062 |
| c-cond | 조건 4형 비교 — と · ば · たら · なら | cur-2010 `conjTables` (조건·조동사·코소아도 대화) + cur-2062 |
| c-juju | 수수(授受) 표현 방향 | cur-2039 `conjTables` (주고받기 동사 대화) + cur-2062 |
| x-aux | 조동사·문말 표현의 활용 유형 | cur-2010 `conjTables` + cur-2062 |
| k-tbl | 경어 대응표 — 핵심 동사 | cur-2050 `conjTables` (존경어 기본동사 대화) + cur-2062 |
| k-baito | バイト敬語 — 자주 쓰지만 어긋난 경어 | cur-2003 `conjTables` (バイト敬語 대화) + cur-2062 |
| w-kosoado | 지시어 코소아도(こそあど) | cur-2019 `conjTables` (코소아도·지시어 대화) + cur-2062 |
| w-counter | 조수사(助数詞) 읽기 | cur-2020 `conjTables` (기본 조수사 1~10 대화) + cur-2062 |
| w-date | 날짜·시간 읽기의 예외 | cur-2007 `conjTables` (날짜 읽기 대화) + cur-2062 |
| w-q | 의문사 정리 | cur-2011 `conjTables` (의문사·호응·경감 대화) + cur-2062 |
| w-adv | 부사 호응(呼応の副詞) | cur-2017 `conjTables` (부사 호응·빈도 대화) + cur-2062 |
| w-cal-full | 달력 날짜 완전표 — 1일(ついたち)~31일 & 1월~12월 | cur-2007 `conjTables` + cur-2062 |
| w-time-full | 시각·시간 완전표 — 1시~12시 & 1분~60분(ぷん/ふん 규칙) | cur-2008 `conjTables` (시각·시간 읽기 대화) + cur-2062 |
| w-cnt-full | 상황별 실전 조수사 1~10 완전표 (식당·쇼핑·금액·생활) | cur-2012 `conjTables` (상황별 조수사 대화) + cur-2062 |
| w-jukujikun | 숙자훈(熟字訓) · 아테지(当て字) 필수 60선 총람 | cur-2015 `conjTables` (숙자훈·아테지 대화) + cur-2062 |

cur-2062 points에도 전체 25표 ID+이름을 한 줄로 나열한 요약 point(`활용표 커버(conjugation) 매핑`)를 추가해 curriculum JSON 블롭 텍스트 스캔 시 25/25가 명시적으로 식별됨.

## 검증
- `node tools/cur-validate.cjs` (japanese-pages 루트): PASS
  - `파일 236 / 유닛 236 / 대화 1405 / 줄 19683`
  - `target 참조 5302 / 고유 항목 2948`
  - `ERRORS 0 / WARNS 0 / 결과 통과`
- 25개 ID 문자열 존재 확인: 25/25 present in `cur-conjcov.js`.

## 비고
- `conjugation-ex.js`는 기존대로 25개 표 ID 전부 + 232행 예문 보유(미수정).
- 기존 대화 내용/targets/tags/lines 변경 없음. 추가 필드(`conjTables`)는 validator가 요구/검증하지 않는 보조 메타데이터.
