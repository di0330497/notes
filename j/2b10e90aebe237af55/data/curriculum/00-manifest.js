/* 00-manifest.js — 커리큘럼 탭의 단원 목록.
   기존 DIALOGS 와 섞지 않는다. 대화 본문은 cur-*.js 가 CURRICULUM 에 push 한다.
   원장·검증: node tools/cur-ledger.cjs / node tools/cur-validate.cjs */
const CURRICULUM_META = {
  version: "cur-pilot-16",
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
    },
    {
      id: "u11",
      title: "2주차 · N5 재활용",
      sub: "쇼핑 · 길 · 병원",
      level: "5",
      goal: "1주차 N5 항목을 새 장면에서 다시 만나 2회차 노출을 만든다.",
      dialogues: ["cur-040", "cur-041", "cur-042", "cur-043"]
    },
    {
      id: "u12",
      title: "2주차 · N4 재활용",
      sub: "조건 · 비교 · 파생",
      level: "4",
      goal: "조건 4형과 동사 파생형을 새 상황에서 다시 쓴다.",
      dialogues: ["cur-044", "cur-045", "cur-046", "cur-047"]
    },
    {
      id: "u13",
      title: "2주차 · N3 재활용",
      sub: "국면 · 판단 · 근거",
      level: "3",
      goal: "～ところ·～はずだ·～おかげで를 새 대화에서 변주한다.",
      dialogues: ["cur-048", "cur-049", "cur-050", "cur-051"]
    },
    {
      id: "u14",
      title: "2주차 · N2 재활용",
      sub: "확신 · 불가피 · 강조",
      level: "2",
      goal: "～に違いない·～ざるを得ない·～こそ를 다른 장면에 옮겨 쓴다.",
      dialogues: ["cur-052", "cur-053", "cur-054", "cur-055"]
    },
    {
      id: "u15",
      title: "2주차 · N1 재활용",
      sub: "보도 · 한계 · 관용",
      level: "1",
      goal: "～べく·～を余儀なくされる·～といえども를 보도·업무 장면에서 다시 읽는다.",
      dialogues: ["cur-056", "cur-057", "cur-058", "cur-059"]
    },
    {
      id: "u16",
      title: "3주차 · 보충 1",
      sub: "N5~N4 빈틈",
      level: "5",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-060", "cur-061", "cur-062", "cur-063"]
    },
    {
      id: "u17",
      title: "3주차 · 보충 2",
      sub: "N4",
      level: "4",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-064", "cur-065", "cur-066", "cur-067"]
    },
    {
      id: "u18",
      title: "3주차 · 보충 3",
      sub: "N3~N4",
      level: "3",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-068", "cur-069", "cur-070", "cur-071"]
    },
    {
      id: "u19",
      title: "3주차 · 보충 4",
      sub: "N3~N4",
      level: "4",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-072", "cur-073", "cur-074", "cur-075"]
    },
    {
      id: "u20",
      title: "3주차 · 보충 5",
      sub: "N4",
      level: "4",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-076", "cur-077", "cur-078", "cur-079"]
    },
    {
      id: "u21",
      title: "3주차 · 보충 6",
      sub: "N3~N4",
      level: "3",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-080", "cur-081", "cur-082", "cur-083"]
    },
    {
      id: "u22",
      title: "3주차 · 보충 7",
      sub: "N3",
      level: "3",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-084", "cur-085", "cur-086", "cur-087"]
    },
    {
      id: "u23",
      title: "3주차 · 보충 8",
      sub: "N3",
      level: "3",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-088", "cur-089", "cur-090", "cur-091"]
    },
    {
      id: "u24",
      title: "3주차 · 보충 9",
      sub: "N3",
      level: "3",
      goal: "원장에서 0회였던 항목을 실제 대화 문맥에서 처음 소화한다.",
      dialogues: ["cur-092", "cur-093", "cur-094", "cur-095"]
    },
    {
      id: "u25",
      title: "3주차 · 보충 10",
      sub: "N3",
      level: "3",
      goal: "남은 문법 8개를 포함해 마지막 gap을 소화한다.",
      dialogues: ["cur-096", "cur-097", "cur-098", "cur-099"]
    },
    {
      id: "u26",
      title: "4주차 · 한자 1",
      sub: "고유명사 우선",
      level: "3",
      goal: "희귀 한자를 지명·음식명·인명 우선으로 실제 문맥에 넣는다.",
      dialogues: ["cur-100", "cur-101", "cur-102", "cur-103"]
    },
    {
      id: "u27",
      title: "4주차 · 한자 2",
      sub: "고유명사 우선",
      level: "3",
      goal: "희귀 한자를 지명·음식명·인명 우선으로 실제 문맥에 넣는다.",
      dialogues: ["cur-104", "cur-105", "cur-106", "cur-107"]
    },
    {
      id: "u28",
      title: "4주차 · 한자 3",
      sub: "고유명사 우선",
      level: "3",
      goal: "희귀 한자를 지명·음식명·인명 우선으로 실제 문맥에 넣는다.",
      dialogues: ["cur-108", "cur-109", "cur-110", "cur-111"]
    },
    {
      id: "u29",
      title: "4주차 · 한자 4",
      sub: "고유명사 우선",
      level: "3",
      goal: "희귀 한자를 지명·음식명·인명 우선으로 실제 문맥에 넣는다.",
      dialogues: ["cur-112", "cur-113", "cur-114", "cur-115"]
    },
    {
      id: "u30",
      title: "4주차 · 한자 5",
      sub: "고유명사 우선",
      level: "3",
      goal: "희귀 한자를 지명·음식명·인명 우선으로 실제 문맥에 넣는다.",
      dialogues: ["cur-116", "cur-117", "cur-118", "cur-119"]
    },
    {
      id: "u31",
      title: "4주차 · 한자 6",
      sub: "고유명사 우선",
      level: "3",
      goal: "희귀 한자를 지명·음식명·인명 우선으로 실제 문맥에 넣는다.",
      dialogues: ["cur-120", "cur-121", "cur-122", "cur-123"]
    },
    {
      id: "u32",
      title: "5주차 · 보충 1",
      sub: "커리큘럼 단독 gap",
      level: "3",
      goal: "커리큘럼에 아직 없는 최상위 항목을 채운다.",
      dialogues: ["cur-124", "cur-125", "cur-126", "cur-127"]
    },
    {
      id: "u33",
      title: "5주차 · 보충 2",
      sub: "커리큘럼 단독 gap",
      level: "3",
      goal: "커리큘럼에 아직 없는 최상위 항목을 채운다.",
      dialogues: ["cur-128", "cur-129", "cur-130", "cur-131"]
    },
    {
      id: "u34",
      title: "5주차 · 보충 3",
      sub: "커리큘럼 단독 gap",
      level: "3",
      goal: "커리큘럼에 아직 없는 최상위 항목을 채운다.",
      dialogues: ["cur-132", "cur-133", "cur-134", "cur-135"]
    },
    {
      id: "u35",
      title: "5주차 · 서브 1",
      sub: "읽기·활용행·품사행",
      level: "3",
      goal: "한자 읽기·활용 행·품사 행·의미를 실제 문맥에 넣는다.",
      dialogues: ["cur-136", "cur-137", "cur-138", "cur-139"]
    },
    {
      id: "u36",
      title: "5주차 · 서브 2",
      sub: "읽기·활용행·품사행",
      level: "3",
      goal: "한자 읽기·활용 행·품사 행·의미를 실제 문맥에 넣는다.",
      dialogues: ["cur-140", "cur-141", "cur-142", "cur-143"]
    },
    {
      id: "u37",
      title: "5주차 · 서브 3",
      sub: "읽기·활용행·품사행",
      level: "3",
      goal: "한자 읽기·활용 행·품사 행·의미를 실제 문맥에 넣는다.",
      dialogues: ["cur-144", "cur-145", "cur-146", "cur-147"]
    },
    {
      id: "u38",
      title: "5주차 · 서브 4",
      sub: "읽기·활용행·품사행",
      level: "3",
      goal: "한자 읽기·활용 행·품사 행·의미를 실제 문맥에 넣는다.",
      dialogues: ["cur-148", "cur-149", "cur-150", "cur-151"]
    },
    {
      id: "u39",
      title: "5주차 · 서브 5",
      sub: "읽기·활용행·품사행",
      level: "3",
      goal: "한자 읽기·활용 행·품사 행·의미를 실제 문맥에 넣는다.",
      dialogues: ["cur-152", "cur-153", "cur-154", "cur-155"]
    },
    {
      id: "u40",
      title: "5주차 · 서브 6",
      sub: "읽기·활용행·품사행",
      level: "4",
      goal: "한자 읽기·활용 행·품사 행·의미를 실제 문맥에 넣는다.",
      dialogues: ["cur-156", "cur-157", "cur-158", "cur-159"]
    },
    {
      id: "u41",
      title: "5주차 · 반복 1",
      sub: "2회차 노출",
      level: "5",
      goal: "1회만 나온 항목을 다른 장면에서 다시 써 2회차 노출을 만든다.",
      dialogues: ["cur-160", "cur-161", "cur-162", "cur-163"]
    },
    {
      id: "u42",
      title: "5주차 · 반복 2",
      sub: "2회차 노출",
      level: "5",
      goal: "1회만 나온 항목을 다른 장면에서 다시 써 2회차 노출을 만든다.",
      dialogues: ["cur-164", "cur-165", "cur-166", "cur-167"]
    },
    {
      id: "u43",
      title: "5주차 · 반복 3",
      sub: "2회차 노출",
      level: "5",
      goal: "1회만 나온 항목을 다른 장면에서 다시 써 2회차 노출을 만든다.",
      dialogues: ["cur-168", "cur-169", "cur-170", "cur-171"]
    },
    {
      id: "u44",
      title: "한자 롱테일 1",
      sub: "고유명사 우선",
      level: "3",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-172", "cur-173", "cur-174", "cur-175"]
    },
    {
      id: "u45",
      title: "한자 롱테일 2",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-176", "cur-177", "cur-178", "cur-179"]
    },
    {
      id: "u46",
      title: "한자 롱테일 3",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-180", "cur-181", "cur-182", "cur-183"]
    },
    {
      id: "u47",
      title: "한자 롱테일 4",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-184", "cur-185", "cur-186", "cur-187"]
    },
    {
      id: "u48",
      title: "한자 롱테일 5",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-188", "cur-189", "cur-190", "cur-191"]
    },
    {
      id: "u49",
      title: "한자 롱테일 6",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-192", "cur-193", "cur-194", "cur-195"]
    },
    {
      id: "u50",
      title: "한자 롱테일 7",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-196", "cur-197", "cur-198", "cur-199"]
    },
    {
      id: "u51",
      title: "한자 롱테일 8",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-200", "cur-201", "cur-202", "cur-203"]
    },
    {
      id: "u52",
      title: "한자 롱테일 9",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-204", "cur-205", "cur-206", "cur-207"]
    },
    {
      id: "u53",
      title: "한자 롱테일 10",
      sub: "고유명사 우선",
      level: "2",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-208", "cur-209", "cur-210", "cur-211"]
    },
    {
      id: "u54",
      title: "한자 롱테일 11",
      sub: "고유명사 우선",
      level: "3",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-212", "cur-213", "cur-214", "cur-215"]
    },
    {
      id: "u55",
      title: "한자 롱테일 12",
      sub: "고유명사 우선",
      level: "4",
      goal: "남은 희귀 한자를 실제 고유명사·단어 문맥으로 소화한다.",
      dialogues: ["cur-216", "cur-217", "cur-218", "cur-219"]
    },
    {
      id: "u56",
      title: "이름 한자 1",
      sub: "인명용·표외",
      level: "1",
      goal: "인명용·표외 한자를 실제 이름·지명으로 소화한다.",
      dialogues: ["cur-220", "cur-221", "cur-222", "cur-223"]
    },
    {
      id: "u57",
      title: "이름 한자 2",
      sub: "인명용·표외",
      level: "1",
      goal: "인명용·표외 한자를 실제 이름·지명으로 소화한다.",
      dialogues: ["cur-224", "cur-225", "cur-226", "cur-227"]
    },
    {
      id: "u58",
      title: "이름 한자 3",
      sub: "인명용·표외",
      level: "1",
      goal: "인명용·표외 한자를 실제 이름·지명으로 소화한다.",
      dialogues: ["cur-228", "cur-229", "cur-230", "cur-231"]
    },
    {
      id: "u59",
      title: "이름 한자 4",
      sub: "인명용·표외",
      level: "3",
      goal: "인명용·표외 한자를 실제 이름·지명으로 소화한다.",
      dialogues: ["cur-232", "cur-233", "cur-234", "cur-235"]
    },
    {
      id: "u60",
      title: "한자 마무리",
      sub: "누락 14자 + 보완 10개",
      level: "3",
      goal: "남은 인명용 한자와 목표에서 빠진 항목을 자연스러운 장면에 다시 넣는다.",
      dialogues: ["cur-547", "cur-548", "cur-549", "cur-550"]
    },
    {
      id: "u61",
      title: "서브아이템 2-1",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-551", "cur-552", "cur-553", "cur-554"]
    },
    {
      id: "u62",
      title: "서브아이템 2-2",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-555", "cur-556", "cur-557", "cur-558"]
    },
    {
      id: "u63",
      title: "서브아이템 2-3",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-559", "cur-560", "cur-561", "cur-562"]
    },
    {
      id: "u64",
      title: "서브아이템 2-4",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-563", "cur-564", "cur-565", "cur-566"]
    },
    {
      id: "u65",
      title: "서브아이템 2-5",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-567", "cur-568", "cur-569", "cur-570"]
    },
    {
      id: "u66",
      title: "서브아이템 2-6",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-571", "cur-572", "cur-573", "cur-574"]
    },
    {
      id: "u67",
      title: "서브아이템 2-7",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-575", "cur-576", "cur-577", "cur-578"]
    },
    {
      id: "u68",
      title: "서브아이템 2-8",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-579", "cur-580", "cur-581", "cur-582"]
    },
    {
      id: "u69",
      title: "서브아이템 2-9",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-583", "cur-584", "cur-585", "cur-586"]
    },
    {
      id: "u70",
      title: "서브아이템 2-10",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-587", "cur-588", "cur-589", "cur-590"]
    },
    {
      id: "u71",
      title: "서브아이템 2-11",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-591", "cur-592", "cur-593", "cur-594"]
    },
    {
      id: "u72",
      title: "서브아이템 2-12",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-595", "cur-596", "cur-597", "cur-598"]
    },
    {
      id: "u73",
      title: "서브아이템 2-13",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-599", "cur-600", "cur-601", "cur-602"]
    },
    {
      id: "u74",
      title: "서브아이템 2-14",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-603", "cur-604", "cur-605", "cur-606"]
    },
    {
      id: "u75",
      title: "서브아이템 2-15",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-607", "cur-608", "cur-609", "cur-610"]
    },
    {
      id: "u76",
      title: "서브아이템 2-16",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-611", "cur-612", "cur-613", "cur-614"]
    },
    {
      id: "u77",
      title: "서브아이템 2-17",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-615", "cur-616", "cur-617", "cur-618"]
    },
    {
      id: "u78",
      title: "서브아이템 2-18",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-619", "cur-620", "cur-621", "cur-622"]
    },
    {
      id: "u79",
      title: "서브아이템 2-19",
      sub: "읽기·활용행·품사행·의미",
      level: "3",
      goal: "하위 항목(한자 읽기·활용 행·품사 행·의미)을 실제 문맥에 넣는다.",
      dialogues: ["cur-599", "cur-600", "cur-601", "cur-602"]
    }
  ]
};
const CURRICULUM = [];
