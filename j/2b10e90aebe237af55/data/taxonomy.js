/* taxonomy.js — 문법 축(facet) 분류.
   기존 항목의 cat/ch/g/p/sn/c 는 그대로 두고 fn(기능 축)·reg(문체)만 덧붙인다.
   applyTaxonomy() 는 여기서 부르지 않는다. taxonomy-map2.js 가 TAXO_MAP 을 더 채운 뒤
   taxonomy-apply.js 가 맨 마지막에 한 번 부른다. */

/* ── 기능 축 ─────────────────────────────────────────────
   부모 11개, 자식 44개. 부모가 자식보다 먼저 온다. */
const TAXO_FN = [
  {id:"form", parent:null, ko:"활용·형태", ja:"活用・形態", order:1},
  {id:"form-conj", parent:"form", ko:"활용형", ja:"活用形", order:1},
  {id:"form-voice", parent:"form", ko:"태", ja:"態", order:2},
  {id:"form-imperative", parent:"form", ko:"명령·의지", ja:"命令・意志", order:3},

  {id:"joshi", parent:null, ko:"조사", ja:"助詞", order:2},
  {id:"joshi-case", parent:"joshi", ko:"격조사", ja:"格助詞", order:1},
  {id:"joshi-adverbial", parent:"joshi", ko:"부조사", ja:"副助詞", order:2},
  {id:"joshi-final", parent:"joshi", ko:"종조사", ja:"終助詞", order:3},

  {id:"tense", parent:null, ko:"시제·상", ja:"時制・相", order:3},
  {id:"tense-progressive", parent:"tense", ko:"진행·결과", ja:"進行・結果", order:1},
  {id:"tense-preparative", parent:"tense", ko:"준비·완료", ja:"準備・完了", order:2},
  {id:"tense-directional", parent:"tense", ko:"방향", ja:"方向", order:3},
  {id:"tense-phase", parent:"tense", ko:"시작·계속·종료", ja:"開始・継続・終了", order:4},

  {id:"clause", parent:null, ko:"절·접속", ja:"節・接続", order:4},
  {id:"clause-cond", parent:"clause", ko:"조건", ja:"条件", order:1},
  {id:"clause-reason", parent:"clause", ko:"이유", ja:"理由", order:2},
  {id:"clause-concession", parent:"clause", ko:"역접·양보", ja:"逆接・譲歩", order:3},
  {id:"clause-time", parent:"clause", ko:"시간·전후", ja:"時間・前後", order:4},
  {id:"clause-purpose", parent:"clause", ko:"목적·수단", ja:"目的・手段", order:5},
  {id:"clause-listing", parent:"clause", ko:"병렬·나열", ja:"並列・列挙", order:6},

  {id:"nominal", parent:null, ko:"명사·명사구", ja:"名詞・名詞句", order:5},
  {id:"nominal-formal", parent:"nominal", ko:"형식명사", ja:"形式名詞", order:1},
  {id:"nominal-ization", parent:"nominal", ko:"명사화", ja:"名詞化", order:2},
  {id:"nominal-quote", parent:"nominal", ko:"인용·전문", ja:"引用・伝聞", order:3},

  {id:"modal", parent:null, ko:"모달리티", ja:"モダリティ", order:6},
  {id:"modal-conjecture", parent:"modal", ko:"추측·판단", ja:"推測・判断", order:1},
  {id:"modal-deontic", parent:"modal", ko:"의무·허가·금지", ja:"義務・許可・禁止", order:2},
  {id:"modal-neg", parent:"modal", ko:"부정", ja:"否定", order:3},
  {id:"modal-volition", parent:"modal", ko:"희망·의지", ja:"希望・意志", order:4},

  {id:"taigu", parent:null, ko:"대우표현", ja:"待遇表現", order:7},
  {id:"taigu-sonkei", parent:"taigu", ko:"존경", ja:"尊敬", order:1},
  {id:"taigu-kenjou", parent:"taigu", ko:"겸양", ja:"謙譲", order:2},
  {id:"taigu-teinei", parent:"taigu", ko:"정중", ja:"丁寧", order:3},
  {id:"taigu-juju", parent:"taigu", ko:"수수", ja:"授受", order:4},
  {id:"taigu-call", parent:"taigu", ko:"호칭·우치소토", ja:"呼称・ウチソト", order:5},

  {id:"degree", parent:null, ko:"정도", ja:"程度", order:8},
  {id:"degree-compare", parent:"degree", ko:"비교", ja:"比較", order:1},
  {id:"degree-extent", parent:"degree", ko:"정도·양", ja:"程度・量", order:2},
  {id:"degree-limit", parent:"degree", ko:"한정", ja:"限定", order:3},
  {id:"degree-extreme", parent:"degree", ko:"극단", ja:"極端", order:4},

  {id:"discourse", parent:null, ko:"담화", ja:"談話", order:9},
  {id:"discourse-conn", parent:"discourse", ko:"접속사", ja:"接続詞", order:1},
  {id:"discourse-filler", parent:"discourse", ko:"필러·맞장구", ja:"フィラー・相槌", order:2},
  {id:"discourse-topic", parent:"discourse", ko:"화제·정보구조", ja:"主題・情報構造", order:3},
  {id:"discourse-ellipsis", parent:"discourse", ko:"생략·도치", ja:"省略・倒置", order:4},

  {id:"phon", parent:null, ko:"음운·표기", ja:"音韻・表記", order:10},
  {id:"phon-accent", parent:"phon", ko:"액센트·인토네이션", ja:"アクセント・イントネーション", order:1},
  {id:"phon-sound", parent:"phon", ko:"음변화", ja:"音変化", order:2},
  {id:"phon-orth", parent:"phon", ko:"표기", ja:"表記", order:3},

  {id:"lexicon", parent:null, ko:"어휘", ja:"語彙", order:11},
  {id:"lex-onomat", parent:"lexicon", ko:"오노마토페", ja:"オノマトペ", order:1},
  {id:"lex-compound", parent:"lexicon", ko:"복합동사", ja:"複合動詞", order:2},
  {id:"lex-idiom", parent:"lexicon", ko:"관용구", ja:"慣用句", order:3},
  {id:"lex-yoji", parent:"lexicon", ko:"四字熟語·ことわざ", ja:"四字熟語・ことわざ", order:4},
  {id:"lex-wasei", parent:"lexicon", ko:"와세이·카타카나", ja:"和製・カタカナ", order:5}
];

/* ── 문체(register) ───────────────────────────────────── */
const TAXO_REG = [
  {id:"reg-spoken", ko:"구어", ja:"口語"},
  {id:"reg-written", ko:"문어", ja:"書き言葉"},
  {id:"reg-formal", ko:"격식", ja:"フォーマル"},
  {id:"reg-casual", ko:"비격식", ja:"カジュアル"},
  {id:"reg-keigo", ko:"경어", ja:"敬語"},
  {id:"reg-plain", ko:"보통체", ja:"普通体"},
  {id:"reg-dialect", ko:"방언", ja:"方言"},
  {id:"reg-role", ko:"역할어", ja:"役割語"},
  {id:"reg-sns", ko:"SNS", ja:"SNS"},
  {id:"reg-business", ko:"비즈니스", ja:"ビジネス"}
];

/* ── 옛 분류값 → 기능 축 ─────────────────────────────────
   pat: PATS[].cat   gram: GRAMMAR[].ch   conj: CONJ[].g
   기존 분류는 지우지 않고 fn 배열만 덧붙인다. */
const TAXO_MAP = {
  pat: {
    basic:["form-conj"],
    josa:["joshi-case"],
    conj:["form-conj"],
    time:["clause-time"],
    change:["tense-preparative"],
    te:["form-conj","tense-progressive"],
    duty:["modal-deontic"],
    link:["discourse-conn"],
    expr:["lex-idiom"],
    reason:["clause-reason"],
    contrast:["clause-concession"],
    guess:["modal-conjecture"],
    adv:["degree-extent"],
    cond:["clause-cond"],
    give:["taigu-juju"],
    quote:["nominal-quote"],
    nom:["nominal-formal"],
    purpose:["clause-purpose"],
    keigo:["taigu-sonkei","taigu-kenjou","taigu-teinei"],
    state:["tense-progressive"],
    neg:["modal-neg"],
    topic:["joshi-case"],
    final:["modal-conjecture"],
    lit:[],
    /* 실제 데이터에 59개 있는 분류. 위 목록에는 없었지만 빠뜨리면 태그가 비므로 둔다. */
    degree:["degree-extent"]
  },
  gram: {
    A:["phon-sound","phon-accent"],
    B:["phon-orth","lex-yoji"],
    C:["nominal-formal","joshi-case"],
    D:["form-conj"],
    E:["form-conj","form-voice","tense-phase"],
    F:["form-conj"],
    G1:["joshi-case"],
    G2:["joshi-adverbial","joshi-final","clause-reason","clause-concession"],
    H:["modal-conjecture","modal-deontic","modal-neg","form-conj"],
    I:["tense-progressive","tense-preparative","tense-directional","tense-phase"],
    J:["taigu-juju"],
    K:["taigu-sonkei","taigu-kenjou","taigu-teinei"],
    L:["clause-cond","clause-reason","clause-concession","nominal-ization","nominal-quote","discourse-conn"],
    M1:[],
    M2:[],
    M3:[],
    N:["phon-orth"],
    Z:[]
  },
  conj: {
    verb:["form-conj","form-voice","tense-progressive"],
    adj:["form-conj"],
    conn:["clause-cond","clause-reason","clause-concession","taigu-juju"],
    aux:["modal-conjecture","modal-deontic","modal-neg","form-conj"],
    keigo:["taigu-sonkei","taigu-kenjou","taigu-teinei"],
    word:["joshi-case","degree-extent","phon-orth","degree-limit"]
  }
};

/* ── 옛 분류값 → 문체 ─────────────────────────────────── */
const TAXO_REG_MAP = {
  pat: {lit:["reg-written"], keigo:["reg-keigo"]},
  gram: {},
  conj: {keigo:["reg-keigo"]}
};

function applyTaxonomy(){
  /* 문형 문자열로만 갈리는 겹층 태그. 기본 분류 위에 더하고, 빼지는 않는다. */
  var KW = {
    pat: [
      {cat:"final", re:/ね|よ|か|な|の/, fn:["joshi-final"]},
      {cat:"final", re:/べき|はず|わけ|ものだ|ことだ/, fn:["modal-deontic"]},
      {cat:"josa", re:/だけ|しか|ばかり|ほど|くらい|など|さえ|すら|こそ|も|まで/, fn:["joshi-adverbial"]},
      {cat:"adv", re:/むしろ|せっかく|わざわざ|つい|思わず|どうせ|つまり/, fn:["discourse-conn"]},
      {cat:"topic", re:/は|って|という/, fn:["discourse-topic"]},
      {cat:"expr", re:/こんにちは|こんばんは|おはよう|ありがとう|すみません|はじめまして|おやすみ|いただきます|ごちそうさま|お願いします|ごめんなさい|さようなら|お疲れ|いってきます|いってらっしゃい|おかえり/, fn:["discourse-filler"]},
      {cat:"degree", re:/に比べ|より|と同じ|と違う|ほど/, fn:["degree-compare"]},
      {cat:"degree", re:/だけ|しか|ばかり|など|なんか|なんて|のみ|まで|こそ|さえ|すら/, fn:["degree-limit"]},
      {cat:"degree", re:/さえ|すら|まで|こそ/, fn:["degree-extreme"]},
      /* 문어 전용 문형: 기능은 따로 있는데 cat 이 lit 하나라 비어 있었다 */
      {cat:"lit", re:/ずに|ずして|ず／|ことなく/, fn:["form-conj"]},
      {cat:"lit", re:/べく|んがため/, fn:["clause-purpose"]},
      {cat:"lit", re:/をもって|でもって/, fn:["joshi-case"]},
      {cat:"lit", re:/まじ|まい/, fn:["modal-neg"]},
      {cat:"lit", re:/ものとする|こととする|ものである/, fn:["modal-deontic"]},
      {cat:"lit", re:/たる/, fn:["nominal-formal"]}
    ],
    gram: [
      {re:/존댓말|반말/, fn:["taigu-teinei"]},
      {re:/사고방식|문법식/, fn:["discourse-topic"]}
    ]
  };
  /* 고급 문법 장(M1~M3)은 문형과 표제가 같다. 문형의 기능 태그를 물려받는다 */
  var normPat=function(s){
    return String(s||"")
      .replace(/\{([^|}\[\]]+)\|([^}{\[\]]+)\}/g,"$1")
      .replace(/[{}]/g,"")
      .replace(/\[([^|\]]+)\|[^\]]+\]/g,"$1")
      .replace(/[～〜~]/g,"")
      .replace(/[\s・·.,，。!?！？()（）「」『』"']/g,"")
      .toLowerCase();
  };
  var PATBY={};
  if(typeof PATS!=="undefined") PATS.forEach(function(p){var k=normPat(p.pat);if(k&&!PATBY[k])PATBY[k]=p;});
  function tag(arr, tab){
    (arr||[]).forEach(function(x){
      if(!x) return;
      var keys=[x.cat,x.ch,x.g,x.p,x.sn,x.c].filter(function(k){return k!=null;});
      var fn=[], reg=[];
      keys.forEach(function(k){
        ((TAXO_MAP[tab]||{})[k]||[]).forEach(function(v){if(fn.indexOf(v)<0)fn.push(v);});
        ((TAXO_REG_MAP[tab]||{})[k]||[]).forEach(function(v){if(reg.indexOf(v)<0)reg.push(v);});
      });
      (KW[tab]||[]).forEach(function(r){
        if(r.cat && x.cat!==r.cat) return;
        var text=x.pat||x.p||x.t||"";
        if(typeof text!=="string" || !r.re.test(text)) return;
        r.fn.forEach(function(v){if(fn.indexOf(v)<0)fn.push(v);});
      });
      if(!fn.length && tab==="gram" && typeof PATBY!=="undefined"){
        var p=PATBY[normPat(x.t)];
        if(p && p.fn) fn=p.fn.slice();
      }
      if(!fn.length && (TAXO_MAP[tab]||{})["*"]) fn=fn.concat(TAXO_MAP[tab]["*"]);
      if(fn.length) x.fn=fn;
      if(reg.length) x.reg=reg;
    });
  }
  if(typeof PATS!=="undefined") tag(PATS,"pat");
  if(typeof GRAMMAR!=="undefined") tag(GRAMMAR,"gram");
  if(typeof CONJ!=="undefined") tag(CONJ,"conj");
  if(typeof SPOKEN!=="undefined") tag(SPOKEN,"spoken");
  if(typeof EXPR!=="undefined") tag(EXPR,"expr");
  if(typeof POS_JOSA!=="undefined") tag(POS_JOSA,"pos");
  if(typeof POS_ADV!=="undefined") tag(POS_ADV,"pos");
  if(typeof POS_OTHER!=="undefined") tag(POS_OTHER,"pos");
  if(typeof POS_VERB!=="undefined") tag(POS_VERB,"pos");
  if(typeof POS_NOUN!=="undefined") tag(POS_NOUN,"pos");
  if(typeof POS_WASEI!=="undefined") tag(POS_WASEI,"pos");
  if(typeof POS_WORDS!=="undefined") tag(POS_WORDS,"pos");
}
