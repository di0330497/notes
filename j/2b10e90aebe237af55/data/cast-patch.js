/* cast-patch.js — 대화 화자를 이름 대신 장면에 맞는 역할로 표시한다.
   1) 각 대화의 scene 과 등장인물만 보고 역할을 정한다.
   2) 같은 역할이 한 대화에 둘 이상이면 A/B/C 를 붙여 구분한다. (동료 A · 동료 B)
   대화에 이미 cast 가 있으면 그 역할을 그대로 쓰고 2)만 적용한다. */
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

  /* 같은 이름이 겹치면 A/B/C — 등장인물 순서대로 */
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

  function apply(list) {
    list.forEach(function (d) {
      if (d.__castDone) return;
      d.__castDone = 1;
      if (!d.cast || !Object.keys(d.cast).length) d.cast = roles(d);
      disambiguate(d);
    });
  }

  apply(DIALOGS);
  if (typeof LESSONS !== "undefined" && Array.isArray(LESSONS)) apply(LESSONS);
})();
