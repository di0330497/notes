/* 00-manifest.js — 커리큘럼 탭의 단원 목록.
   기존 DIALOGS 와 섞지 않는다. 대화 본문은 cur-*.js 가 CURRICULUM 에 push 한다.
   원장·검증: node tools/cur-ledger.cjs / node tools/cur-validate.cjs */
const CURRICULUM_META = {
  version: "cur-pilot-4",
  title: "커리큘럼",
  lead: "기존 대화와 분리된 코스 트랙입니다. 단원 순서대로 읽고, 항목별 노출은 원장이 기록합니다.",
  units: [
    {
      id: "u01",
      title: "N5 첫걸음",
      sub: "만남 · 카페 · 약속",
      level: "5",
      goal: "です・ます체와 기본 조사로 짧은 대화를 끝까지 읽는다.",
      dialogues: ["cur-001", "cur-002", "cur-003", "cur-004"]
    },
    {
      id: "u02",
      title: "N5 마무리",
      sub: "길 묻기 · 수량 · 주말",
      level: "5",
      goal: "지시어·위치명사·조수사로 구체적인 상황을 말한다.",
      dialogues: ["cur-005", "cur-006", "cur-007", "cur-008"]
    },
    {
      id: "u03",
      title: "N4 입문",
      sub: "조건 · 수동·사역 · 수수",
      level: "4",
      goal: "조건 4형과 동사의 파생형(수동·사역·가능)을 구별해 읽는다.",
      dialogues: ["cur-009", "cur-010", "cur-011"]
    },
    {
      id: "u04",
      title: "N4 중반",
      sub: "추량 · 비교 · 이유",
      level: "4",
      goal: "추량·비교·이유의 표현을 장면에 맞게 구별해 읽는다.",
      dialogues: ["cur-012", "cur-013", "cur-014", "cur-015"]
    },
    {
      id: "u05",
      title: "N3 입문",
      sub: "국면 · 변화 · 결정",
      level: "3",
      goal: "～ところ·～ながら·～てある/ておく·～はずだ로 상황의 국면과 변화를 말한다.",
      dialogues: ["cur-016", "cur-017", "cur-018", "cur-019"]
    },
    {
      id: "u06",
      title: "N3 중반",
      sub: "대상 · 양보 · 원인",
      level: "3",
      goal: "～について·～に対して·～ものの·～おかげで로 근거와 평가를 말한다.",
      dialogues: ["cur-020", "cur-021", "cur-022", "cur-023"]
    },
    {
      id: "u07",
      title: "N3 후반",
      sub: "목적 · 정도 · 부정",
      level: "3",
      goal: "～ために·～ほど·～わけではない로 목적과 정도, 부분 부정을 구별한다.",
      dialogues: ["cur-024", "cur-025", "cur-026", "cur-027"]
    },
    {
      id: "u08",
      title: "N2 입문",
      sub: "확신 · 불가피 · 양보",
      level: "2",
      goal: "～に違いない·～ざるを得ない·～からといって로 확신과 불가피, 양보를 말한다.",
      dialogues: ["cur-028", "cur-029", "cur-030", "cur-031"]
    },
    {
      id: "u09",
      title: "N2 중반",
      sub: "인과 · 비교 · 강조",
      level: "2",
      goal: "～ばかりに·～にしては·～こそ로 원인과 기준, 강조를 구별한다.",
      dialogues: ["cur-032", "cur-033", "cur-034", "cur-035"]
    },
    {
      id: "u10",
      title: "N1 입문",
      sub: "문어 · 불가피 · 관용",
      level: "1",
      goal: "～べく·～を余儀なくされる·～といえども 같은 문어체 표현을 읽는다.",
      dialogues: ["cur-036", "cur-037", "cur-038", "cur-039"]
    }
  ]
};
const CURRICULUM = [];
