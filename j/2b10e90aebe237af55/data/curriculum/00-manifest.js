/* 00-manifest.js — 커리큘럼 탭의 단원 목록.
   기존 DIALOGS 와 섞지 않는다. 대화 본문은 cur-*.js 가 CURRICULUM 에 push 한다.
   원장·검증: node tools/cur-ledger.cjs / node tools/cur-validate.cjs */
const CURRICULUM_META = {
  version: "cur-pilot-1",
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
    }
  ]
};
const CURRICULUM = [];
