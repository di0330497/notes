/* cast-patch.js — 대화 화자를 이름 대신 '그 장면의 역할'로 표시한다.
   장소(place)·장면(scene)·실제 대사(서비스 표현)를 보고 그 대화마다 따로 정한다.
   같은 역할이 겹치면 A/B/C 를 붙인다. */
(function () {
  if (typeof DIALOGS === "undefined") return;

  const FEMALE = { aki: 1, hana: 1 };

  /* 장소 → [종사자 역할, 손님 역할] */
  const PLACES = [
    [/채소가게|야채|청과/, "가게 주인", "손님"],
    [/생선가게|어시장|수산/, "가게 주인", "손님"],
    [/시장/, "가게 주인", "손님"],
    [/미용실|헤어살롱|이발/, "미용사", "손님"],
    [/약국|드럭스토어/, "약사", "손님"],
    [/병원|클리닉|진료|치과|응급/, "의사", "환자"],
    [/은행/, "은행원", "손님"],
    [/우체국/, "우체국 직원", "손님"],
    [/구청|시청|관공서|민원/, "공무원", "민원인"],
    [/부동산/, "중개인", "손님"],
    [/호텔/, "프런트", "투숙객"],
    [/료칸|여관/, "종업원", "투숙객"],
    [/택배/, "택배기사", "수령인"],
    [/세탁소/, "세탁소 주인", "손님"],
    [/여행사/, "직원", "손님"],
    [/서점|헌책방|북카페/, "점원", "손님"],
    [/가전|양판점|통신사|대리점/, "점원", "손님"],
    [/옷가게|의류|구제|유카타/, "점원", "손님"],
    [/신발/, "점원", "손님"],
    [/베이커리|파티스리|빵집/, "점원", "손님"],
    [/카페|커피|로스터리/, "점원", "손님"],
    [/편의점/, "점원", "손님"],
    [/이자카야|식당|라멘|스시|오코노미야키|정식집|구내식당|야키토리/, "점원", "손님"],
    [/마트(?!폰)|슈퍼|상점가|백화점|쇼핑몰|잡화점|가게/, "점원", "손님"]
  ];
  /* 장소 → [직장 역할] */
  const OFFICE = /회사|사무실|회의실|오피스|거래처|면접실|탕비실|로비/;
  const SCHOOL = /대학|캠퍼스|강의|세미나|도서관|연구실|학생회관|동아리|서클|기숙사|어학원|교실|커리어센터|심사위원실|강당/;
  const TRANSIT = /전철|지하철|승강장|개찰구|역|버스|공항|택시/;
  const OUTDOOR = /공원|산책|등산|해변|바닷가|강변|거리|축제|신궁|수족관|목장|해수욕장|다리|호숫가|교차로|참배길|골목/;
  const HOME = /자취방|집|거실|부엌|현관|원룸|아파트|기숙사 방|마당/;

  /* 종사자임을 알리는 대사 */
  const WORKER_CUE = /いらっしゃいませ|いらっしゃい|かしこまりました|ご注文|お会計|レジ|少々お待ち|お待たせ|またお越し|お持ち帰り|ご案内|お[預|あず]かり|ご[用意|ようい]|おまけ|ございます|いたします|いたしましょう/;
  /* 손님임을 알리는 대사 */
  const GUEST_CUE = /いくら|ください|ちょうだい|まけて|お[願|ねが]いします|いただけますか|もらえますか|[予約|よやく]したい|[注文|ちゅうもん]したい|どうやって|ありますか|おすすめ/;

  const lines = d => (d.lines || []).filter(l => l.who && l.s);

  function speakerStats(d) {
    const st = {};
    for (const l of lines(d)) {
      st[l.who] = st[l.who] || { worker: 0, guest: 0, n: 0 };
      st[l.who].n++;
      if (WORKER_CUE.test(l.s)) st[l.who].worker++;
      if (GUEST_CUE.test(l.s)) st[l.who].guest++;
    }
    return st;
  }

  /* 대사로 종사자를 가려낸다.
     1) 종사자 표현을 말한 사람  2) 손님 표현이 한쪽만 있으면 나머지
     3) 그래도 모르면 질문을 적게 하는 쪽 (손님이 묻는다) */
  function inferWorker(d, who) {
    const st = speakerStats(d);
    const q = {};
    lines(d).forEach(l => { if (/[？?]/.test(l.s)) q[l.who] = (q[l.who] || 0) + 1; });

    const byCue = who.filter(x => st[x] && st[x].worker > 0)
      .sort((a, b) => (st[b].worker - st[a].worker) || ((q[a] || 0) - (q[b] || 0)))[0];
    if (byCue) return byCue;

    const guests = who.filter(x => st[x] && st[x].guest > 0);
    if (guests.length === 1) return who.filter(x => x !== guests[0])[0];

    return who.slice().sort((a, b) => (q[a] || 0) - (q[b] || 0))[0];
  }

  /* who → 역할 */
  function dialogRoles(d) {
    const who = d.chars || [];
    const place = String(d.place || "");
    const scene = String(d.scene || "");
    const out = {};
    const st = speakerStats(d);

    /* 1) 가게·식당·관공서 — 장소 이름으로 먼저 판단하고, 대사로 점원을 가려낸다 */
    const shop = PLACES.find(([re]) => re.test(place));
    if (shop) {
      const workerRole = shop[1], guestRole = shop[2];
      const worker = inferWorker(d, who);
      who.forEach(w => { out[w] = (w === worker) ? workerRole : guestRole; });
      return out;
    }

    /* 2) 사무실 */
    if (OFFICE.test(place)) {
      const hasBoss = who.indexOf("tanaka") >= 0;
      who.forEach(w => { out[w] = (w === "tanaka") ? "상사" : (hasBoss ? "부하" : "동료"); });
      return out;
    }
    /* 3) 학교 */
    if (SCHOOL.test(place)) {
      if (/어학원|문법 보강/.test(place)) {
        who.forEach(w => { out[w] = (w === "ken") ? "선배" : "수강생"; });
      } else if (/동아리|서클/.test(place)) {
        who.forEach(w => { out[w] = (w === "ken") ? "선배" : "부원"; });
      } else {
        who.forEach(w => { out[w] = (w === "ken") ? "선배" : "학생"; });
      }
      return out;
    }
    /* 4) 이동 */
    if (TRANSIT.test(place)) { who.forEach(w => { out[w] = "승객"; }); return out; }
    /* 5) 야외 */
    if (OUTDOOR.test(place)) { who.forEach(w => { out[w] = "동행인"; }); return out; }
    /* 6) 집 */
    if (HOME.test(place)) { who.forEach(w => { out[w] = FEMALE[w] ? "여자" : "남자"; }); return out; }

    who.forEach(w => { out[w] = FEMALE[w] ? "여자" : "남자"; });
    return out;
  }

  /* 레슨(쇼츠)은 scene 이름이 곧 상황이다 */
  const LESSON = [
    [/채소가게|생선가게|시장|슈퍼마켓|쇼핑몰|옷가게|신발가게|서점|유카타/, "가게 주인", "손님"],
    [/카페|편의점|레스토랑|이자카야|패스트푸드|베이커리/, "점원", "손님"],
    [/미용실/, "미용사", "손님"],
    [/약국/, "약사", "손님"],
    [/병원/, "의사", "환자"],
    [/은행/, "은행원", "손님"],
    [/우체국/, "우체국 직원", "손님"],
    [/시청/, "공무원", "민원인"],
    [/택배/, "택배기사", "수령인"],
    [/호텔/, "프런트", "투숙객"],
    [/료칸/, "종업원", "투숙객"],
    [/아르바이트/, "점장", "아르바이트생"],
    [/회사|비즈니스 미팅|프레젠테이션|협상/, "상사", "부하"],
    [/도서관/, "사서", "이용자"],
    [/동아리/, "선배", "후배"],
    [/발음 연습|언어 학습|문법 확장/, "강사", "수강생"],
    [/학교|시험 공부/, "학생", "학생"],
    [/전철|버스|공항/, "승객", "승객"],
    [/관광지/, "관광객", "관광객"],
    [/자연·등산|캠핑/, "등산객", "등산객"],
    [/가족 저녁/, "가족", "가족"],
    [/이웃/, "이웃", "이웃"]
  ];

  function lessonRoles(d) {
    const scene = String(d.scene || "");
    const who = d.chars || [];
    const out = {};
    const hit = LESSON.find(([re]) => re.test(scene));
    if (hit) {
      const worker = inferWorker(d, who);
      who.forEach(w => { out[w] = (w === worker) ? hit[1] : hit[2]; });
    } else {
      who.forEach(w => { out[w] = FEMALE[w] ? "여자" : "남자"; });
    }
    return out;
  }

  /* ── 직접 읽고 정한 표 (자동 판정보다 우선) ───────────────── */
  const OVERRIDE = {
    "d04": {"jihu": "신입생", "hana": "선배", "ken": "선배"},
    "d09": {"jihu": "아르바이트생", "aki": "선배"},
    "d107": {"jihu": "학생 A", "hana": "학생 B", "ken": "학생 C"},
    "d109": {"jihu": "여행객 A", "hana": "여행객 B"},
    "d110": {"jihu": "후배", "hana": "동기", "ken": "선배"},
    "d114": {"jihu": "부원 A", "hana": "부원 B", "ken": "선배"},
    "d120": {"jihu": "남자", "hana": "여자"},
    "d129": {"jihu": "남자", "hana": "여자", "aki": "여자"},
    "d132": {"jihu": "세입자 A", "tanaka": "세입자 B", "sato": "세입자 C"},
    "d139": {"jihu": "후배", "tanaka": "상사", "sato": "선배"},
    "d142": {"jihu": "남자", "hana": "여자", "aki": "여자"},
    "d146": {"jihu": "부원 A", "hana": "부원 B", "ken": "선배"},
    "d149": {"jihu": "부원 A", "hana": "부원 B"},
    "d15": {"jihu": "손님", "sato": "점원"},
    "d163": {"jihu": "남자", "hana": "여자"},
    "d165": {"jihu": "동료 A", "hana": "동료 B"},
    "d166": {"jihu": "동료 A", "hana": "동료 B", "aki": "동료 C"},
    "d171": {"jihu": "남자", "hana": "여자"},
    "d175": {"jihu": "남자", "hana": "여자"},
    "d177": {"jihu": "남자", "hana": "여자"},
    "d179": {"jihu": "학생 A", "hana": "학생 B"},
    "d18": {"jihu": "후배", "sato": "선배"},
    "d181": {"jihu": "학생 A", "hana": "학생 B"},
    "d185": {"jihu": "동료 A", "hana": "동료 B"},
    "d188": {"jihu": "동료 A", "hana": "동료 B", "aki": "동료 C"},
    "d189": {"jihu": "부하", "tanaka": "상사"},
    "d190": {"jihu": "손님 A", "hana": "손님 B", "aki": "점원"},
    "d191": {"jihu": "학생 A", "hana": "학생 B"},
    "d195": {"jihu": "동료 A", "hana": "동료 B"},
    "d198": {"jihu": "부원 A", "hana": "부원 B", "aki": "부원 C"},
    "d199": {"jihu": "학생 A", "hana": "학생 B"},
    "d20": {"jihu": "후배", "ken": "선배"},
    "d200": {"jihu": "신입", "hana": "사수", "aki": "선배"},
    "d201": {"jihu": "부원 A", "hana": "부원 B", "ken": "선배"},
    "d202": {"jihu": "아르바이트생", "tanaka": "점장"},
    "d207": {"jihu": "남자", "hana": "여자 A", "aki": "여자 B"},
    "d21": {"jihu": "학생 A", "hana": "학생 B"},
    "d211": {"jihu": "손님", "hana": "손님"},
    "d212": {"jihu": "남자", "hana": "여자 A", "aki": "여자 B"},
    "d218": {"jihu": "후배", "hana": "동료", "aki": "선배"},
    "d223": {"jihu": "학생 A", "hana": "학생 B"},
    "d227": {"jihu": "학생", "ken": "선배"},
    "d228": {"jihu": "남자", "hana": "여자"},
    "d231": {"jihu": "남자", "hana": "여자"},
    "d232": {"jihu": "학생", "ken": "선배"},
    "d235": {"jihu": "손님 A", "hana": "손님 B", "aki": "아르바이트생"},
    "d236": {"jihu": "학생 A", "hana": "학생 B"},
    "d24": {"hana": "학생 A", "jihu": "학생 B", "ken": "선배"},
    "d240": {"jihu": "학생", "ken": "선배"},
    "d241": {"jihu": "학생 A", "hana": "학생 B"},
    "d242": {"jihu": "학생 A", "hana": "학생 B"},
    "d243": {"jihu": "손님 A", "ken": "손님 B", "sato": "가게 주인"},
    "d244": {"jihu": "손님 A", "hana": "손님 B", "aki": "가게 주인"},
    "d245": {"hana": "아르바이트생", "aki": "동료"},
    "d246": {"jihu": "학생", "ken": "선배"},
    "d247": {"jihu": "남자", "hana": "여자"},
    "d269": {"jihu": "학생 A", "hana": "학생 B"},
    "d27": {"hana": "동료 A", "jihu": "동료 B"},
    "d270": {"jihu": "남자", "hana": "여자"},
    "d271": {"jihu": "손님 A", "hana": "손님 B", "aki": "가게 주인"},
    "d272": {"jihu": "후배 A", "hana": "후배 B", "ken": "선배"},
    "d273": {"jihu": "부원 A", "hana": "부원 B", "ken": "선배"},
    "d274": {"jihu": "학생 A", "hana": "학생 B", "tanaka": "선배"},
    "d275": {"jihu": "남자", "hana": "여자"},
    "d28": {"hana": "의사", "jihu": "환자"},
    "d283": {"ken": "승객 A", "jihu": "승객 B", "tanaka": "승객 C"},
    "d284": {"jihu": "학생 A", "hana": "학생 B"},
    "d286": {"jihu": "남자", "hana": "여자 A", "aki": "여자 B"},
    "d287": {"ken": "선배", "jihu": "학생 A", "hana": "학생 B"},
    "d289": {"tanaka": "승객 A", "jihu": "승객 B", "sato": "승객 C"},
    "d290": {"jihu": "학생 A", "hana": "학생 B", "ken": "학생 C"},
    "d291": {"jihu": "손님 A", "hana": "손님 B", "aki": "점원"},
    "d297": {"jihu": "학생", "tanaka": "선배"},
    "d298": {"jihu": "부하 A", "tanaka": "상사", "hana": "부하 B"},
    "d299": {"jihu": "학생 A", "hana": "학생 B", "ken": "선배"},
    "d300": {"aki": "점원", "jihu": "손님 A", "ken": "손님 B"},
    "d301": {"aki": "가게 주인", "jihu": "손님 A", "hana": "손님 B"},
    "d313": {"jihu": "학생 A", "hana": "학생 B"},
    "d314": {"jihu": "아르바이트생", "sato": "가게 주인"},
    "d316": {"jihu": "학생 A", "hana": "학생 B"},
    "d318": {"jihu": "손님 A", "ken": "손님 B", "aki": "점원"},
    "d319": {"jihu": "남자", "hana": "여자"},
    "d321": {"jihu": "후배", "ken": "선배"},
    "d322": {"jihu": "학생 A", "hana": "학생 B"},
    "d323": {"jihu": "환자", "hana": "동행인"},
    "d325": {"jihu": "손님 A", "hana": "손님 B", "sato": "점원"},
    "d329": {"jihu": "환자", "hana": "의사"},
    "d33": {"jihu": "남자", "aki": "여자"},
    "d331": {"jihu": "아르바이트생", "sato": "선배", "tanaka": "상사"},
    "d332": {"jihu": "후배", "ken": "선배"},
    "d335": {"jihu": "부원 A", "hana": "부원 B"},
    "d336": {"jihu": "손님", "aki": "가게 주인"},
    "d337": {"jihu": "손님", "sato": "점원"},
    "d338": {"jihu": "여행객 A", "hana": "여행객 B"},
    "d34": {"hana": "손님 A", "jihu": "손님 B", "sato": "점원"},
    "d347": {"jihu": "학생 A", "hana": "학생 B"},
    "d348": {"jihu": "학생 A", "hana": "학생 B"},
    "d349": {"jihu": "남자", "hana": "여자"},
    "d350": {"jihu": "아르바이트생", "tanaka": "점장"},
    "d351": {"jihu": "여행객 A", "ken": "여행객 B"},
    "d352": {"jihu": "남자", "hana": "여자"},
    "d354": {"jihu": "남자", "hana": "여자"},
    "d356": {"jihu": "부하", "tanaka": "상사"},
    "d357": {"jihu": "남자", "hana": "여자"},
    "d36": {"jihu": "수강생 A", "aki": "수강생 B"},
    "d363": {"jihu": "후배", "ken": "선배"},
    "d365": {"jihu": "환자 B", "hana": "환자 A"},
    "d366": {"jihu": "남자", "aki": "여자"},
    "d369": {"jihu": "남자", "hana": "여자"},
    "d37": {"jihu": "후배", "hana": "선배"},
    "d372": {"jihu": "학생 A", "hana": "학생 B"},
    "d373": {"jihu": "아르바이트생 A", "hana": "아르바이트생 B"},
    "d374": {"jihu": "부원 A", "hana": "부원 B", "ken": "선배"},
    "d375": {"jihu": "부원 A", "hana": "부원 B", "ken": "선배"},
    "d404": {"jihu": "부하", "tanaka": "상사"},
    "d405": {"jihu": "학생 A", "hana": "학생 B"},
    "d41": {"jihu": "후배", "sato": "선배"},
    "d417": {"jihu": "학생 A", "hana": "학생 B"},
    "d426": {"jihu": "남자", "hana": "여자"},
    "d427": {"jihu": "남자", "hana": "여자"},
    "d428": {"jihu": "투숙객 A", "hana": "투숙객 B"},
    "d44": {"jihu": "동행인 A", "hana": "동행인 B", "ken": "동행인 C"},
    "d46": {"jihu": "학생", "hana": "학생", "ken": "선배"},
    "d49": {"jihu": "여행객", "hana": "여행객"},
    "d53": {"aki": "여자", "jihu": "남자"},
    "d55": {"jihu": "부원 A", "hana": "부원 B", "ken": "부원 C"},
    "d58": {"aki": "동행인 A", "hana": "동행인 B", "jihu": "동행인 C"},
    "d59": {"jihu": "남자", "hana": "여자"},
    "d68": {"jihu": "손님", "sato": "세탁소 주인"},
    "d74": {"jihu": "남자", "hana": "여자"},
    "d77": {"jihu": "후배", "ken": "선배", "hana": "동료"},
    "d83": {"jihu": "남자", "hana": "여자"},
    "d99": {"jihu": "후배", "ken": "선배"},
    "g002": {"jihu": "남자", "aki": "여자"},
    "g008": {"jihu": "손님", "hana": "점원"},
    "g011": {"jihu": "남자 A", "aki": "여자", "sato": "남자 B"},
    "g012": {"jihu": "남자 A", "aki": "여자", "sato": "남자 B"},
    "g037": {"jihu": "환자", "hana": "의사"},
    "g040": {"jihu": "손님", "sato": "약사"},
    "g041": {"jihu": "손님", "sato": "약사"},
    "g044": {"jihu": "민원인", "sato": "공무원"},
    "g048": {"jihu": "손님", "sato": "은행원"},
    "g056": {"jihu": "승객 A", "aki": "승객 B"},
    "g058": {"jihu": "승객", "sato": "항공사 직원"},
    "g065": {"jihu": "투숙객 A", "hana": "투숙객 B"},
    "g069": {"jihu": "관광객", "aki": "안내원"},
    "g073": {"jihu": "학생 A", "hana": "학생 B"},
    "g074": {"jihu": "학생 A", "hana": "학생 B"},
    "g075": {"jihu": "남자", "hana": "여자"},
    "g079": {"jihu": "부장", "hana": "부원 A", "ken": "부원 B"},
    "g081": {"jihu": "부장", "hana": "부원 A", "ken": "부원 B"},
    "g092": {"jihu": "이웃 A", "sato": "이웃 B"},
    "g103": {"jihu": "남자 A", "hana": "여자", "aki": "남자 B"},
    "g105": {"jihu": "남자 A", "hana": "여자", "aki": "남자 B"},
    "g109": {"jihu": "남자 A", "ken": "남자 B"},
    "g111": {"jihu": "남자 A", "ken": "남자 B"},
    "g112": {"jihu": "후배", "hana": "선배"},
    "g113": {"jihu": "후배", "hana": "선배"},
    "g114": {"jihu": "후배", "hana": "선배"},
    "g115": {"jihu": "후배", "aki": "선배"},
    "g116": {"jihu": "후배", "aki": "선배"},
    "g121": {"jihu": "상사", "sato": "부하", "tanaka": "고객"},
    "g127": {"jihu": "구매 담당자", "sato": "영업 담당자"},
    "g129": {"jihu": "상사", "sato": "부하"},
    "g130": {"jihu": "등산객 A", "aki": "등산객 B"},
    "g131": {"jihu": "등산객 A", "aki": "등산객 B"},
    "g136": {"jihu": "캠핑객 A", "ken": "캠핑객 B"},
    "g137": {"jihu": "캠핑객 A", "ken": "캠핑객 B"},
    "g138": {"jihu": "캠핑객 A", "ken": "캠핑객 B"},
    "g139": {"jihu": "손님", "aki": "가게 주인"},
    "g140": {"jihu": "손님 A", "aki": "손님 B"},
    "g141": {"jihu": "손님 A", "aki": "손님 B"},
    "g146": {"jihu": "손님", "hana": "점원"},
    "g147": {"jihu": "손님", "hana": "점원"},
    "sh002": {"jihu": "남자", "aki": "여자"},
    "sh005": {"jihu": "아르바이트생 B", "sato": "아르바이트생 A"},
    "sh008": {"jihu": "손님", "hana": "점원"},
    "sh010": {"jihu": "동료 A", "aki": "동료 B", "sato": "동료 C"},
    "sh011": {"jihu": "동료 A", "aki": "동료 B", "sato": "동료 C"},
    "sh012": {"jihu": "동료 A", "aki": "동료 B", "sato": "동료 C"},
    "sh024": {"jihu": "손님", "aki": "점원"},
    "sh037": {"jihu": "환자", "hana": "의사"},
    "sh039": {"jihu": "환자", "hana": "의사"},
    "sh053": {"jihu": "승객 A", "hana": "승객 B"},
    "sh055": {"jihu": "승객 A", "aki": "승객 B"},
    "sh065": {"jihu": "투숙객 A", "hana": "투숙객 B"},
    "sh074": {"jihu": "학생 A", "hana": "학생 B"},
    "sh075": {"jihu": "학생 A", "hana": "학생 B"},
    "sh077": {"jihu": "이용자", "sato": "사서"},
    "sh080": {"jihu": "후배 A", "hana": "후배 B", "ken": "선배"},
    "sh084": {"jihu": "아르바이트생", "sato": "점장"},
    "sh104": {"jihu": "손님", "hana": "딸", "aki": "어머니"},
    "sh109": {"jihu": "학생 A", "ken": "학생 B"},
    "sh110": {"jihu": "학생 A", "ken": "학생 B"},
    "sh111": {"jihu": "학생 A", "ken": "학생 B"},
    "sh112": {"jihu": "수강생", "hana": "강사"},
    "sh113": {"jihu": "남자", "hana": "여자"},
    "sh130": {"jihu": "등산객 A", "aki": "등산객 B"},
    "sh132": {"jihu": "등산객 A", "aki": "등산객 B"},
    "sh136": {"jihu": "캠핑객 A", "ken": "캠핑객 B"},
    "sh137": {"jihu": "캠핑객 A", "ken": "캠핑객 B"},
    "sh139": {"jihu": "손님", "aki": "가게 주인"},
    "sh140": {"jihu": "손님 A", "aki": "손님 B"},
    "sh145": {"jihu": "손님 A", "hana": "손님 B"}
  };

  function disambiguate(d) {
    const cast = d.cast || {};
    const who = (d.chars || []).filter(w => cast[w]);
    const count = {};
    who.forEach(w => { count[cast[w]] = (count[cast[w]] || 0) + 1; });
    const seq = {};
    who.forEach(w => {
      const base = cast[w];
      if (count[base] > 1) {
        seq[base] = (seq[base] || 0) + 1;
        cast[w] = base + " " + String.fromCharCode(64 + seq[base]);
      }
    });
    d.cast = cast;
  }

  function apply(list, pick) {
    list.forEach(function (d) {
      if (d.__castDone) return;
      d.__castDone = 1;
      if (OVERRIDE[d.id]) d.cast = Object.assign({}, OVERRIDE[d.id]);
      else if (!d.cast || !Object.keys(d.cast).length) d.cast = pick(d);
      disambiguate(d);
    });
  }

  /* 이미 손으로 정한 cast(새 대화 24편 등)는 그대로 두고 A/B 만 정리한다 */
  apply(DIALOGS, dialogRoles);
  if (typeof LESSONS !== "undefined" && Array.isArray(LESSONS)) apply(LESSONS, lessonRoles);
})();
