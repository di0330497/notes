# 품사 장면 배치 P11 — 4장면 신설

출력 파일 (write 한 번): C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/data/dialogue-pos-12.js
먼저 읽을 것: C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/data/dialogue-pos-01.js (구조·형식 모방), C:/Users/user/Downloads/japanese-pages/j/2b10e90aebe237af55/build/continuity/DIALOGUE-PROCEDURE.md, WORLD.md, BACKGROUND.md, NATIVE-REVIEW-20.md

## 규칙

- DIALOGS.push(...); 장면 객체 형식은 dialogue-pos-01.js와 동일(id·title·scene·place·lv·chars·cast·__castDone·lines·tags). id는 아래 지정대로.
- 장면당 12–20줄, 화자 2–3명, 고정 인물 직업·말투 유지(WORLD.md). 도쿄·가나가와 2026 실제 배경.
- 각 장면의 단어 3개를 대사 속에서 자연히 쓴다. 단어·문법을 설명하는 대사 금지, 간판 읽기 금지, 화제를 단어를 위해 바꾸지 않는다. want→obstacle→change 흐름, 마지막에 결정·수락·거절 중 하나가 남는다.
- 단어가 든 줄에는 item: "품사 · <단어>" 태그를 단다. 조수사(〜로 시작하는 단어)는 숫자+조수사 형태로 쓴다(예: 三篇, 二艘).
- 모든 한자 [漢字|よみ], 전 줄 ko. 줄머리 …… 금지, 장면당 최대 1개.
- 검증: Node vm 파싱, 지정 id 전부 존재, 단어 전부 stripped 본문에 등장, ko 전 줄, bare kanji 0, 줄머리 …… 0. 보고에 장면별 단어와 자랑 줄 1개씩.

## 장면 배정

### p133 [wasei/jukuji] 힌트: 일상 숙어 장면
- 七夕 | 읽-たなばた | lv4 | 칠석 | 사전예: 七夕に短冊を書く。

### p134 [wasei/mono] 힌트: 물건 이름 장면
- 湯気 | 읽-ゆげ | lv4 | 김 | 사전예: 味噌汁から湯気が立つ。

### p135 [rentai/rentai] 힌트: 명사를 꾸며 말하는 장면
- とんだ | 읽-とんだ | lv1 | 엉뚱한, 뜻밖의 | 사전예: とんだ災難でしたね。
- わが | 읽-わが | lv2 | 우리, 나의 | 사전예: 我が社の方針です。
- あくる | 읽-あくる | lv1 | 다음, 이튿 | 사전예: 明くる日、また同じ場所で会った。

### p136 [rentai/rentai] 힌트: 명사를 꾸며 말하는 장면
- いかなる | 읽-いかなる | lv1 | 어떠한 (문어) | 사전예: いかなる理由があっても許されない。
