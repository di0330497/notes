/* cast-patch.js — 대화 화자를 이름 대신 장면에 맞는 역할로 표시한다.
   각 대화의 scene 과 등장인물만 보고 정한다. 대화에 이미 cast 가 있으면 그대로 둔다. */
(function () {
  if (typeof DIALOGS === "undefined") return;

  const FEMALE = { aki: 1, hana: 1 };
  const CLERK = { aki: 1, sato: 1 };

  function roles(d) {
    const s = String(d.scene || "");
    const who = d.chars || [];
    const out = {};
    const put = fn => who.forEach(w => { out[w] = fn(w); });

    if (/카페|편의점|쇼핑·가게/.test(s)) {
      put(w => (CLERK[w] ? "점원" : "손님"));
    } else if (/우체국·은행|관공서/.test(s)) {
      put(w => (w === "sato" || w === "tanaka" ? "직원" : "손님"));
    } else if (/직장·사무실/.test(s)) {
      const hasBoss = who.indexOf("tanaka") >= 0;
      put(w => (w === "tanaka" ? "상사" : (hasBoss ? "부하" : "동료")));
    } else if (/문법 보강|학교·어학원/.test(s)) {
      put(w => (w === "ken" ? "선배" : "수강생"));
    } else if (/학교·대학가/.test(s)) {
      put(w => (w === "ken" ? "선배" : "학생"));
    } else if (/동아리방/.test(s)) {
      put(w => (w === "ken" ? "선배" : "부원"));
    } else if (/병원·약국/.test(s)) {
      put(() => "환자");
    } else if (/전철·교통/.test(s)) {
      put(() => "승객");
    } else if (/여행·숙박|旅行·숙박/.test(s)) {
      put(() => "여행객");
    } else if (/스포츠·운동/.test(s)) {
      put(() => "팀원");
    } else if (/식당·이자카야/.test(s)) {
      put(() => "손님");
    } else {
      put(w => (FEMALE[w] ? "여자" : "남자"));
    }
    return out;
  }

  DIALOGS.forEach(function (d) {
    if (d.cast && Object.keys(d.cast).length) return;
    d.cast = roles(d);
  });
})();
