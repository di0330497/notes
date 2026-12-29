# eval-dict2-round-037

- 평가자: Evaluator (read-only)
- 루브릭: `C:/Users/user/Downloads/japanese-pages/eo/rubrics/rubric-dict-v2.md`
- 범위: `j/2b10e90aebe237af55/data/{grammar.js,conjugation.js,conjugation-ex.js,patterns.js,colloquial.js,colloquial-2.js,pitch.js,expressions.js,pos-*.js}` + `curriculum/*.js` + `index.html,js/app.js,js/ui.js`
- 이전 결과 참고: 없음

## R1. D1 정합성
- 검사: `rg -n "reportage|renderReport"` (범위 내 data 파일 + index/ui/app + curriculum)
- 결과: 매치 0건
- 판정: **PASS**

## R2. D2 스키마/필수필드 (7종 공통)
- 검사 방법: Node(vm)로 각 데이터 파일 로드 후 전수 점검(필수필드, 빈 ex, 깨진 후리가나/대괄호, 중복키, 빈 desc/rule/mean/note).
- 로드 결과: grammar=552, conjugation=25, conjugation-ex=25(keys), patterns=698, colloquial(SPOKEN)=61, colloquial-2 merge(+14)=75, pitch=23, expressions=604, pos-noun=12, pos-verb=9, pos-fukushi(POS_ADV)=20, pos-josa=26, pos-keiyou-2 merge(+195)=919 total POS_WORDS, pos-other=17, pos-wasei=5, pos-words=724, curriculum files=236 units=236 lines=19683.
- **FAIL** (깨진 후리가나/대괄호 마크업):
  1. `j/2b10e90aebe237af55/data/grammar.js:8100` `GRAMMAR[496]` t=`～まじ／～まい（문어 정리）` ex[0].s — `二度|にど]` 여는 `[` 누락(깨진 후리가나). s=`こんな[失敗|しっぱい]は[二度|にど]と{[す]るまい}と[決|き]めた。`
  2. `j/2b10e90aebe237af55/data/grammar.js` `GRAMMAR[542]` t=`～てのこと` ex[0].s — 유효 후리가나 제거 후 잔여 `[`/`]` 존재(깨진 대괄호). s=`[黙|だま]って[見|み]て[い]たのも、[君|きみ]が[自分|じぶん]で[気|き]づくのを{[待|ま]ってのこと}だ。`
  3. `j/2b10e90aebe237af55/data/expressions.js:4` (minified) `EXPR[600]` expr=`ぴったり` ex[0].s — 유효 후리가나 제거 후 잔여 `[`/`]` 존재(깨진 대괄호 마크업). s=`うん、Lのほうが{[ぴったり]}だよ！しかも[今日|きょう]まで{[二割|にわり][引|び]き}だって。`
  4.1. `j/2b10e90aebe237af55/data/pos-keiyou-2.js:45` POS_KEIYOU2 idx=42 w=`不便` ex[0].s — 파이프 없는 bare `[...]` 토큰(후리가나 규격 `[표기|읽기]` 위반). s=`[バス]の[本数|ほんすう]が[少|すく]なくて[交通|こうつう]が{[不便|ふべん]}だ。`
  4.2. `j/2b10e90aebe237af55/data/pos-keiyou-2.js:67` POS_KEIYOU2 idx=50 w=`[今朝|けさ]` ex[0].s — 파이프 없는 bare `[...]` 토큰(후리가나 규격 `[표기|읽기]` 위반). s=`{[今朝|けさ]}は[コーヒー]を[一杯|いっぱい]だけ[飲|の]んだ。`
  4.3. `j/2b10e90aebe237af55/data/pos-keiyou-2.js:78` POS_KEIYOU2 idx=61 w=`[小雨|こさめ]` ex[0].s — 파이프 없는 bare `[...]` 토큰(후리가나 규격 `[표기|읽기]` 위반). s=`{[小雨|こさめ]}が[パラパラ][降|ふ]ってきたから[傘|かさ]を[差|さ]そう。`
  4.4. `j/2b10e90aebe237af55/data/pos-keiyou-2.js:107` POS_KEIYOU2 idx=90 w=`[博士|はかせ]` ex[0].s — 파이프 없는 bare `[...]` 토큰(후리가나 규격 `[표기|읽기]` 위반). s=`[彼|かれ]は[ロボット][工学|こうがく]の{[博士|はかせ]}と[呼|よ]ばれている。`
  4.5. `j/2b10e90aebe237af55/data/pos-keiyou-2.js:165` POS_KEIYOU2 idx=148 w=`[着替え|きがえ]` ex[0].s — 파이프 없는 bare `[...]` 토큰(후리가나 규격 `[표기|읽기]` 위반). s=`[ジム]に[行|い]くから{[着替|きが]え}のシャツをカバンに[入|い]れた。`
  4.6. `j/2b10e90aebe237af55/data/pos-keiyou-2.js:203` POS_KEIYOU2 idx=186 w=`[生憎|あいにく]` ex[0].s — 파이프 없는 bare `[...]` 토큰(후리가나 규격 `[표기|읽기]` 위반). s=`{[生憎|あいにく]}ですが、[担当者|たんとうしゃ]は[ただいま][外出中|がいしゅつちゅう]です。`
  5. `j/2b10e90aebe237af55/data/curriculum/*.js` stray bare-bracket 59건 (유효 `[kanji|reading]` 제거 후 잔여 `[`/`]`). 대표 사례:
     - `cur-02.js` cur-291 lines[4] s=`いいですね。でも、[私|わたし]は{[あまり]}コーヒーを[飲|の]みません。`
     - `cur-03.js` cur-011 lines[3] s=`わあ、ちゃわんだ。…でも、[私|わたし]は[姉|あね]に[二|ふた]つ{[もらいました]}よ。`
     - `cur-13.js` cur-049 lines[12] s=`でも、[人気|にんき]の[先生|せんせい]のところは[空|あ]きが[ある]{わけがない}ですよね。`
     - `cur-17.js` cur-067 lines[7] s=`[後輩|こうはい]から。[先週|せんしゅう]の[誕生日|たんじょうび]にプレゼントを{[あげた]}から、そのお[礼|れい]かな。`
     - `cur-18.js` cur-350 lines[2] s=`はーい。…そういえば、[大学|だいがく]の[食堂|しょくどう]、[来月|らいげつ]からメニューが[変|か]わる{[ということだ]}よ。`
     - `cur-57.js` cur-497 lines[6] s=`それは[ムカつく]ね。`
     - `cur-59.js` cur-238 lines[0] s=`そういえば、[今日|きょう]はいいこと{[ずくめ]}ですね、[新|あたら]しいケーキに、[席|せき]も[空|あ]いてて。`
     - `cur-83.js` cur-730 lines[1] s=`うん、{[気|き]が[長|なが]い}[方|ほう][だから]、[待|ま]てるんだよ。`
     - `cur-84.js` cur-740 lines[2] s=`[昨日|きのう]の[映画|えいが]、{[拉致|らち]}される[場面|ばめん]が[怖|こわ]かったね。[心|こころ]が[ドキドキ]したよ。`
     - `cur-91.js` cur-796 lines[4] s=`[先輩|せんぱい]の[おすすめ]ですね。[山|やま]で[読|よ]むのもいいですね。`
     - `cur-94.js` cur-859 lines[3] s=`[本当|ほんとう]に。[タグ]も[似|に]てるから、[取|と]り[違|ちが]えそうだよ。`
     - `cur-96.js` cur-867 lines[10] s=`{[海苔|のり]}の[おにぎり]も[温|あた]ためてきたよ。`
     - (총 59건; 전체 목록은 동일 패턴의 bare `[...]` 마크업)
- 중복키: grammar t / patterns pat / expressions expr / conjugation id 중복 0건.
- 빈 ex / 필수필드 누락 / 빈 desc: 위 9건(grammar/expr/pos-keiyou-2) + curriculum 59건 외 명백한 누락 0건.
- 판정: **FAIL** (깨진 후리가나/마크업 68건: grammar 2, expressions 1, pos-keiyou-2 6, curriculum 59)

## R3. D2 내용 품질 (명백 오류만)
- 검사: ko 일본어 잔존(한자/가나 비율 과다) 휴리스틱, 깨진 문자(U+FFFD/제어문자), 빈 설명/노트.
- 결과: 깨진 문자 0건. 명백한 ko 일본어 잔존(>=4자 및 비율>25%) 0건. 빈 desc/rule/mean/note 0건(스키마 로드 가능한 범위).
- 참고: R2에서 적출한 깨진 대괄호 마크업은 R2로 집계(중복 FAIL 처리 안 함).
- 판정: **PASS**

## R4. D3 커버리지 ↔ 실제 표기
- conjugation: 25개 표, 총 232행 (스크립트 집계).
- conjugation-ex: 25개 키 모두 존재, 각 표의 모든 행에 예문 엔트리 존재(exRows == rows, 25/25).
- 커리큘럼 연계(참고): cur-validate target 참조 5302 / 고유 target 2948 (R5 도구 출력).
- 약한 행(표에 행은 있으나 예문/커리큘럼 명시 없음): 0건 식별.
- 판정: **PASS**

## R5. 자동검증/참조 정합성
- `node tools/cur-validate.cjs` 실행 결과: `파일 236 / 유닛 236 / 대화 1405 / 줄 19683 / target 참조 5302 / 고유 참조 2948 / ERRORS 0 / WARNS 0 / ✅ 통과`
- index.html 스크립트/데이터 참조: `js/app.js`(defer), `js/ui.js`(defer) 존재 확인 (`j/2b10e90aebe237af55/index.html:178-179`, 파일 실존). 데이터 로드는 app/ui 내부 로직 의존(정적 존재 확인만 수행).
- 판정: **PASS**

## 종합
- FAIL 항목: R2 (깨진 후리가나/대괄호 마크업 68건)
- PASS 항목: R1, R3, R4, R5

VERDICT: FAIL(items: R2 broken-furigana/bracket-markup grammar.js:8100(GRAMMAR[496]), grammar.js:8837(GRAMMAR[542]), expressions.js:4(EXPR[600]), pos-keiyou-2.js:45/67/78/107/165/203(6), curriculum/* 59건)
