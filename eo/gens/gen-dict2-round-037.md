# gen-dict2-round-037

- Role: Generator (fix pass)
- Input eval: C:/Users/user/Downloads/japanese-pages/eo/evals/eval-dict2-round-037.md
- Verdict handled: FAIL -> fixed all listed R2 broken-furigana/bracket-markup items (68 locations)

## What was broken
All 68 were stray '[' / ']' characters remaining after removing valid furigana tokens [kanji|reading].
Patterns:
- bare bracket around kana/katakana/latin word with no pipe (e.g. [あまり], [コーヒー], [Wi-Fi], [ぴったり], [すぐ]) -> not valid furigana, not project emphasis markup.
- bare bracket around a single kana inside a valid-looking sentence (e.g. [い], [す], [な]) -> broken markup.
- malformed nested bracket wrapping a phrase that already contained valid furigana inside (e.g. {[めったに[行|い]かない]} ) -> outer brackets stray.

Project convention (confirmed from surrounding entries): furigana = [kanji|reading], emphasis = {…}. Bare [...] without pipe is not a valid form here, so fixes removed the stray brackets while preserving inner text / inner valid furigana.

## Fixes applied (68)

### grammar.js (2)
- GRAMMAR[496] t=～まじ／～まい（문어 정리） ex[0].s
  - before: こんな[失敗|しっぱい]は[二度|にど]と{[す]るまい}と[決|き]めた。
  - after:  こんな[失敗|しっぱい]は[二度|にど]と{するまい}と[決|き]めた。
  - reason: bare [す] (no pipe) removed; meaning/grammar point preserved.
- GRAMMAR[542] t=～てのこと ex[0].s
  - before: [黙|だま]って[見|み]て[い]たのも、[君|きみ]が[自分|じぶん]で[気|き]づくのを{[待|ま]ってのこと}だ。
  - after:  [黙|だま]って[見|み]ていたのも、[君|きみ]が[自分|じぶん]で[気|き]づくのを{[待|ま]ってのこと}だ。
  - reason: stray [い] removed.

### expressions.js (1)
- EXPR[600] expr=ぴったり ex[0].s
  - before: うん、Lのほうが{[ぴったり]}だよ！しかも[今日|きょう]まで{[二割|にわり][引|び]き}だって。
  - after:  うん、Lのほうが{ぴったり}だよ！しかも[今日|きょう]まで{[二割|にわり][引|び]き}だって。

### pos-keiyou-2.js (6)
- POS_WORDS(push)[42] w=不便 ex[0].s: [バス] -> バス
- POS_WORDS(push)[50] w=[今朝|けさ] ex[0].s: [コーヒー] -> コーヒー
- POS_WORDS(push)[61] w=[小雨|こさめ] ex[0].s: [パラパラ] -> パラパラ
- POS_WORDS(push)[90] w=[博士|はかせ] ex[0].s: [ロボット] -> ロボット
- POS_WORDS(push)[148] w=[着替え|きがえ] ex[0].s: [ジム] -> ジム
- POS_WORDS(push)[186] w=[生憎|あいにく] ex[0].s: [ただいま] -> ただいま

### curriculum/*.js (59)
All fixed by removing stray bracket chars only (valid [X|Y] furigana preserved). Nested cases unwrapped outer brackets only.

| # | file | id | line | bare token removed | result (key fragment) |
|---|---|---|---:|---|---|
| 1 | cur-02.js | cur-291 | 4 | [あまり] | は{あまり}コーヒーを |
| 2 | cur-03.js | cur-011 | 3 | [もらいました] | {もらいました}よ |
| 3 | cur-03.js | cur-011 | 6 | [くれました] | {くれました}。 |
| 4 | cur-03.js | cur-011 | 7 | [あげたい] | {あげたい}です |
| 5 | cur-13.js | cur-049 | 12 | [ある] | が[ある]{わけがない} |
| 6 | cur-17.js | cur-067 | 7 | [あげた] | を{あげた}から |
| 7 | cur-18.js | cur-350 | 2 | [ということだ] | {ということだ}よ |
| 8 | cur-57.js | cur-497 | 6 | [ムカつく] | それはムカつくね。 |
| 9 | cur-59.js | cur-238 | 0 | [ずくめ] | {ずくめ}ですね |
| 10 | cur-83.js | cur-730 | 1 | [だから] | [方|ほう]だから、 |
| 11 | cur-84.js | cur-740 | 2 | [ドキドキ] | がドキドキしたよ |
| 12 | cur-91.js | cur-796 | 4 | [おすすめ] | のおすすめですね |
| 13 | cur-94.js | cur-859 | 3 | [タグ] | [本当|ほんとう]に。タグも |
| 14 | cur-96.js | cur-867 | 10 | [おにぎり] | のおにぎりも |
| 15 | cur-96.js | cur-916 | 6 | [パン] | の[鳥|とり]よ。パンを |
| 16 | ret-42.js | cur-516 | 8 | [コーヒー] | … あ、コーヒー{か}お[茶|ちゃ] |
| 17 | sub-104.js | cur-951 | 5 | [あまつさえ] | {あまつさえ}[財布|さいふ] |
| 18 | sub-110.js | cur-976 | 2 | [ほとんど] | {ほとんど}[並んでない|ならんでない] |
| 19 | sub-110.js | cur-976 | 5 | [めったに] | {めったに}この[店|みせ] |
| 20 | sub-110.js | cur-978 | 5 | [すぐ] | {すぐ}[片付ける|かたづける] |
| 21 | sub-110.js | cur-978 | 6 | [もう] | {もう}[開けない|あけない] |
| 22 | sub-121.js | cur-1020 | 8 | [より] | {より}、[半分こ|はんぶんこ] |
| 23 | sub-133.js | cur-1069 | 8 | [どれも] | ええ。どれも[値段|ねだん] |
| 24 | sub-161.js | cur-1186 | 8 | [はっきり] | もはっきり[出|で]てきたね |
| 25 | sub-166.js | cur-1203 | 8 | [くるくる] | でくるくるしますね |
| 26 | sub-170.js | cur-1223 | 2 | [おめでとうございます] | {おめでとうございます}！ |
| 27 | sub-170.js | cur-1223 | 10 | [おやすみなさい] | {おやすみなさい}。[明日|あした] |
| 28 | sub-182.js | cur-1272 | 6 | [スープ] | いスープを[作|つく]るね |
| 29 | sub-191.js | cur-1307 | 7 | [シャツ] | おい、シャツの{[染み|しみ]} |
| 30 | sub-198.js | cur-1334 | 13 | [ゆっくり] | ので、ゆっくりでいいですよ |
| 31 | sub-198.js | cur-1335 | 2 | [おにぎり] | ました。おにぎり、[温|あたた]めますか |
| 32 | sub-198.js | cur-1335 | 7 | [ポイント] | ます。ポイントの{[恩恵|おんけい]} |
| 33 | sub-198.js | cur-1337 | 14 | [ゆっくり] | はゆっくりしよう。 |
| 34 | sub-202.js | cur-1351 | 3 | [Wi-Fi] | じゃあWi-Fiが[大事|だいじ] |
| 35 | sub-202.js | cur-1352 | 7 | [レポート] | けます。レポート、[今日|きょう] |
| 36 | sub-55.js | cur-610 | 3 | [わたって] (nested unwrap) | {にわたって}[練習|れんしゅう] |
| 37 | sub-55.js | cur-610 | 5 | [あたって] (nested unwrap) | {にあたって}、[資料|しりょう] |
| 38 | sub-55.js | cur-610 | 15 | [おやすみ] | うん、おやすみ。 |
| 39 | sub-56.js | cur-612 | 0 | [おにぎり] | のおにぎり、{[試食|ししょく]} |
| 40 | sub-59.js | cur-602 | 9 | [い] | [見|み]ていたのも |
| 41 | sub-68.js | cur-664 | 6 | [あたって] (nested unwrap) | {にあたって}、[部屋|へや] |
| 42 | sub-68.js | cur-664 | 7 | [わたって] (nested unwrap) | {にわたって}[片付|かたづ]けてきた |
| 43 | sub-78.js | cur-752 | 4 | [あります] | が[あります]よ。 |
| 44 | sub-82.js | cur-770 | 5 | [ハナちゃん] | ねえ、{ハナちゃん}、 |
| 45 | sub-82.js | cur-770 | 6 | [ケンくん] | やったー。ケンくんも |
| 46 | sub-86.js | cur-809 | 5 | outer [ ] around めったに[行|い]かない (nested) | {めったに[行|い]かない}[店|みせ] |
| 47 | sub-86.js | cur-811 | 5 | [すぐ] | {すぐに[片付|かたづ]ける} |
| 48 | sub-86.js | cur-811 | 6 | outer [ ] around もう[買|か]わない (nested) | {もう[買|か]わない}よ |
| 49 | sub-92.js | cur-882 | 5 | outer [ ] around めったに[夜|よる]に[来|こ]ない (nested) | {めったに[夜|よる]に[来|こ]ない}のに |
| 50 | sub-92.js | cur-884 | 5 | [すぐ] | {すぐに[台所|だいどころ]へ[行|い]く} |
| 51 | sub-92.js | cur-884 | 6 | outer [ ] around もう[開|あ]けない (nested) | {もう[開|あ]けない}よ |
| 52 | sub-95.js | cur-893 | 6 | [チョコだらけ] | {チョコだらけ}じゃないケーキ |
| 53 | sub-96.js | cur-918 | 6 | [な] | [水|みず]{に}なっちゃいましたね |
| 54 | sub-97.js | cur-922 | 5 | [じゃあ] | じゃあ、コーヒーを |
| 55 | sub-97.js | cur-923 | 9 | [じゃあ] | じゃあ、[温玉|おんたま]を |
| 56 | sub-97.js | cur-925 | 5 | [じゃあ] | じゃあ、[写真|しゃしん]と |
| 57 | sub-98.js | cur-927 | 5 | outer [ ] around めったに[夜|よる]は[来|こ]ない (nested) | {めったに[夜|よる]は[来|こ]ない}のに |
| 58 | sub-98.js | cur-929 | 5 | [すぐ] | {すぐに[台所|だいどころ]へ[行|い]く} |
| 59 | sub-98.js | cur-929 | 6 | outer [ ] around もう[開|あ]けない (nested) | {もう[開|あ]けない}よ |

## Verification
- Bracket scan (same criterion: after removing valid [X|Y] furigana, no remaining '[' or ']') over grammar.js, expressions.js, pos-keiyou-2.js, curriculum/*.js: **TOTAL 0** (was 68 locations / 136 chars).
- Data files Node(vm) load: **grammar OK count=552, expressions OK count=604, pos-keiyou-2 OK push count=195**. Spot-checked all 9 fixed entries: PASS.
- Curriculum validator: `node tools/cur-validate.cjs` (run from C:/Users/user/Downloads/japanese-pages) -> **PASS** (파일 236 / 유닛 236 / 대사 1405 / 줄 19683 / target 참조 5302 / 고유 참조 2948 / ERRORS 0 / WARNS 0).

## Notes / constraints
- Only FAIL-related broken bracket markup was changed. No schema/content rewrites.
- No edits to spec/pipeline/tools.
- Nested cases (6) were unwrapped by removing only stray outer brackets; inner valid [kanji|reading] tokens were preserved.
