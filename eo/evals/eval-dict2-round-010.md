# eval-dict2-round-010

- 평가자: Evaluator (read-only)
- 일시: 2026-12-29
- 루브릭: `eo/rubrics/rubric-dict-v2.md` (파일 자체는 인코딩 깨짐 상태였으나, 과업 지시의 R1~R5 기준을 따름)
- 이전 결과 참고: 없음
- 판정 원칙: 명백한 FAIL만 FAIL. ko의 정상 한국어/일본어 표기는 모지바케로 오판하지 않음(실제 U+FFFD/제어문자/깨진 바이트 증거 있을 때만 FAIL).

## 범위
- `j/2b10e90aebe237af55/data/grammar.js`, `conjugation.js`, `conjugation-ex.js`, `patterns.js`, `colloquial.js`, `colloquial-2.js`, `pitch.js`, `expressions.js`, `pos-*.js`
- `j/2b10e90aebe237af55/data/curriculum/*.js` (236 files)
- `j/2b10e90aebe237af55/index.html`, `j/2b10e90aebe237af55/js/app.js`, `j/2b10e90aebe237af55/js/ui.js`

## R1. D1 잔존 참조 (readable/reportage/renderReport)
- **PASS**
- 근거: PowerShell `Select-String -Path <scope files> -Pattern "readable|reportage|renderReport"` 실행 결과 매치 0건.

## R2. D2 스키마/필수필드 (7종)
- **FAIL**
- 검사 방법: Node `vm`으로 각 데이터 파일 로드 후 필수필드/빈값/중복키/빈 ex/빈 desc/rule/mean/note 검사.
- 로드/개수 확인:
  - `grammar.js` GRAMMAR: 552개
  - `patterns.js` PATS: 698개
  - `expressions.js` EXPR: 604개
  - `colloquial.js`+`colloquial-2.js` SPOKEN: 75개 (61+14 push)
  - `pitch.js` PITCH: 23개
  - `conjugation.js` CONJ: 25개
  - `conjugation-ex.js` CONJ_EX: 25 keys (total cells 852, filled 114)
  - `pos-noun.js` POS_NOUN: 12 / `pos-verb.js` POS_VERB: 9 / `pos-fukushi.js` POS_ADV: 20 / `pos-josa.js` POS_JOSA: 26 / `pos-other.js` POS_OTHER: 17 / `pos-wasei.js` POS_WASEI: 5
  - `pos-words.js`+`pos-keiyou-2.js` POS_WORDS: 919
- PASS 세부:
  - grammar(t,lv,ex,s,ko): 필수필드 누락 0, ex 빈 배열 0, ex.s/ko 빈값 0, 중복 t 0, 빈 desc 0.
  - patterns(pat,lv,mean,ex): 필수필드 누락 0, ex 빈 배열 0, ex.s/ko 빈값 0, 중복 pat 0, 빈 mean 0.
  - expressions(expr,mean,ex): 필수필드 누락 0, ex 빈 배열 0, ex.s/ko 빈값 0, 중복 expr 0, 빈 mean 0.
  - spoken(t,lv,ex or forms): 필수필드(t,lv) 누락 0, ex/forms 둘 다 없는 항목 0, ex 항목의 s/ko 빈값 0.
  - pitch(t,lv,rule/forms/ex): 필수필드(t,lv) 누락 0, rule/forms/ex 모두 없는 항목 0.
  - conjugation(id,t,rows): 필수필드 누락 0, rows 빈값 0, 중복 id 0.
  - POS_WORDS(w,r,m,lv,ex): 필수필드 누락 0, ex.s/ko 빈값 0, 빈 m/r 0.
  - POS table류(pos-noun/verb/fukushi/josa/other): t/lv/ex 필수필드 누락 0, ex.s/ko 빈값 0, 빈 desc/mean 0.
- FAIL 근거(명백):
  1. `j/2b10e90aebe237af55/data/pos-wasei.js` POS_WASEI[0] id=`ws-seikatsu` t="和製漢語(わせいかんご) — 생활·사회" : `ex` 필드 없음(빈예문/필수필드 누락).
  2. `j/2b10e90aebe237af55/data/pos-wasei.js` POS_WASEI[1] id=`ws-mono` t="和製漢語 — 사물·과학·도구" : `ex` 필드 없음.
  3. `j/2b10e90aebe237af55/data/pos-wasei.js` POS_WASEI[2] id=`ws-jukuji` t="熟字訓(じゅくじくん) — 한자 덩어리째 훈으로 읽는 말" : `ex` 필드 없음.
  4. `j/2b10e90aebe237af55/data/pos-wasei.js` POS_WASEI[3] id=`ws-ateji` t="当て字(あてじ) — 소리나 뜻만 빌린 한자" : `ex` 필드 없음.
  5. `j/2b10e90aebe237af55/data/pos-wasei.js` POS_WASEI[4] id=`ws-doon` t="同音異義(どうおんいぎ) — 한글 발음은 같지만 일본어는 다른 말" : `ex` 필드 없음.
- 참고(FAIL 아님): POS_WORDS에서 w|r 중복 6건 발견(예: `やっぱり|やっぱり` idx333/first15, `むすこ|むすこ` idx437/first177, `むすめ|むすめ` idx439/first175, `あの|あの` idx487/first396, `ちょっと|ちょっと` idx489/first21, `[下手|へた]|へた` idx904/first708). 루브릭의 명시적 중복키 기준(grammar t / patterns pat / expr expr / conj id)에는 해당하지 않아 FAIL로 판정하지 않음.

## R3. D2 깨진 문자/빈필드/후리가나/ko 잔존
- **FAIL** (R2의 pos-wasei 빈예문과 동일 원인)
- PASS 세부:
  - 깨진 문자/대체문자/제어문자(U+FFFD, C0 제어문자): scope 내 데이터 파일(grammar/patterns/expressions/colloquial/pitch/conjugation/conjugation-ex/pos-* + curriculum 236파일) 전수 스캔 결과 0건.
  - 깨진 후리가나: `[kanji|reading]` 괄호 불균형/빈쪽/다중파이프 검사 결과 scope 내 0건(데이터 파일 + curriculum 236파일).
  - 빈 desc/rule/mean/note: 존재하는 필드 기준 검사 결과 0건(grammar desc, patterns mean, expressions mean, colloquial/pitch desc/rule/mean/note, conj/pos table desc/mean/rule/note, POS_WORDS n/mean/rule/desc/note 해당 필드).
  - ko 일본어 잔존(명백): ex.ko가 일본어 문자만 있고 한국어가 없는 케이스 0건. (한국어+일본어 병기는 정상으로 취급)
- FAIL 근거:
  - `pos-wasei.js` 5개 항목(ws-seikatsu/ws-mono/ws-jukuji/ws-ateji/ws-doon) 예문(`ex`) 부재.

## R4. D3 활용표 25표 232행 대표 형태/문법 커버리지
- **PASS**
- 근거(구조):
  - `conjugation.js` CONJ 25표, 총 232행 확인(`v-grp 4, v-g1 13, v-g2 13, v-g3 13, v-onbin 6, v-jita 20, v-hojo 11, a-i 10, a-na 10, a-futsu 4, c-form 8, c-cond 4, c-juju 3, x-aux 11, k-tbl 13, k-baito 8, w-kosoado 8, w-counter 11, w-date 7, w-q 10, w-adv 15, w-cal-full 7, w-time-full 5, w-cnt-full 12, w-jukujikun 6` = 232).
  - `conjugation-ex.js` CONJ_EX 25키가 CONJ id와 1:1 대응, 각 표 행 수 일치(25/25).
- 근거(명시적 존재):
  - conjugation-ex 셀 예문이 채워진 행: 88/232행(행 내 1개 이상 예문 셀 존재). 채움이 있는 표: v-grp, v-onbin, v-hojo, a-na, c-form, c-juju, x-aux, k-tbl, k-baito, w-counter, w-date, w-q, w-adv, w-cal-full, w-time-full, w-cnt-full, w-jukujikun.
  - conjugation-ex 셀이 비어 있는 나머지 144행은 주로 기본 활용 패러다임/대조표(v-g1/v-g2/v-g3 전 행, v-jita 전 행, a-i/a-futsu/c-cond/w-kosoado 전 행 등)이며, curriculum 전수 스캔에서 대응 문법/형태 용어가 명시적으로 확인됨: targets 6453 / points 2734 / tags 6904 / lines s 39366 기준으로 `ます형, ない형, て형, た형, 가능형, 의지형, 명령형, 금지형, 조건형, 수동형, 사역형, 사역수동, 음편, 자동사, 타동사, 보조동사, い형용사, な형용사, 보통형, 접속, 수수, 조동사, 경어, 존경, 겸양, 코소아도, 조수사, 의문사, 부사 호응, 날짜, 시각, 숙자훈, 아테지, ば, たら, なら` 등 핵심 대표 용어 존재 확인.
- 판정: conj-ex 직접 예문 + curriculum 명시 용어/대상 커버리지로 232행 중 명백한 미커버(약한 행) 근거 없음.

## R5. 검증기/연결
- **PASS**
- `node tools/cur-validate.cjs` 실행 결과:
  - `파일 236 / 단원 236 / 유닛 1405 / 줄 19683`
  - `target 참조 5302 / 고유 키 2948`
  - `ERRORS 0`
  - `WARNS 0`
  - `✅ 통과`
- `j/2b10e90aebe237af55/index.html` 스크립트 링크 확인:
  - line 969: `<script src="js/app.js?v=20261222-cur1"></script>`
  - line 970: `<script src="js/ui.js?v=20261222-cur1"></script>`

## 종합
- R1 PASS / R2 FAIL / R3 FAIL / R4 PASS / R5 PASS
- 명백한 FAIL 항목: pos-wasei.js의 5개 테이블 항목(ws-seikatsu, ws-mono, ws-jukuji, ws-ateji, ws-doon)에 `ex` 필드 부재.

VERDICT: FAIL(items: R2.pos-wasei.missing-ex[ws-seikatsu,ws-mono,ws-jukuji,ws-ateji,ws-doon], R3.pos-wasei.empty-examples[ws-seikatsu,ws-mono,ws-jukuji,ws-ateji,ws-doon])
