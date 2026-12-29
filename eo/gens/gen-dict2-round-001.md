# gen-dict2-round-001

- Date: 2026-12-29
- Role: Generator (FAIL 항목만 수정)
- Source eval: `C:\Users\user\Downloads\japanese-pages\eo\evals\eval-dict2-round-001.md` (VERDICT FAIL)

## 수정한 FAIL 항목

### R2/R3-1. `j/2b10e90aebe237af55/data/pos-wasei.js` 중괄호 불균형 (37번째 pushed POS_WORDS, w=`[乙女|おとめ]`)
- 위치: `pos-wasei.js` line 152 (pushed block, `g:"wasei", c:"jukuji", w:"[乙女|おとめ]"`)
- 원인: 예문 `s`에 여분의 `}` 1개
  - before: `{[乙女|おとめ]}の[心|こころ]}は[複雑|ふくざつ]だ。`
  - after:  `{[乙女|おとめ]}の[心|こころ]は[複雑|ふくざつ]だ。`
- 조치: `[心|こころ]}` → `[心|こころ]` (비대상어 후리가나 토큰의 불필요한 닫는 중괄호 제거, 다른 항목과 동일한 표기 관례로 정렬)

### R3-2. `j/2b10e90aebe237af55/data/pos-words.js` 빈 `n:""` 447개
- 대상: `pos-words.js` 내 POS_WORDS 724개 중 `n:""` 447개 (기존 비어있지 않은 277개는 미수정)
- `pos-keiyou-2.js`는 빈 `n` 0개로 변경 없음.
- 조치: 각 항목의 `g/c/m`(품사/분류/뜻)을 바탕으로 용법·뉘앙스·주의점을 담은 짧은 한국어 메모 1문장으로 채움.
  - 조수사(suushi): 세는 대상/단위 명시 (예: `조, 짝, 팀을(를) 세는 단위 명사`)
  - 의성어(onomat/sound): 어떤 소리인지 명시 (예: `멍멍 (개) 소리를 나타내는 의성어`)
  - 의태어(onomat/manner·feel): 태도/느낌 명시
  - 접속사(setsuzoku/*): 접속 기능 + 의미 머리말 명시
  - 연체사(rentai): 명사 수식 용법 명시
  - 감동사(kandou/*): 반응/호응/말머리 용법 명시
  - 부사(fukushi/*): 정도·빈도·시점·태도 등 범주별 용법 + 의미 머리말 명시
  - 동사/형용동사(doushi/keiyou) 빈 항목 소수: 의미 머리말 + 품사 용법 명시
- 의미 없는 플레이스홀더(빈값/동일 문구 반복) 금지 원칙에 따라, 각 항목의 실제 뜻(`m`)을 반영한 구체 메모로 작성.

## 검증
- `pos-words.js` 내 `"n":""` 잔존: **0개** (447개 → 0개)
- `node` 로드 확인 (Function 평가):
  - `pos-words.js` 단독: `POS_WORDS length = 724` (정상 로드)
  - `pos-words.js + pos-keiyou-2.js + pos-wasei.js` 합산: `POS_WORDS = 1027`, `POS_WASEI = 5` (정상 로드)
- `pos-wasei.js` 수정 라인 확인: 152행 예문 중괄호 짝 균형 확인됨.

## 변경 파일 (FAIL 대상 2개만)
- `j/2b10e90aebe237af55/data/pos-wasei.js` (1줄, 1문자 삭제: 여분 `}`)
- `j/2b10e90aebe237af55/data/pos-words.js` (빈 `n:""` 447개만 값 채움, 나머지 항목/구조 미변경)
