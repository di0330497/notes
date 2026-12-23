/* topics.js — 문법 축(facet) 부모 11개를 화면에 드러내는 교차 탭 허브.
   각 토픽의 links 는 {v: 탭, label, q: 검색어, m: 품사 보기(group·word)} 이고,
   q 는 그 탭 검색창에 그대로 넣으면 실제 항목이 걸리는 말만 쓴다.
   탭 키(v): study · pos · gram · conj · pat · talk · spoken · pitch · expr · report */
const TOPICS = [
  {id:"form", ko:"활용·형태", ja:"活用・形態",
   desc:"동사의 활용형과 태, 명령·의지 표현을 한자리에서 오간다.",
   links:[
     {v:"conj", label:"활용표", q:"て형"},
     {v:"gram", label:"문법", q:"동사 활용"},
     {v:"pat", label:"문형", q:"～て"},
     {v:"pos", label:"품사", q:"동사", m:"group"},
     {v:"spoken", label:"구어체", q:"축약"}
   ]},

  {id:"joshi", ko:"조사", ja:"助詞",
   desc:"격조사·부조사·종조사의 쓰임과 생략을 모아 본다.",
   links:[
     {v:"pos", label:"품사", q:"조사", m:"group"},
     {v:"gram", label:"문법", q:"조사"},
     {v:"pat", label:"문형", q:"～は"},
     {v:"spoken", label:"구어체", q:"조사"},
     {v:"pitch", label:"높낮이", q:"조사"}
   ]},

  {id:"tense", ko:"시제·상", ja:"時制・相",
   desc:"ている·た로 갈리는 진행·완료와 상의 갈래를 짚는다.",
   links:[
     {v:"gram", label:"문법", q:"ている"},
     {v:"pat", label:"문형", q:"～ている"},
     {v:"conj", label:"활용표", q:"アスペクト"},
     {v:"pos", label:"품사", q:"시제", m:"group"},
     {v:"spoken", label:"구어체", q:"てる"},
     {v:"talk", label:"대화", q:"ている"}
   ]},

  {id:"clause", ko:"연결·조건", ja:"節・接続",
   desc:"조건·이유·역접·시간을 잇는 연결 형태를 대조한다.",
   links:[
     {v:"gram", label:"문법", q:"조건"},
     {v:"pat", label:"문형", q:"～たら"},
     {v:"conj", label:"활용표", q:"조건"},
     {v:"pos", label:"품사", q:"접속조사", m:"group"},
     {v:"spoken", label:"구어체", q:"けど"},
     {v:"talk", label:"대화", q:"条件"}
   ]},

  {id:"nominal", ko:"명사화·수식", ja:"名詞化・修飾",
   desc:"명사화·수식·인용처럼 명사구를 만드는 틀을 모은다.",
   links:[
     {v:"gram", label:"문법", q:"명사"},
     {v:"pat", label:"문형", q:"～の"},
     {v:"pos", label:"품사", q:"명사", m:"group"},
     {v:"conj", label:"활용표", q:"연체형"},
     {v:"expr", label:"표현", q:"こと"},
     {v:"spoken", label:"구어체", q:"の"}
   ]},

  {id:"modal", ko:"모달리티", ja:"モダリティ",
   desc:"추측·의무·부정·의지의 문말 표현을 한눈에 본다.",
   links:[
     {v:"gram", label:"문법", q:"조동사"},
     {v:"pat", label:"문형", q:"～ない"},
     {v:"conj", label:"활용표", q:"추측"},
     {v:"pos", label:"품사", q:"조동사", m:"group"},
     {v:"expr", label:"표현", q:"はず"},
     {v:"spoken", label:"구어체", q:"かも"}
   ]},

  {id:"taigu", ko:"경어·수수", ja:"敬語・授受",
   desc:"존경·겸양·정중과 수수 표현을 장면과 함께 익힌다.",
   links:[
     {v:"gram", label:"문법", q:"경어"},
     {v:"pat", label:"문형", q:"いただ"},
     {v:"conj", label:"활용표", q:"경어"},
     {v:"pos", label:"품사", q:"경어", m:"group"},
     {v:"spoken", label:"구어체", q:"敬語"},
     {v:"expr", label:"표현", q:"お世話"},
     {v:"talk", label:"대화", q:"敬語"}
   ]},

  {id:"degree", ko:"정도·비교", ja:"程度・比較",
   desc:"비교·정도·한정·극단을 나타내는 말을 나란히 둔다.",
   links:[
     {v:"gram", label:"문법", q:"정도"},
     {v:"pat", label:"문형", q:"～ほど"},
     {v:"conj", label:"활용표", q:"비교"},
     {v:"pos", label:"품사", q:"비교", m:"group"},
     {v:"expr", label:"표현", q:"くらい"},
     {v:"talk", label:"대화", q:"くらい"}
   ]},

  {id:"discourse", ko:"담화·접속", ja:"談話・接続",
   desc:"접속사·필러·화제 전환처럼 담화를 잇는 장치를 본다.",
   links:[
     {v:"gram", label:"문법", q:"접속"},
     {v:"pat", label:"문형", q:"～という"},
     {v:"pos", label:"품사", q:"접속사", m:"group"},
     {v:"spoken", label:"구어체", q:"けど"},
     {v:"expr", label:"표현", q:"つまり"},
     {v:"talk", label:"대화", q:"つまり"}
   ]},

  {id:"phon", ko:"발음·표기", ja:"音韻・表記",
   desc:"모라·액센트·인토네이션과 표기의 어긋남을 다룬다.",
   links:[
     {v:"gram", label:"문법", q:"발음"},
     {v:"pitch", label:"높낮이", q:"액센트"},
     {v:"spoken", label:"구어체", q:"억양"},
     {v:"study", label:"한자", q:"発音"},
     {v:"pos", label:"품사", q:"카타카나", m:"group"},
     {v:"talk", label:"대화", q:"발음"}
   ]},

  {id:"lexicon", ko:"어휘·관용구", ja:"語彙・慣用句",
   desc:"오노마토페·복합동사·관용구·사자성어를 한 묶음으로 본다.",
   links:[
     {v:"expr", label:"표현", q:"気"},
     {v:"pos", label:"품사", q:"오노마토페", m:"group"},
     {v:"pos", label:"품사", q:"복합동사", m:"group"},
     {v:"pat", label:"문형", q:"～気"},
     {v:"talk", label:"대화", q:"四字熟語"},
     {v:"spoken", label:"구어체", q:"줄임말"},
     {v:"study", label:"한자", q:"音"},
     {v:"conj", label:"활용표", q:"숙자훈"}
   ]}
];
