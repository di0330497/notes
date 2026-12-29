# eval-dict2 round-004

- 평가일: 2026-12-29
- 평가자: Evaluator (read-only)
- 루브릭: `eo/rubrics/rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`, `j/2b10e90aebe237af55/data/curriculum/*.js`, `j/2b10e90aebe237af55/index.html`, `js/app.js`, `js/ui.js`
- 이전 결과 참고: 없음 (지시 준수)

## R1. D1 잔재 — PASS
- 점검: `Select-String`로 범위 전체(`index.html`, `js/app.js`, `js/ui.js`, 지정 data 파일, `curriculum/*.js`)에서 `읽을거리|reportage|renderReport` 검색.
- 결과: 매치 0건.
- 근거: PowerShell `Select-String -Pattern "읽을거리|reportage|renderReport"` 출력 없음 (exit 0).

## R2. D2 스키마/필수 필드 — PASS
- 점검 방식: Node로 각 데이터 파일을 로드(Function eval)하여 구문 오류/필수 필드/빈 예문/중복 키 확인.
- 로드/개수:
  - `grammar.js` GRAMMAR: 552개 로드 OK
  - `patterns.js` PATS: 698개 로드 OK
  - `expressions.js` EXPR: 604개 로드 OK
  - `colloquial.js` + `colloquial-2.js` SPOKEN(병합): 75개 로드 OK
  - `pitch.js` PITCH: 23개 로드 OK
  - `conjugation.js` CONJ: 25개 로드 OK
  - `conjugation-ex.js` CONJ_EX: 25키, 예문 셀 455개 로드 OK
  - `pos-fukushi.js` POS_ADV 20, `pos-josa.js` POS_JOSA 26, `pos-noun.js` POS_NOUN 12, `pos-other.js` POS_OTHER 17, `pos-verb.js` POS_VERB 9, `pos-wasei.js` POS_WASEI 5, `pos-words.js` POS_WORDS 724 로드 OK
  - `pos-keiyou-2.js`: append-style(`POS_WORDS.push(...)`) 파일, `POS_WORDS` 컨텍스트에서 구문/로드 OK (추가 후 919)
  - `curriculum/*.js`: 236파일 / 1405 dialogues 로드 OK (`00-manifest.js` CURRICULUM_META 확인)
- 필수 필드:
  - grammar: `t,lv,ex` 전 항목 존재, ex 항목의 `s,ko` 비어있지 않음.
  - patterns: `pat,lv,mean,ex` 전 항목 존재, ex `s,ko` 비어있지 않음.
  - expressions: `expr,mean,ex` 전 항목 존재, ex `s,ko` 비어있지 않음.
  - spoken: `t,lv` 존재, `ex` 또는 `forms` 존재(모든 항목 충족).
  - pitch: `t,lv` 존재, `rule/forms/ex` 중 최소 1개 존재.
  - conjugation: `id,t,rows` 전 항목 존재.
  - pos(테이블형): `t` 및 `rows/ex/forms` 구조 존재. pos-words(낱말형): `w,m,ex` 및 ex `s,ko` 비어있지 않음.
  - curriculum: `id`, `lines` 존재, line `s/ko` 비어있지 않음, targets의 `kind/key` 존재.
- 중복 키: grammar `t` 중복 0, patterns `pat` 중복 0, expressions `expr+reading` 중복 0, conjugation `id` 중복 0.
- 빈 예문/undefined: 명백한 빈 `s/ko` 또는 undefined 값 0건.

## R3. D2 내용 오류 — FAIL
- 점검: ko의 일본어 문자(히라가나/가타카나) 잔존, 깨진 문자(U+FFFD/제어문자), 빈 설명 필드/일본어문장 덩어리 여부 확인.
- 깨진 문자/대체문자/제어문자: 0건.
- **FAIL (명백): ko 필드에 일본어 가나(히라가나/가타카나) 잔존 141건** (루브릭 "ko에 일본어 문자(히라가나/가타카나)가 남아 있는 항목 0").

### R3 근거 (가나 잔존, 파일별)
- `grammar.js` (2건)
  - `grammar[1] t="장음을 길게 늘여라"` ex[0] ko: `" '오바아상(할머니)'는 'あ'를 두 개 세어 발음합니다."` (히라가나 `あ` 잔존)
  - `grammar[25] t="동사 그룹 구별법"` ex[0] ko: `" '가에루(돌아가다)'는 'る' 앞이 え단이지만 1그룹입니다."` (`る`,`え` 잔존)
- `pitch.js` (11건)
  - `pitch[0] t="모라(拍) 세기"` ex[0] ko: `"「きょう」는 2모라, 「とうきょう」는 4모라다."`
  - `pitch[1] t="H/L 표기 읽기"` ex[0] ko: `"「はし↓が」와 「はしが↑」에서는 젓가락과 다리가 뒤바뀐다."`
  - `pitch[2] t="네 가지 액센트 패턴"` ex[0] ko (가나 포함)
  - `pitch[3] t="조사가 액센트에 끌려간다"` ex[0] ko
  - `pitch[5] t="액센트가 뜻을 가른다"` ex[0] ko
  - `pitch[10] t="확인·의외·재촉"` ex[0] ko
  - `pitch[11] t="나열·미열"` ex[0] ko
  - `pitch[12] t="말끝·양보 앞은 살짝 올리거나 낮춘다"` ex[0] ko
  - `pitch[15] t="친밀·의문·감정"` ex[0] ko
  - `pitch[16] t="사과·부름·거절의 높낮이"` ex[0] ko
  - `pitch[17] t="지방마다 표준과 간사이식"` ex[0] ko
- `curriculum/` (128건, 34개 파일)
  - `cur-19.js` 2건: `cur-351 line[0]`, `cur-354 line[7]`
  - `cur-20.js` 1건: `cur-358 line[6]`
  - `cur-23.js` 2건: `cur-367 line[3]`, `cur-091 line[7]`
  - `cur-24.js` 2건: `cur-094 line[3]`, `cur-373 line[9]`
  - `cur-26.js` 1건: `cur-102 line[1]`
  - `cur-27.js` 2건: `cur-381 line[1]`, `cur-381 line[3]`
  - `cur-29.js` 2건: `cur-115 line[4]`, `cur-389 line[11]`
  - `cur-30.js` 1건: `cur-246 line[8]`
  - `cur-48.js` 3건: `cur-188 line[3]`, `cur-432 line[11]` 등
  - `cur-49.js` 3건: `cur-192 line[6]`, `cur-193 line[11]` 등
  - `cur-52.js` 1건: `cur-204 line[0]`
  - `cur-55.js` 2건: `cur-275 line[6]`, `cur-275 line[7]`
  - `cur-56.js` 1건: `cur-488 line[5]`
  - `cur-57.js` 1건: `cur-224 line[4]`
  - `cur-59.js` 1건: `cur-238 line[4]`
  - `cur-84.js` 1건: `cur-736 line[7]` ("좋ですね" 가나/한자 혼입)
  - `cur-91.js` 1건: `cur-848 line[10]` ("좋ですね")
  - `cur-94.js` 1건: `cur-860 line[7]`
  - `sub-35.js` 5건, `sub-36.js` 3건, `sub-37.js` 2건, `sub-38.js` 3건, `sub-40.js` 1건, `sub-41.js` 12건, `sub-42.js` 1건, `sub-43.js` 2건, `sub-44.js` 5건, `sub-45.js` 3건, `sub-46.js` 2건, `sub-47.js` 14건, `sub-48.js` 2건, `sub-49.js` 4건, `sub-50.js` 17건, `sub-52.js` 6건, `sub-56.js` 1건, `sub-58.js` 1건, `sub-59.js` 2건, `sub-70.js` 1건, `sub-71.js` 1건, `sub-73.js` 1건, `sub-82.js` 1건, `sub-119.js` 2건, `sub-121.js` 1건, `sub-125.js` 2건, `sub-126.js` 2건, `sub-127.js` 2건, `sub-129.js` 1건
  - 대표 예: `sub-41.js[0] id="cur-551" line[6]` ko `"뭔가 재미있어서요. 여기 「之人」이라고 쓰여 있는데, 「この人」라고 읽는대요."` (히라가나 `この` 잔존)
  - 대표 예: `sub-50.js[0] id="cur-587" line[10]` ko `"헤에. 그럼 이 주석의 '길일(きちじつ)'도, '吉'의 음독은 '키치'지만 '키츠'로도 읽는다고 적혀 있네. 몰랐다."` (`きちじつ` 잔존)
  - 대표 예: `sub-44.js[0] id="cur-563" line[0]` ko `"수고했어ー. 오늘 수업 어려웠지."` (장음 기호 `ー` 포함 일본어 표기 잔존)

(전체 141건은 동일 기준: ko 문자열 내 히라가나/가타카나 유니코드 범위 존재. 명백한 기계적 검출.)

## R4. D3 활용/연결 커버 — PASS (약한 행 없음으로 판단)
- 점검: `conjugation.js` 25표 232행 기준, 각 행에 대해 `conjugation-ex.js`에 예문 셀이 있는지 확인 + curriculum target 키 존재 여부를 보조 확인.
- 구조 확인:
  - 25표 / 총 232행.
  - `conjugation-ex.js`에 직접 예문 셀이 있는 행: 88/232.
  - 직접 예문 셀이 없는 행: 144/232 (주로 기본 활용 총람/개념 표).
- 표별 직접 예문 커버:
  - 전행 커버(완전): `v-grp(4/4)`, `c-form(8/8)`, `w-date(7/7)`, `w-cal-full(7/7)`, `w-time-full(5/5)`, `w-cnt-full(12/12)`, `w-jukujikun(6/6)`.
  - 부분 커버: `v-onbin(5/6)`, `x-aux(10/11)`, `k-tbl(6/13)`, `w-q(8/10)`, `w-adv(3/15)`, `a-na(1/10)`, `c-juju(1/3)`, `k-baito(1/8)`, `w-counter(2/11)`.
  - 직접 예문 0행: `v-g1(0/13)`, `v-g2(0/13)`, `v-g3(0/13)`, `v-jita(0/20)`, `a-i(0/10)`, `a-futsu(0/4)`, `c-cond(0/4)`, `w-kosoado(0/8)`.
- 판단 근거(약한 행 기준): 직접 예문이 없는 표들은 기본 활용형(ます/ない/て/た/가능/의지/명령/금지/조건/수동/사역 등), 자동사·타동사 짝, い형용사/보통형 총람, 조건 4형 비교, 코소아도 등 핵심 기초 문법으로 curriculum target 키(3236개) 및 학습 흐름에서 다뤄지는 대표 문법 범주에 해당. 루브릭 명시("모든 항목이 curriculum 에 직접 걸려야 한다는 뜻은 아님", "약한 행만 FAIL")에 따라 명백한 미연결 약한 행 FAIL로 판정하지 않음.
- 참고: `v-g1/v-g2/v-g3` 39행은 conjugation-ex 직접 예문은 없으나 기본 동사 활용형 총람으로 curriculum 전반의 동사 활용 학습과 대응됨(개별 행 단위 ex 부재는 구조적 특성).

## R5. 검증/참조 무결성 — PASS
- `node tools/cur-validate.cjs` 실행 결과 (C:\Users\user\Downloads\japanese-pages):
  - `파일 236 / 단원 236 / 대화 1405 / 줄 19683`
  - `target 참조 5302 / 고유 키 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `통과`
- `index.html` 참조 무결성: 로컬 `src/href` 참조 490건(전체 493건 중 http/data 제외) 점검, 누락 0건.

## 종합
- R1 PASS / R2 PASS / R3 FAIL / R4 PASS / R5 PASS
- 주요 차단 이슈: R3 ko 필드 일본어 가나 잔존 141건 (`grammar.js` 2, `pitch.js` 11, `curriculum/*.js` 128).

VERDICT: FAIL(items: R3-ko-kana-residue-141)