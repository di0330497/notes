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
    d04: { jihu: "신입생", hana: "선배", ken: "선배" },
    d09: { jihu: "아르바이트생", aki: "선배" },
    d15: { jihu: "손님", sato: "점원" },
    d18: { jihu: "후배", sato: "선배" },
    d20: { jihu: "후배", ken: "선배" },
    d33: { jihu: "남자", aki: "여자" },
    d41: { jihu: "후배", sato: "선배" },
    d46: { jihu: "학생", hana: "학생", ken: "선배" },
    d49: { jihu: "여행객", hana: "여행객" },
    d53: { aki: "여자", jihu: "남자" },
    d74: { jihu: "남자", hana: "여자" },
    d83: { jihu: "남자", hana: "여자" },
    d110: { jihu: "후배", hana: "동기", ken: "선배" },
    d120: { jihu: "남자", hana: "여자" },
    d129: { jihu: "남자", hana: "여자", aki: "여자" },
    d142: { jihu: "남자", hana: "여자", aki: "여자" },
    d163: { jihu: "남자", hana: "여자" },
    d211: { jihu: "손님", hana: "손님" }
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
      if (!d.cast || !Object.keys(d.cast).length) d.cast = pick(d);
      disambiguate(d);
    });
  }

  /* 이미 손으로 정한 cast(새 대화 24편 등)는 그대로 두고 A/B 만 정리한다 */
  DIALOGS.forEach(function (d) {
    if (d.__castDone) return;
    d.__castDone = 1;
    if (OVERRIDE[d.id]) { d.cast = Object.assign({}, OVERRIDE[d.id]); disambiguate(d); return; }
    if (!d.cast || !Object.keys(d.cast).length) d.cast = dialogRoles(d);
    disambiguate(d);
  });
  if (typeof LESSONS !== "undefined" && Array.isArray(LESSONS)) apply(LESSONS, lessonRoles);
})();
