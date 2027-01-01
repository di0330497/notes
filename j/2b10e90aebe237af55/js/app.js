/* ══════════════════════════════════════════════════════════
   데이터 렌더링 — 학습 카드 · 문형 · 문법 · 활용표 · 품사 · 구어체 · 표현
   UI 껍데기(읽기 설정·서랍·단축키)는 ui.js 가 맡는다.

   ── 일곱 화면이 같은 부품을 쓴다 ──
   예문 블록(exBlock) · 뜻 상자(meanBox) · 메모 상자(tipBox/warnBox) ·
   카드 셸(.uCard) · 카드 머리(uTop) · 섹션 헤딩(secHd) ·
   개수 줄(setCount) · 빈 화면(emptyNote) · 검색 색인(hay).
   화면이 달라도 같은 것은 같은 모양으로 보여야 한다.
   ══════════════════════════════════════════════════════════ */
if(typeof FOOD!=="undefined")FOOD.forEach(function(f){ALL.push(f);});
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const CATNAME={"basic":"기본 문형·명사문","josa":"조사","conj":"동사 활용·의지·명령","expr":"능력·희망·경험","give":"수수 표현","te":"て형 확장","time":"시간·타이밍","reason":"이유·원인·근거","contrast":"역접·양보","cond":"조건·가정·한정","guess":"추측·판단·확신","quote":"전문·인용","topic":"화제·대상·입장","degree":"정도·비교·강조","state":"상태·경향·모습","change":"변화·결정·습관","purpose":"목적·수단·기준","duty":"의무·허가·충고","final":"문말 표현 (감정·평가)","neg":"부정·이중부정","nom":"형식명사 (こと・もの・わけ)","link":"접속·나열·전개","lit":"문어체·격식","keigo":"경어","adv":"부사 호응"};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
/* 전역 레벨 — 한 번 고르면 모든 탭이 같은 레벨로 열린다 */
let GLOBAL_LV="all";
function setChips(sel,el){$$(sel+" .chip").forEach(function(x){var on=x===el;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on);});
  /* 레벨 칩이 바뀌면 전역 선택기도 따라온다 */
  if(el&&el.dataset&&el.dataset.l){GLOBAL_LV=el.dataset.l;const s=document.querySelector("#lvGlobal");if(s)s.value=el.dataset.l;}
}

/* 루비 표기를 바로잡는다. 데이터에 네 꼴이 섞여 들어와 있다 —
     [漢字|よみ]   루비
     [かな]        가나 표제어 밑줄
     {표제어}      표제어 밑줄
     {漢字|よみ}   표제어 밑줄 + 루비
   그리고 짝이 어긋난 것도 있다 ({漢字|よみ] · [漢字|よみ}).
   fmt() 는 넷 다 같은 뜻으로 읽고, 검색·발음도 이 규칙 하나만 쓴다 */
const fixM=s=>String(s==null?"":s)
  .replace(/\{([^|{}\[\]]+)\|([^}{\[\]]+)\]/g,'{$1|$2}')
  .replace(/\[([^|{}\[\]]+)\|([^}{\[\]]+)\}/g,'[$1|$2]');

/* [漢字|よみ] → ruby, [かな]·{…} → 표제어 밑줄, 대상 한자 → 형광 */
function fmt(s,target){
  s=esc(fixM(s));
  /* 한자와 읽기가 같으면 루비를 만들지 않는다 — 「[ぜ|ぜ]」는 「ぜ」로.
     중괄호였다면 표제어 밑줄은 남긴다 */
  s=s.replace(/([\[{])([^|{}\[\]]+)\|\2([\]}])/g,function(m,o,w){return o==="{"?"{"+w+"}":w;});
  /* {漢字|よみ} → {[漢字|よみ]}. 아래 두 규칙이 차례로 밑줄과 루비를 붙인다 */
  s=s.replace(/\{([^|{}\[\]]+)\|([^}{\[\]]+)\}/g,'{[$1|$2]}');
  s=s.replace(/\{([^}]*)\}/g,'<em class="g">$1</em>');
  if(target)s=s.split(target).join('<span class="tg">'+target+'</span>');
  s=s.replace(/\[([^|\]]+)\|([^\]]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>');
  /* [でも]·[えっと]·[うん] 처럼 가나만 든 대괄호는 표제어 밑줄이다.
     루비를 만들 수 없는 말이라 저자가 강조 표시로 쓴 것 — {…} 와 같은 뜻으로 읽는다 */
  s=s.replace(/\[([\u3040-\u30FF\u30FC]{1,14})\]/g,'<em class="g">$1</em>');
  return s;
}
/* 검색용 민무늬 문자열. 색인은 어느 화면에서든 이 규칙 하나만 쓴다 —
   「日課」로 쳐도 [日課|にっか] 가 걸리고, {…} 표시는 무시된다 */
const dup=(m,a,b)=>a===b?a:a+b;
const stripM=s=>fixM(s)
  .replace(/\{([^|{}\[\]]+)\|([^}{\[\]]+)\}/g,function(m,a,b){return "{"+dup(m,a,b)+"}"})
  .replace(/\{|\}/g,"")
  .replace(/\[([^|\]]+)\|([^\]]+)\]/g,dup)
  .replace(/\[([\u3040-\u30FF\u30FC]{1,14})\]/g,"$1")
  /* ～(전각) / 〜(파입) 물결을 하나로 모은다.
     patterns.js 는 전각 663개를 쓰고, 대화 태그는 파입을 써서
     같은 문형을 두 글자로 만들어 검색이 0건이 났다 */
  .replace(/\u301C/g,"\uFF5E")
  .replace(/[\uFF1F\u003F]/g,"");
/* 루비를 한자만 남기고 편다. 「[頑張|がんば]る」→「頑張る」 */
const stripK=s=>fixM(s)
  .replace(/\{([^|{}\[\]]+)\|([^}{\[\]]+)\}/g,"{$1}")
  .replace(/\{|\}/g,"")
  .replace(/\[([^|\]]+)\|([^\]]+)\]/g,"$1")
  .replace(/\[([\u3040-\u30FF\u30FC]{1,14})\]/g,"$1");
/* 색인은 두 꼴을 함께 담는다 — 한자+읽기(日課にっか)와 한자만(頑張る).
   오쿠리가나가 붙는 동사·형용사는 뒤쪽 꼴로만 걸린다 */
const hay=(...xs)=>{
  const raw=xs.flat(9).filter(x=>x!=null&&x!=="").join(" ");
  return (stripM(raw)+" \u0000 "+stripK(raw)).toLowerCase();
};
const num=n=>n.toLocaleString("ko-KR");
/* 받침 유무로 조사를 고른다. "문형이 / 활용표가" 처럼 안내문이 어색해지지 않게 */
function josa(w,withFinal,withoutFinal){
  const s=String(w),c=s.charCodeAt(s.length-1);
  if(c<0xac00||c>0xd7a3)return withoutFinal;
  return (c-0xac00)%28?withFinal:withoutFinal;
}

/* 검색 입력 디바운스 — 사전 화면은 입력마다 전체 필터링+렌더를 하므로 짧은 지연으로 합친다 */
const debounce=(fn,ms)=>{let t=null;return function(){const a=arguments,c=this;clearTimeout(t);t=setTimeout(()=>fn.apply(c,a),ms||150);};};
const PATMAP={};PATS.forEach(p=>{if(!PATMAP[p.pat])PATMAP[p.pat]=p});
const hasCONJ=typeof CONJ!=="undefined", hasSPOKEN=typeof SPOKEN!=="undefined";
/* 품사 사전 — 파일이 다섯으로 나뉘어 있어 여기서 한 배열로 합친다 */
const POS=[].concat(
  typeof POS_JOSA!=="undefined"?POS_JOSA:[],
  typeof POS_ADV!=="undefined"?POS_ADV:[],
  typeof POS_OTHER!=="undefined"?POS_OTHER:[],
  typeof POS_VERB!=="undefined"?POS_VERB:[],
  typeof POS_NOUN!=="undefined"?POS_NOUN:[],
  typeof POS_WASEI!=="undefined"?POS_WASEI:[]);
const hasPOS=POS.length>0;
/* 품사 사전은 두 층이다 — 묶음 표(POS)와 낱말(POS_WORDS). 품사 칩은 두 층에 함께 걸린다 */
const WORDS=typeof POS_WORDS!=="undefined"?POS_WORDS:[];
const hasWORDS=WORDS.length>0;
const WCAT=typeof POS_WCAT!=="undefined"?POS_WCAT:{};
const PNAME={};POS.forEach(x=>{if(!PNAME[x.p])PNAME[x.p]=x.pn;});
/* 연체사 묶음에는 연체사만 들어 있다 — 접사는 접두·접미사 쪽에 따로 있다 */
if(PNAME.rentai)PNAME.rentai="연체사";
/* 묶음 머리글의 오노마토페를 품사 이름(의성의태어)과 맞춘다 */
const posGn=x=>String(x.gn||"").replace(/^오노마토페/,"의성의태어");
const PORDER=Object.keys(PNAME);
/* 품사 검색은 두 층이 같은 규칙을 쓴다 — 표제어·뜻·설명·예문 + 품사/분류 이름.
   분류 이름을 빼면 「격조사」·「감정」으로 찾을 때 0건이 된다. */
const hayPosGroup=x=>hay(x.t,x.w,x.mean,x.desc,x.tip,x.head,x.rows,(x.ex||[]).map(e=>[e.s,e.ko]),x.pn,x.gn);
const hayPosWord=x=>hay(x.w,x.r,x.m,(x.ex||[]).map(e=>[e.s,e.ko]),x.n,PNAME[x.g],WCAT[x.c]);

/* 학습 모드 이름 — 탭·개수 줄·빈 화면·통합 검색이 같은 말을 쓴다 */
const QSEL={study:"#qStudy",pat:"#qPat",gram:"#qGram",conj:"#qConj",
  pos:"#qPos",spoken:"#qSpoken",pitch:"#qPitch",expr:"#qExpr",talk:"#qTalk",column:"#qColumn"};
const MODE={study:"한자 사전",pat:"문형 사전",gram:"문법 사전",conj:"활용표",
            pos:"품사 사전",spoken:"구어체",pitch:"높낮이",expr:"표현·관용구",talk:"대화",cur:"커리큘럼",column:"칼럼"};

/* ══════════ 대화 ↔ 전체 사전·한자 역색인 (Single Source of Truth) ══════════
   모든 카드(학습 카드·문형·문법·활용표·품사·구어체·표현)의 예문이
   대화의 어느 장면·화자·줄에서 쓰였는지 즉시 찾아 연결한다. */
const hasTALK=(typeof DIALOGS!=="undefined")&&DIALOGS.length>0;
const CHARS=(typeof CHARACTERS!=="undefined")?CHARACTERS:[];
const CHARBY={};CHARS.forEach(c=>CHARBY[c.id]=c);
if(hasTALK){
  DIALOGS.sort((a,b)=>{
    const pa=String(a.id||""),pb=String(b.id||"");
    const sa=pa[0]==="d"?0:1, sb=pb[0]==="d"?0:1;
    if(sa!==sb)return sa-sb;
    return (parseInt(pa.slice(1),10)||0)-(parseInt(pb.slice(1),10)||0);
  });
}
const DLG_INDEX=(function(){
  const bySent=new Map(), byKanji=new Map(), byItem=new Map(), allLines=[];
  const normS=s=>stripM(s).replace(/\s+/g,"").toLowerCase();
  /* 「종류 · 키」 item 태그를 정규화해 그 줄을 찾을 수 있게 한다 */
  const normKey=s=>String(s||"").replace(/[～〜~]/g,"").replace(/（[^）]*）/g,"").replace(/\([^)]*\)/g,"").replace(/[\s·・・、。]/g,"");
  if(hasTALK){
    DIALOGS.forEach(d=>{
      (d.lines||[]).forEach((l,li)=>{
        const plain=normS(l.s||""), kOnly=stripK(l.s||"");
        const rec={
          dlgId:d.id, title:d.title||"", scene:d.scene||"", place:d.place||"",
          lineIdx:li, who:l.who, whoName:(d.cast&&d.cast[l.who])||(CHARBY[l.who]||{}).name||l.who,
          s:l.s||"", ko:l.ko||"", plain
        };
        allLines.push(rec);
        if(plain&&!bySent.has(plain))bySent.set(plain,rec);
        /* item 태그가 있으면 「종류\0정규화키」 로 그 줄을 기억한다(먼저 나온 줄 우선) */
        if(l.item){
          const mm=String(l.item).match(/^([^ ·]+)\s*·\s*(.+)$/);
          if(mm){
            const ik=mm[1]+"\u0000"+normKey(stripM(mm[2]));
            if(!byItem.has(ik))byItem.set(ik,rec);
          }
        }
        const seenK=new Set();
        for(const ch of kOnly){
          if(ch>="\u4E00"&&ch<="\u9FFF"&&!seenK.has(ch)){
            seenK.add(ch);
            if(!byKanji.has(ch))byKanji.set(ch,[]);
            byKanji.get(ch).push(rec);
          }
        }
      });
    });
  }
  /* 같은 예문이 카드마다 되풀이 조회된다. 정규화 문자열 → 조회 결과를 기억해
     대화 3,500줄 선형 탐색을 예문마다 딱 한 번만 하게 한다. */
  const sentCache=new Map();
  function findSent(s){
    const t=normS(s);
    if(!t)return null;
    if(sentCache.has(t))return sentCache.get(t);
    let r=null;
    if(bySent.has(t))r=bySent.get(t);
    else if(t.length>=8){
      for(let i=0;i<allLines.length;i++){
        const p=allLines[i].plain;
        if(p&&(p.indexOf(t)>=0||t.indexOf(p)>=0)){r=allLines[i];break;}
      }
    }
    sentCache.set(t,r);
    return r;
  }
  /* item 태그로 대화 줄 찾기 — 품사 낱말처럼 예문이 대화에 그대로 나오지 않는 카드도
     "이 표현이 실제로 쓰인 대화 장면"으로 바로 갈 수 있게 한다 */
  function findItem(kind,key){
    if(!key)return null;
    return byItem.get(kind+"\u0000"+normKey(key))||null;
  }
  return {bySent,byKanji,byItem,allLines,findSent,findItem,normS,normKey};
})();

/* ══════════ 공통 부품 ══════════ */

/* 예문 블록 — 학습 카드가 기준이다. 일곱 화면이 이 함수 하나를 쓴다.
   배지 한 줄(음/훈/예 + 대화 장면 바로가기) → 일본어 예문 → 번역 */
function exBlock(s,ko,o){
  o=o||{};
  const b=o.badge||"例";
  const cls=b==="音"?"on":b==="訓"?"kn":b==="対話"?"on":"ex";
  const hit=o.dlgHit
    ||(o.itemKind&&hasTALK?DLG_INDEX.findItem(o.itemKind,o.itemKey):null)
    ||(hasTALK?DLG_INDEX.findSent(s):null);
  const dlgBtn=hit
    ?'<button type="button" class="dlgLinkBadge" data-goto-dlg="'+esc(hit.dlgId)+'" data-goto-line="'+hit.lineIdx+'" title="이 문장이 쓰인 대화 장면으로 이동">'
      +'<span class="dlId">'+esc(hit.dlgId)+'</span> '+esc(hit.scene)+' · '+esc(hit.whoName)+' #'+(hit.lineIdx+1)+' →</button>'
    :'';
  return '<div class="exBlock">'
    +'<div class="exHead"><span class="rBadge '+cls+'">'+esc(b)+'</span>'+dlgBtn+'</div>'
    +'<div class="sent">'+fmt(s,o.target)+'</div>'
    +'<div class="trans">'+esc(ko||"")+'</div>'
    +(o.cue||"")+'</div>';
}
const exList=(arr,o)=>(arr||[]).map(x=>exBlock(x.s,x.ko,o)).join("");
/* 라벨 붙은 상자 — 뜻·요령·주의가 모두 같은 모양을 쓴다 */
function labelBox(cls,label,html){
  return '<div class="'+cls+'"><span class="uLabel">'+esc(label)+'</span><span>'+html+'</span></div>';
}
const meanBox=t=>labelBox("uMean","의미·용법",esc(t));
const tipBox=h=>labelBox("uTip","외우는 요령",h);
const warnBox=h=>labelBox("uTip warn","주의",h);
/* 카드 머리 — 레벨 배지 → 표제어 → 오른쪽 메타. 여섯 화면이 같은 줄을 쓴다 */
function uTop(badge,title,meta,jp){
  return '<div class="uTop">'+(badge||"")
    +'<span class="uT'+(jp?" jp":"")+'">'+title+'</span>'
    +(meta?'<span class="uMeta">'+esc(meta)+'</span>':"")+'</div>';
}
/* 섹션 헤딩 — 코드 배지 → 이름 → 오른쪽 개수. 레일 색은 화면(#view-*)이 정한다 */
function secHd(code,name,meta){
  return '<div class="secHd">'+(code?'<span class="pn">'+esc(code)+'</span>':"")+esc(name)
    +(meta?'<span class="pn2">'+esc(meta)+'</span>':"")+'</div>';
}
/* 카드 안에 접개로 넣는 형태 — 카드가 너무 길어지지 않게 */

/* 개수 줄 — "모드명 N단위 · 부가정보" 한 형식으로 통일한다 */
function setCount(){
  const txt=[].slice.call(arguments).filter(Boolean).join(" · ");
  $$(".page.on .count").forEach(el=>{el.textContent=txt;});
}
/* 빈 화면 — 어느 탭에서든 같은 문장, 같은 다음 행동 안내.
   MODE 는 "품사 사전" 같은 화면 이름이라 "품사 사전이 없어요"가 된다.
   빈 화면에는 항목 단위를 쓴다 */
const UNIT={study:"한자",pat:"문형",gram:"문법 항목",conj:"활용표",pos:"품사 항목",
  spoken:"구어체 항목",pitch:"높낮이 항목",expr:"표현",talk:"대화",bible:"생활 바이블",cur:"커리큘럼 단원",column:"칼럼"};
function emptyNote(mode){
  const n=UNIT[mode]||MODE[mode]||"항목";
  const el=$(QSEL[mode]),q=el?el.value.trim().toLowerCase():"";
  return '<div class="note emptyNote">조건에 맞는 '+n+josa(n,"이","가")
    +' 없어요. 검색어나 필터를 바꿔 보세요.'
    +elsewhere(mode,q)+'</div>';
}
/* 이 화면엔 없지만 다른 데는 있는 경우를 짚어 준다.
   품사 사전은 한 탭에 묶음 표와 낱말 두 층이 있으므로 그쪽을 먼저 본다 */
function elsewhere(mode,q){
  let h="";
  if(mode==="pos"&&hasPOS){
    const isWord=posMode==="word";
    const pool=isWord?WORDS:POS;
    const inCat=x=>posCat==="all"||(isWord?x.g:x.p)===posCat;
    const matcher=x=>isWord?hayPosWord(x):hayPosGroup(x);
    if(posP!=="all"){
      const hitLv=pool.filter(x=>inCat(x)&&(!q||matcher(x).includes(q))).length;
      if(hitLv)h+='<button class="elseBtn" data-poslv="all">레벨 전체에서 '
        +(q?num(hitLv)+'건 ':'')+'찾기 →</button>';
      /* 레벨 때문에 빈 화면이 된 경우, 다른 층에는 그 레벨이 있다.
         예: N1 칩 + 묶음 보기(0개) → 낱말 보기(N1 50개)로 바로 건너뛴다 */
      const other=isWord?"group":"word";
      const opool=other==="word"?WORDS:POS;
      const ocat=x=>other==="word"?x.g:x.p;
      const ocatOk=posCat==="all"||opool.some(x=>ocat(x)===posCat);
      const on=opool.filter(x=>String(x.lv)===posP&&(!ocatOk||ocat(x)===posCat)).length;
      if(on)h+='<button class="elseBtn" data-pos="'+other+'">'
        +(other==="word"?"낱말 보기":"묶음 보기")+'에 N'+posP+' '+num(on)+'건 →</button>';
    }
    if(posCat!=="all"){
      const hitCat=pool.filter(x=>{
        if(posP!=="all"&&String(x.lv)!==posP)return false;
        return !q||matcher(x).includes(q);
      }).length;
      if(hitCat)h+='<button class="elseBtn" data-poscatall="1">품사 전체에서 '
        +(q?num(hitCat)+'건 ':'')+'찾기 →</button>';
    }
  }
  if(!q)return h?'<div class="elseWhere">'+h+'</div>':"";
  if(mode==="pos"&&hasWORDS){
    const other=posMode==="group"?"word":"group";
    const opool=other==="word"?WORDS:POS;
    const okey=x=>other==="word"?x.g:x.p;
    const hasCat=posCat==="all"||opool.some(x=>okey(x)===posCat);
    const hit=opool.filter(x=>((posCat==="all"||!hasCat||okey(x)===posCat))
      &&(other==="word"?hayPosWord(x):hayPosGroup(x)).includes(q)).length;
    if(hit)h+='<button class="elseBtn" data-pos="'+other+'">'
      +(other==="word"?"낱말 보기":"묶음 보기")+'에 '+num(hit)+'건 있어요 →</button>';
  }
  if(!GS_INDEX)GS_INDEX=buildGsIndex();
  const cnt={};
  for(const it of GS_INDEX)if(it.hay.includes(q))cnt[it.k]=(cnt[it.k]||0)+1;
  GS_ORDER.forEach(k=>{
    if(k===mode||!cnt[k])return;
    h+='<button class="elseBtn" data-go="'+k+'" data-q="'+esc(q)+'">'
      +esc(MODE[k])+' '+num(cnt[k])+'건 →</button>';
  });
  return h?'<div class="elseWhere"><span class="elseLead">「'+esc(q)+'」가 있는 곳</span>'+h+'</div>':"";
}
/* 버튼은 화면을 다시 그릴 때마다 새로 생기므로 문서 한 곳에서 받는다 */
document.addEventListener("click",e=>{
  const b=e.target.closest(".elseBtn");if(!b)return;
  if(b.dataset.posg){
    switchView("pos"); setPosMode("group"); posP="all"; chipAll("#posP","l"); posCat=b.dataset.posg;
    const q=$("#qPos"); if(q)q.value="";
    renderPos(); scrollTop(); return;
  }
  if(b.dataset.posw){
    setPosMode("word"); posP="all"; chipAll("#posP","l"); posCat=b.dataset.posw;
    const q=$("#qPos"); if(q)q.value="";
    renderPos(); scrollTop(); return;
  }
  if(b.dataset.poscatall){ posCat="all"; renderPos(); scrollTop(); return; }
  if(b.dataset.poslv){
    posP="all";chipAll("#posP","l");renderPos();scrollTop();return;
  }
  if(b.dataset.pos){
    setPosMode(b.dataset.pos);
    renderPos();scrollTop();
    return;
  }
  if(b.dataset.go)gsToTab(b.dataset.go,b.dataset.q||"");
});
function loadFail(mode){
  return '<div class="note emptyNote">'+(MODE[mode]||"항목")+' 데이터를 불러오지 못했습니다.</div>';
}

/* 레벨 배지 */
function lvBadge(lv){
  const n=(lv==="0"||lv===0)?"0":String(lv);
  return '<span class="lvdot n'+n+'">'+(n==="0"?"기초":"N"+n)+'</span>';
}
/* 한자 학년(grade) → JLPT N레벨 매핑 */
function gradeToLv(g){
  if(g===1)return "5";
  if(g===2)return "4";
  if(g===3||g===4)return "3";
  if(g===5||g===6)return "2";
  if(g===8)return "1"; // 중·고등학교 상용한자
  return "1"; // 9,10(인명용), 0(표외), 20(식재료)
}
function gradeBadge(g){
  if(g>=1&&g<=6)return '<span class="gradeBadge gd-e">'+g+'학년</span>';
  if(g===8)return '<span class="gradeBadge gd-m">중·고</span>';
  if(g===9||g===10)return '<span class="gradeBadge gd-j">인명용</span>';
  if(g===0)return '<span class="gradeBadge gd-x">표외</span>';
  if(g===20)return '<span class="gradeBadge gd-food">식재료</span>';
  return '';
}

/* ══════════ 북마크 — 학습 카드에 별 표시 ══════════
   renderStudy() 보다 앞에 둔다. cardHTML 이 이 Set 을 바로 읽기 때문에
   뒤에 두면 TDZ(초기화 전 접근) 오류로 렌더가 통째로 죽는다. */
let bookmarks=new Set(JSON.parse(localStorage.getItem("jpstudy:bookmarks")||"[]"));
function saveBookmarks(){
  localStorage.setItem("jpstudy:bookmarks",JSON.stringify([...bookmarks]));
}
function toggleBookmark(rank){
  if(bookmarks.has(rank)){
    bookmarks.delete(rank);
    toast("북마크를 지웠어요");
  }else{
    bookmarks.add(rank);
    toast("\u2605 북마크에 저장했어요");
  }
  saveBookmarks();
  renderBookmarks();
}
function renderBookmarks(){
  document.querySelectorAll(".bookmark-btn").forEach(btn=>{
    const r=parseInt(btn.dataset.r,10);
    btn.classList.toggle("active",bookmarks.has(r));
  });
  const cnt=$("#bmCount");
  if(cnt)cnt.textContent=bookmarks.size;
}
document.addEventListener("click",e=>{
  const b=e.target.closest(".bookmark-btn");
  if(b){toggleBookmark(parseInt(b.dataset.r,10));return;}
});

/* ══════════ 학습 카드 ══════════ */
let fLv="all";
/* 常用漢字 2,136자 경계. 데이터의 등급값이 곧 그 경계다 —
   등급 1~6(교육한자 1,026) + 등급 8(중학 이후 1,110) = 2,136.
   등급 9(표외·지명·일상) · 20(식재료) 318자가 범위 밖. */
let fJoyo="all";
const isJoyo=g=>(g>=1&&g<=6)||g===8;
function cardHTML(e,rank,rankLabel){
  const kor=e.kor?'<div class="korSnd">한국음 '+esc(e.kor)+'</div>':'';
  /* 「문장 속 표현」은 예문에 {…} 로 표시해 둔 낱말이다. 데이터에 따로 싣지 않고 여기서 꺼낸다 */
  const usedDlg=new Set();
  const kHits=(hasTALK&&DLG_INDEX.byKanji.has(e.k))?DLG_INDEX.byKanji.get(e.k):[];
  const exBlocks=e.ex.map((x,idx)=>{
    const m=x.s.match(/\{([^}]*)\}/);
    const hit=(hasTALK?DLG_INDEX.findSent(x.s):null)||kHits[idx%Math.max(1,kHits.length)]||null;
    if(hit&&DLG_INDEX.findSent(x.s))usedDlg.add(hit.dlgId+":"+hit.lineIdx);
    return exBlock(x.s,x.ko,{
      badge:x.t, target:e.k, dlgHit:hit,
      cue:'<div class="uCue"><span class="uLabel">한자 뜻</span>'
         +'<span><b>'+esc(e.k)+' · '+esc(e.hun)+'</b>'
         +(m?' — 문장 속 표현 '+fmt(m[1]):"")+'</span></div>'
    });
  }).join("");
  /* 대화에 이 한자가 등장하는 실전 대사를 카드 맨 위에 먼저 보여 주어 대화만 외워도 한자가 체화되게 한다 */
  let topDlg="";
  if(kHits.length){
    const extra=kHits.find(h=>!usedDlg.has(h.dlgId+":"+h.lineIdx));
    if(extra&&(usedDlg.size===0||/^d\d+$/.test(extra.dlgId))){
      topDlg=exBlock(extra.s,extra.ko,{badge:"対話",target:e.k,dlgHit:extra});
    }
  }
  const blocks=topDlg+exBlocks;
  return '<div class="card" data-r="'+rank+'">'
    +'<button class="bookmark-btn'+(bookmarks.has(rank)?' active':'')+'" data-r="'+rank+'" aria-label="북마크"></button>'
    +'<div class="kanjiCol">'
    +'<span class="rank">'+(rankLabel||('#'+rank))+'</span><div class="bigK">'+esc(e.k)+'</div>'
    +'<div class="hun">'+esc(e.hun)+'</div>'+kor+'</div>'
    +'<div class="exCol"><div class="readRow">'
    +'<span class="rBadge on">音</span><span class="readTx">'+esc(e.on)+'</span>'
    +'<span class="rBadge kn">訓</span><span class="readTx">'+esc(e.kun)+'</span>'
    +'</div>'+blocks+'</div></div>';
}
const STUDYBYK={};
if(typeof STUDY_FULL!=='undefined')STUDY_FULL.forEach(e=>{STUDYBYK[e.k]=e;});
STUDY.forEach(e=>{STUDYBYK[e.k]=e;});
function basicCardHTML(r,rank,rankLabel){
  const kor=r[3]?'<div class="korSnd">한국음 '+esc(r[3])+'</div>':'';
  let extraDlg="";
  if(hasTALK&&DLG_INDEX.byKanji.has(r[0])){
    const kh=DLG_INDEX.byKanji.get(r[0])[0];
    if(kh)extraDlg=exBlock(kh.s,kh.ko,{badge:"対話",target:r[0],dlgHit:kh});
  }
  return '<div class="card basic" data-r="'+rank+'"><div class="kanjiCol">'
    +'<span class="rank">'+(rankLabel||('#'+rank))+'</span><div class="bigK">'+esc(r[0])+'</div>'+kor+'</div>'
    +'<div class="exCol"><div class="readRow">'
    +'<span class="rBadge on">音</span><span class="readTx">'+esc(r[1]||"—")+'</span>'
    +'<span class="rBadge kn">訓</span><span class="readTx">'+esc(r[2]||"—")+'</span></div>'
    +'<div class="basicMean"><span class="en">'+esc(r[5]||"")+'</span></div>'
    +'<div class="basicMeta">'+gradeBadge(r[4])+'</div>'+extraDlg+'</div></div>';
}
let studyItems=[],studyPage=0;const PAGE=4;
/* 카드 HTML 은 지금 보이는 페이지 분량만 만든다.
   예전에는 2,454장을 통째로 문자열로 만들어 둔 뒤 100장만 붙였다 —
   탭을 누를 때마다 1초 넘게 걸리던 주된 원인.
   이제 목록에는 가벼운 참조({e} 또는 {r})만 담고 그릴 때 만든다. */
function studyItemHTML(x){
  return x.e?cardHTML(x.e,x.rank,x.rankLabel):basicCardHTML(x.r,x.rank,x.rankLabel);
}
function renderStudy(){
  const q=$("#qStudy").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  const filtered=fLv!=="all";
  studyItems=[];let exShown=0;
  const byLv={all:0,"5":0,"4":0,"3":0,"2":0,"1":0};
  ALL.forEach((r,i)=>{
    const rank=i+1, e=STUDYBYK[r[0]];
    const rankLabel=r[4]===20?'식재료':('#'+rank);
    const lv=gradeToLv(r[4]);
    if(fJoyo==="joyo"&&!isJoyo(r[4]))return;   /* 상용한자 2,136 안 */
    if(fJoyo==="out"&&isJoyo(r[4]))return;     /* 그 밖(인명용·표외·추가·식재료) */
    let match=false;
    if(e){
      match=!q||hay(e.k,e.hun,e.on,e.kun,e.kor,e.ex.map(x=>[x.s,x.ko])).includes(q);
    }else{
      if(filtered)return; /* basic-only rows have no level example context */
      match=!q||hay(r[0],r[1],r[2],r[3],r[5]).includes(q);
    }
    if(!match) return;
    byLv.all++; if(byLv[lv]!==undefined) byLv[lv]++;
    if(filtered&&lv!==fLv)return;
    if(e){
      exShown+=e.ex.length;
      studyItems.push({rank:rank,rankLabel:rankLabel,e:e,r:null});
    }else{
      studyItems.push({rank:rank,rankLabel:rankLabel,e:null,r:r});
    }
  });
  ["all","5","4","3","2","1"].forEach(l=>{
    const el=$('#lvChips .chip[data-l="'+l+'"]');
    if(el) el.innerHTML=(l==="all"?"N 전체":"N"+l)+' <span class="chipN">'+num(byLv[l]||0)+'</span>';
  });
  studyPage=0;
  paintStudy(false);
  const bits=[];
  if(fJoyo==="joyo")bits.push("상용한자 2,136 안");
  if(fJoyo==="out")bits.push("상용한자 밖 318");
  if(filtered)bits.push("예문 "+num(exShown)+"개");
  setCount(MODE.study+" "+num(studyItems.length)+"자", bits.join(" · "));
}
function paintStudy(scroll){
  if(!studyItems.length){
    $("#view-study").innerHTML=emptyNote("study");
    setPager();return;
  }
  if(studyPage>studyItems.length-1)studyPage=Math.floor((studyItems.length-1)/PAGE)*PAGE;
  if(studyPage<0)studyPage=0;
  const end=Math.min(studyPage+PAGE,studyItems.length);
  $("#view-study").innerHTML=studyItems.slice(studyPage,end).map(studyItemHTML).join("");
  setPager(end);
  updateProgress();
  if(scroll)scrollTop();
}
function setPager(end){
  const n=studyItems.length;
  end=end||Math.min(studyPage+PAGE,n);
  const info=n?((studyPage+1)+"–"+end+" / "+num(n)+"자 · 순위 "+studyItems[studyPage].rank+"~"+studyItems[end-1].rank):"0자";
  $$(".pager .pgInfo").forEach(el=>el.textContent=info);
  $$(".pager").forEach(p=>p.classList.toggle("hidden",n<=PAGE));
  $$('.pgBtn[data-a="prev"]').forEach(b=>b.disabled=studyPage<=0);
  $$('.pgBtn[data-a="next"]').forEach(b=>b.disabled=end>=n);
}
function studyPager(a,val){
  if(a==="prev")studyPage=Math.max(0,studyPage-PAGE);
  else if(a==="next"){if(studyPage+PAGE<studyItems.length)studyPage+=PAGE;}
  else if(a==="go"){const n=parseInt(val,10);if(!n)return;
    let idx=studyItems.findIndex(x=>x.rank>=n);if(idx<0)idx=studyItems.length-1;
    studyPage=Math.floor(idx/PAGE)*PAGE;}
  paintStudy(true);
}
document.addEventListener("click",e=>{const b=e.target.closest(".pager .pgBtn");if(!b)return;
  const inp=b.closest(".pager").querySelector(".pgRank");studyPager(b.dataset.a,inp?inp.value:null);});
document.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const inp=e.target.closest(".pgRank");if(inp)studyPager("go",inp.value);});
function syncSideRail(){
  const pager=$("#pagerTop"),slot=$("#sidePagerSlot"),study=$("#view-study"),main=$("#main");
  if(!pager||!slot||!study||!main)return;
  if(window.matchMedia("(min-width:1000px)").matches){
    if(pager.parentElement!==slot)slot.appendChild(pager);
  }else if(pager.parentElement!==main){
    main.insertBefore(pager,study);
  }
}
window.addEventListener("resize",syncSideRail);
window.addEventListener("load",syncSideRail);

/* ══════════ 화면 사이 건너뛰기 — 배지·강조를 한 규칙으로 ══════════ */
function relBadges(list){
  const rels=(list||[]).filter(p=>PATMAP[p]);
  if(!rels.length)return "";
  return '<span class="uFootLabel">관련 문형</span>'+rels.map(p=>'<span class="patBadge pB'+PATMAP[p].lv
    +'" data-p="'+esc(p)+'"><span class="pj">'+esc(p)+'</span></span>').join(" ");
}
function bindJumps(sel){
  $$(sel+" .patBadge").forEach(b=>b.onclick=()=>gotoPat(b.dataset.p));
  $$(sel+" .jumpBadge[data-cj]").forEach(b=>b.onclick=()=>gotoConj(b.dataset.cj));
  $$(sel+" .jumpBadge[data-ps]").forEach(b=>b.onclick=()=>gotoPos(b.dataset.ps));
}
/* content-visibility 로 접힌 카드는 실제 크기를 알기 전까지 추정 높이로 배치된다.
   그래서 먼 곳으로 한 번에 부드럽게 굴러가면 목표에 못 미치거나 지나친다.
   즉시 한 번 옮겨 대상을 화면 안에 들이고(그새 앞 카드들이 실제 크기로 자리를
   잡는다), 레이아웃이 확정된 다음 두어 번 더 맞춘다. */
function scrollToTarget(el,block){
  if(!el)return;
  const sc=SCROLL();
  const prev=sc?sc.style.scrollBehavior:"";
  if(sc)sc.style.scrollBehavior="auto";
  const blk=block||"center";
  const snap=()=>el.scrollIntoView({block:blk});
  snap();
  requestAnimationFrame(function(){
    snap();
    requestAnimationFrame(function(){
      snap();
      if(sc)sc.style.scrollBehavior=prev;
    });
  });
}
/* 건너뛴 뒤 그 카드를 짚어 준다. 네 화면이 같은 강조(.hl)와 같은 스크롤을 쓴다 */
function focusCard(sel){
  const el=$(sel);if(!el)return;
  setTimeout(()=>scrollToTarget(el,"start"),60);
}

/* ══════════ 화면별 페이징 ══════════
   문형 698 · 품사 1,003 · 대화 6,191줄 같은 화면은 한 번에 모두 무어 놓으면
   스크롤이 끝없어지고 DOM 이 무거워진다. 그래서 각 화면은
   「블록(장 헤더 · 카드)」을 배열로 만들어 여기로 넘기고,
   여기서 한 번에 PGPER 개만 무어 놓는다 — 나머지는 아래 페이저로 넘긴다.
   장 헤더는 그 자리에 드러나는 소속 카드가 있을 때만 세운다.
   검색·필터를 바꾸면 서명(sig)이 달라지고, 달라진 때에만 첫 페이지로 돌아간다. */
/* 한 페이지 = 대략 4~5화면. 카드 한 장이 1,000px 를 넘는 화면(대화·품사)은
   장수를 확 줄여야 스크롤이 짧아진다. 목록 위 페이저는 스크롤에 붙어 있다. */
const PGPER={talk:3,pat:10,gram:10,conj:3,pos:4,posW:20,expr:10,spoken:6,pitch:6};
const PG={},PGFN={};
function pgSig(){let s="";for(let i=0;i<arguments.length;i++)s+=String(arguments[i])+"\u0001";return s;}
function pgFlush(key,sig,blocks,mount,emptyMode){
  const per=PGPER[key]||50;
  const t=blocks.reduce((a,b)=>a+(b.t==="c"?1:0),0);
  const st=PG[key]||(PG[key]={sig:"",page:0,total:0,end:0,keys:[]});
  if(st.sig!==sig){st.sig=sig;st.page=0;}
  st.total=t;
  if(!t){st.keys=[];st.end=0;st.page=0;$(mount).innerHTML=emptyNote(emptyMode);return;}
  if(st.page>Math.floor((t-1)/per))st.page=Math.floor((t-1)/per);
  if(st.page<0)st.page=0;
  const from=st.page*per,to=Math.min(from+per,t),keys=[];
  /* 헤더에는 그 헤더가 감싼 카드 중 이 페이지에 드러나는 수를 세운다 */
  const info=new Map();let ci=0;const stack=[];
  blocks.forEach(b=>{
    if(b.t==="h"){
      while(stack.length&&stack[stack.length-1].lv>=b.lv)stack.pop();
      const o={n:0,lv:b.lv};stack.push(o);info.set(b,o);return;
    }
    keys.push(b.k||"");
    if(ci>=from&&ci<to){stack.forEach(o=>o.n++);info.set(b,ci);}
    ci++;
  });
  st.keys=keys;st.end=to;
  let h="",i=-1;
  blocks.forEach(b=>{
    if(b.t==="h"){const o=info.get(b);if(o&&o.n>0)h+=b.html;return;}
    const my=++i;
    if(my>=from&&my<to)h+=b.html;
  });
  $(mount).innerHTML=pgBar(key,t,from,to,per,true)+h+pgBar(key,t,from,to,per);
}
/* 페이저 막대 — 한 페이지에 다 들어가는 화면은 두지 않는다.
   목록 위 막대(top)는 스크롤에 붙어 있어, 끝까지 굴러 내려가지 않아도 페이지를 넘길 수 있다 */
function pgBar(key,t,from,to,per,top){
  const st=PG[key];
  if(t<=per){st.page=0;return "";}
  const pages=Math.ceil(t/per);
  return '<div class="pgFoot'+(top?" top":"")+'" data-key="'+key+'">'
    +'<button type="button" class="pgBtn" data-pga="prev" data-pg="'+key+'"'+(from<=0?" disabled":"")+'>\u2039 이전</button>'
    +'<span class="pgInfo">'+num(from+1)+"\u2013"+num(to)+" / "+num(t)+'</span>'
    +'<span class="pgJump"><span class="pgJumpLabel">페이지</span>'
      +'<input class="pgNo" type="number" min="1" max="'+pages+'" placeholder="예: 3">'
      +'<button type="button" class="pgBtn" data-pga="go" data-pg="'+key+'">이동</button></span>'
    +'<button type="button" class="pgBtn" data-pga="next" data-pg="'+key+'"'+(to>=t?" disabled":"")+'>다음 \u203A</button>'
    +'</div>';
}
/* 페이지를 옮긴 뒤 — 필터는 그대로 두고 그 화면만 다시 그린다 */
function pgPaint(key){const f=PGFN[key];if(f)f();}
/* 점퍼 대상 카드가 드러나는 페이지로 넘어간 다음 그 카드를 짚는다 */
function pgGoto(key,k){
  const st=PG[key];
  if(!st||!st.keys||!st.keys.length||k==null)return;
  const i=st.keys.indexOf(String(k));
  if(i<0)return;
  const per=PGPER[key]||50;
  if(i>=st.page*per&&i<(st.page+1)*per)return;
  st.page=Math.floor(i/per);
  pgPaint(key);
}
document.addEventListener("click",e=>{
  const b=e.target.closest(".pgFoot .pgBtn");
  if(!b)return;
  const foot=b.closest(".pgFoot"),key=foot.getAttribute("data-key"),st=PG[key];
  if(!st)return;
  const per=PGPER[key]||50;
  if(b.dataset.pga==="prev")st.page=Math.max(0,st.page-1);
  else if(b.dataset.pga==="next")st.page=st.page+1;
  else if(b.dataset.pga==="go"){
    const inp=foot.querySelector(".pgNo"),n=parseInt(inp&&inp.value,10);
    if(!n)return;
    st.page=Math.min(Math.max(1,n),Math.ceil(st.total/per))-1;
  }
  pgPaint(key);scrollTop();
});
document.addEventListener("keydown",e=>{
  if(e.key!=="Enter")return;
  if(!e.target||!e.target.classList||!e.target.classList.contains("pgNo"))return;
  const foot=e.target.closest(".pgFoot"),key=foot?foot.getAttribute("data-key"):null;
  const st=key?PG[key]:null;
  if(!st)return;
  const per=PGPER[key]||50,n=parseInt(e.target.value,10);
  if(!n)return;
  st.page=Math.min(Math.max(1,n),Math.ceil(st.total/per))-1;
  e.target.value="";
  pgPaint(key);scrollTop();
});

/* ══════════ 문형 사전 — 의미 분류 → 클러스터 2단 묶음 ══════════ */
let pLv="all", pCat="all";
const PAT_CATS=["basic","josa","conj","expr","give","te","time","reason","contrast","cond","guess","quote","topic","degree","state","change","purpose","duty","final","neg","nom","link","lit","keigo","adv"];
function paintPatCats(){
  const el=$("#patCat"); if(!el) return;
  const q=$("#qPat").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  const base=PATS.filter(p=>{
    if(pLv!=="all"&&p.lv!==pLv) return false;
    return !q||hay(p.pat,p.mean,p.clu,p.ex.map(x=>[x.s,x.ko])).includes(q);
  });
  const by={}; base.forEach(p=>{by[p.cat]=(by[p.cat]||0)+1;});
  let h='<button class="chip'+(pCat==="all"?" on":"")+'" data-pc="all">전체 <span class="chipN">'+num(base.length)+'</span></button>';
  PAT_CATS.forEach(c=>{const n=by[c]||0; if(!n) return;
    h+='<button class="chip'+(pCat===c?" on":"")+'" data-pc="'+esc(c)+'">'+esc(CATNAME[c]||c)+' <span class="chipN">'+num(n)+'</span></button>';});
  el.innerHTML=h;
}
/* 고급 장(M1~M3)은 문형 사전과 표제가 전부 겹쳐 문형으로 일원화했다.
   데이터는 그대로 두고(되돌리기용) 문법 화면·통합검색에서만 숨긴다 */
const GRAM_HIDDEN_CH=["M1","M2","M3"];
const gramVisible=g=>GRAM_HIDDEN_CH.indexOf(g.ch)<0;
function normPatKey(s){
  return stripM(String(s||"")).replace(/[〜~～]/g,"").replace(/[\s・·.,，。!?！？()（）「」『』"']/g,"").toLowerCase();
}
let PATGRAM=null;
function patGramItem(pat){
  if(!PATGRAM){
    PATGRAM={};
    (typeof GRAMMAR!=="undefined"?GRAMMAR:[]).forEach(g=>{
      if(gramVisible(g))return;
      const k=normPatKey(g.t);
      if(k&&!PATGRAM[k])PATGRAM[k]=g;
    });
  }
  return PATGRAM[normPatKey(pat)]||null;
}
function renderPat(hlPat){
  const q=$("#qPat").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  /* 레벨 카운트: 검색+분류만 반영, 레벨 자체는 제외 */
  const forCount=PATS.filter(p=>{
    if(pCat!=="all"&&p.cat!==pCat) return false;
    return !q||hay(p.pat,p.mean,p.clu,p.ex.map(x=>[x.s,x.ko])).includes(q);
  });
  paintLvCounts("#patLv",forCount,p=>String(p.lv||""));
  paintPatCats();
  /* 원본 순서를 유지하면서 cat → clu 두 단계로 버킷에 담는다.
     정렬하지 않고 "처음 나온 순서"를 쓰므로 레벨 흐름이 흐트러지지 않는다 */
  const order=[],bucket={};
  let n=0;
  PATS.forEach(p=>{
    if(pLv!=="all"&&p.lv!==pLv)return;
    if(pCat!=="all"&&p.cat!==pCat)return;
    if(q&&!hay(p.pat,p.mean,p.clu,p.ex.map(x=>[x.s,x.ko])).includes(q))return;
    n++;
    if(!bucket[p.cat]){bucket[p.cat]={order:[],clu:{}};order.push(p.cat);}
    const b=bucket[p.cat];
    const key=p.clu||"—";
    if(!b.clu[key]){b.clu[key]=[];b.order.push(key);}
    b.clu[key].push(p);
  });
  const blk=[];
  order.forEach(c=>{
    const b=bucket[c],cnt=b.order.reduce((a,k)=>a+b.clu[k].length,0);
    blk.push({t:"h",lv:0,html:secHd("",CATNAME[c]||c,cnt+"개 · "+b.order.length+"묶음")});
    b.order.forEach(k=>{
      const list=b.clu[k];
      blk.push({t:"h",lv:1,html:'<div class="cluHd">'+esc(k)+'<em>'+list.length+'</em></div>'});
      list.forEach(p=>{
        /* 숨긴 문법 고급 장과 같은 표제면 그 긴 설명과 링크 배지를 이 카드에 싣는다 */
        const gi=patGramItem(p.pat);
        const cid=gi?conjLinkFor(gi.t):"", pid=gi?posLinkFor(gi.t):"";
        const foot=[
          cid?'<span class="jumpBadge" data-cj="'+cid+'">'+fmt(CONJBYID[cid].t)+'</span>':"",
          pid?'<span class="jumpBadge jbPos" data-ps="'+pid+'">'+fmt(POSBYID[pid].t)+'</span>':"",
          gi?relBadges(gi.rel):""
        ].filter(Boolean).join(" ");
        blk.push({t:"c",k:p.pat,html:'<div class="uCard'+(hlPat===p.pat?" hl":"")+'" data-p="'+esc(p.pat)+'">'
          +uTop(lvBadge(p.lv),fmt(p.pat),CATNAME[p.cat]||p.cat,true)
          +(gi?'<div class="uDesc">'+fmt(gi.desc)+'</div>':"")
          +meanBox(p.mean)
          +exList(p.ex,{itemKind:"문형",itemKey:p.pat})
          +(foot?'<div class="uFoot">'+foot+'</div>':"")
          +'</div>'});
      });
    });
  });
  PGFN.pat=()=>renderPat(hlPat);
  pgFlush("pat",pgSig(pLv,pCat,q),blk,"#view-pat","pat");
  setCount(MODE.pat+" "+num(n)+"개","의미 분류 "+order.length+"갈래"+(pCat!=="all"?" · "+(CATNAME[pCat]||pCat):""));
  bindJumps("#view-pat");
  if(hlPat){pgGoto("pat",hlPat);focusCard("#view-pat .uCard.hl");}
}
function gotoPat(p){
  switchView("pat");
  $("#qPat").value=p;pLv="all";pCat="all";
  chipAll("#patLv","l");
  renderPat(p);
}

/* ══════════ 문법 ══════════ */
const GRAM_CH=[["A","발음 팁"],["B","품사"],["C","명사·지시·수"],["D","동사총론"],["E","동사활용"],["F","형용사"],["G1","조사①"],["G2","조사②"],["H","조동사"],["I","상·보조"],["J","수수"],["K","경어"],["L","문장"],["M3","N3 고급"],["M2","N2 고급"],["M1","N1 고급"],["Z","일본식 사고"]];
const GRAM_BY_CH={"A":"발음","B":"품사","C":"명사","D":"동사","E":"동사 활용","F":"형용사","G1":"조사","G2":"조사","H":"조동사","I":"상·보조","J":"수수","K":"경어","L":"문장","M3":"고급","M2":"고급","M1":"고급","Z":"사고"};
/* 문법 항목 → 활용표 항목 연결. 위에서부터 먼저 걸리는 것을 쓴다 */
const GRAM2CONJ=[
  [/3그룹|그룹 구별|동사의 특징과 활용|그룹 분류/,"v-grp"],
  [/て형 만들기|음편/,"v-onbin"],
  [/자동사|타동사/,"v-jita"],
  [/보조동사|ている|てある|ておく|てしまう|ていく|てくる|てみる/,"v-hojo"],
  [/보통형/,"a-futsu"],
  [/조건형 ば|たら 조건|なら 조건|と 조건|条件|조건/,"c-cond"],
  [/れる・られる|せる・させる/,"x-aux"],
  [/사전형|ます형|た형|ない형|가능형|의지형|명령형|금지형|受身|수동형|使役|사역|なさい|ず\/ぬ/,"v-g1"],
  [/い형용사/,"a-i"],
  [/な형용사|형용동사/,"a-na"],
  [/수수|あげる|くれる|もらう/,"c-juju"],
  [/경어|존경|겸양|정중어|お·ご|バイト/,"k-tbl"],
  [/지시|こそあど|코소아도/,"w-kosoado"],
  [/조수사|수량|수사|숫자|조수/,"w-counter"],
  [/날짜|시각|時刻/,"w-date"],
  [/의문/,"w-q"],
  [/부사/,"w-adv"],
  [/そうだ|ようだ|らしい|はず|べき|みたい|조동사/,"x-aux"]
];
/* 문법 항목 → 품사 사전 연결 (조사·부사·수사·형용사 장) */
const GRAM2POS=[
  [/형식명사|形式名詞|名詞化/,"nn-keishiki"],
  [/동사 3그룹|그룹 구별|동사의 특징|3グループ/,"vb-g1"],
  [/자동사|타동사/,"vb-pair"],
  [/수수|あげる|くれる|もらう/,"vb-kihon"],
  [/^は[\s(（]|は와 が|「は」と「が」/,"js-wa"],
  [/^が[\s(（]/,"js-ga"],[/^を[\s(（]/,"js-wo"],[/^に[\s(（]/,"js-ni"],
  [/^へ[\s(（]/,"js-he"],[/^で[\s(（]/,"js-de"],[/^と[\s(（]/,"js-to"],
  [/から·まで|から・まで/,"js-kara"],[/^より/,"js-yori"],[/^も[\s(（]/,"js-mo"],
  [/しか|^だけ|ばかり|のみ/,"js-dake"],
  [/くらい|ぐらい|^ほど|など|なんか/,"js-kurai"],
  [/さえ|こそ/,"js-sae"],
  [/명사 수식 の/,"js-no"],
  [/접속조사 て|ので|のに|理由・原因/,"js-kara-node"],
  [/접속조사 が|けれど|逆接/,"js-ga-kedo"],
  [/ながら|たり/,"js-nagara"],
  [/条件形|조건 4형/,"js-cond"],
  [/종조사|終助詞/,"js-shuu"],
  [/引用|인용/,"js-heiritsu"],
  [/助詞|어순·조사/,"js-ga"],
  [/지시어|こそあど/,"su-kihon"],
  [/의문사/,"su-kihon"],
  [/수사와 읽기|数詞/,"su-kihon"],
  [/조수사|助数詞/,"su-josuu"],
  [/い형용사|な형용사|형용동사|形容詞/,"ke-i-pair"],
  [/부사|副詞/,"fk-teido"],
  [/感動詞|감탄사/,"kd-odoroki"],
  [/接続詞|접속사/,"sz-all"],
  [/10품사|品詞/,"js-ga"]
];
const CONJBYID={};if(hasCONJ)CONJ.forEach(c=>CONJBYID[c.id]=c);
function conjLinkFor(title){
  if(!hasCONJ)return "";
  for(const [re,id] of GRAM2CONJ){ if(re.test(title)&&CONJBYID[id])return id; }
  return "";
}
const POSBYID={};POS.forEach(x=>POSBYID[x.id]=x);
function posLinkFor(title){
  if(!hasPOS)return "";
  for(const [re,id] of GRAM2POS){ if(re.test(title)&&POSBYID[id])return id; }
  return "";
}
/* 분류 칩은 JLPT 레벨만 둔다. 장(ch) 머리글은 카드 섹션으로 남긴다 */
let gLv="all", gCh="all", gShowAdv=false;
const GRAM_CH_ORDER=["A","N","Z","B","C","D","I","E","F","G1","G2","H","J","K","L","M3","M2","M1"];
function paintGramCats(base){
  const el=$("#gramCh"); if(!el) return;
  const by={}; base.forEach(g=>{by[g.ch]=(by[g.ch]||0)+1;});
  const order=GRAM_CH_ORDER.filter(ch=>by[ch]);
  let h='<button class="chip'+(gCh==="all"?" on":"")+'" data-gc="all">전체 장 <span class="chipN">'+num(base.length)+'</span></button>';
  order.forEach(ch=>{const name=(GRAM_CH.find(x=>x[0]===ch)||[])[1]||ch; h+='<button class="chip'+(gCh===ch?" on":"")+'" data-gc="'+esc(ch)+'">'+esc(name)+' <span class="chipN">'+num(by[ch])+'</span></button>';});
  el.innerHTML=h;
  const adv=$("#gramAdv .chip"); if(adv) adv.classList.toggle("on",!!gShowAdv);
}
function grammarMeaningHint(g){
  const desc=(g.desc||"").replace(/\s+/g," ").trim();
  if(!desc)return g.t;
  const sentences=desc.match(/[^.!?。！？]+[.!?。！？]?/g)||[desc];
  let hint=sentences[0].trim();
  const fsent=sentences.slice(1).find(s=>/(뜻|의미|나타내|표현|쓰|사용|기능|조건|이유|강조|정중|부정|과거|진행|상태|준비|완료|추측|희망|수동|사역|존경|겸양)/.test(s));
  if(fsent&&fsent.trim()!==hint)hint+=' '+fsent.trim();
  return hint.length>150?hint.slice(0,147)+'…':hint;
}
function renderGrammar(){
  if(typeof GRAMMAR==="undefined"){$("#view-gram").innerHTML=loadFail("gram");return;}
  const q=$("#qGram").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  if(!gShowAdv && (gCh==="M1"||gCh==="M2"||gCh==="M3")) gCh="all";
  const baseAll=GRAMMAR.filter(g=>{
    if(!gShowAdv && !gramVisible(g)) return false;
    return !q||hay(g.t,g.desc,g.cn,g.ex.map(x=>[x.s,x.ko])).includes(q);
  });
  const base=baseAll.filter(g=> (gCh==="all"||g.ch===gCh));
  paintLvCounts("#gramLv",base,g=>String(g.lv||"0"));
  paintGramCats(baseAll.filter(g=> (gLv==="all"||String(g.lv)===gLv)));
  const keep=base.filter(g=> (gLv==="all"||String(g.lv)===gLv));
  const perCh={};keep.forEach(g=>{perCh[g.ch]=(perCh[g.ch]||0)+1;});
  const blk=[];let curCh="";
  keep.forEach(g=>{
    if(g.ch!==curCh){curCh=g.ch;blk.push({t:"h",lv:0,html:secHd("",g.cn,perCh[g.ch]+"항목")});}
    const cid=conjLinkFor(g.t), pid=posLinkFor(g.t);
    const foot=[
      cid?'<span class="jumpBadge" data-cj="'+cid+'">'+fmt(CONJBYID[cid].t)+'</span>':"",
      pid?'<span class="jumpBadge jbPos" data-ps="'+pid+'">'+fmt(POSBYID[pid].t)+'</span>':"",
      relBadges(g.rel)
    ].filter(Boolean).join(" ");
    blk.push({t:"c",k:g.t,html:'<div class="uCard">'
      +uTop(lvBadge(g.lv),fmt(g.t),g.cn)
      +'<div class="uDesc">'+fmt(g.desc)+'</div>'
      +meanBox(grammarMeaningHint(g))
      +exList(g.ex,{itemKind:"문법",itemKey:g.t})
      +(foot?'<div class="uFoot">'+foot+'</div>':"")
      +'</div>'});
  });
  PGFN.gram=()=>renderGrammar();
  pgFlush("gram",pgSig(gLv,gCh,gShowAdv,q),blk,"#view-gram","gram");
  setCount(MODE.gram+" "+num(keep.length)+"항목",Object.keys(perCh).length+"장"+(gShowAdv?" · 고급 포함":" · 고급은 문형 사전과 연동"));
  bindJumps("#view-gram");
}
$("#gramLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  gLv=c.dataset.l;setChips("#gramLv",c);renderGrammar();});
if($("#gramCh"))$("#gramCh").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  gCh=c.dataset.gc||"all";renderGrammar();});
if($("#gramAdv"))$("#gramAdv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  gShowAdv=!gShowAdv;renderGrammar();});
$("#qGram").addEventListener("input",debounce(()=>renderGrammar(),150));

/* ══════════ 활용표 ══════════ */
/* 분류 칩은 문형 탭처럼 JLPT 레벨(N5~N1)로 둔다. 묶음(g/gn) 머리글은 카드 섹션으로 남긴다 */
let cjLv="all", cjG="all";
function paintConjCats(base){
  const el=$("#conjG"); if(!el||typeof CONJ==="undefined") return;
  const by={}; base.forEach(c=>{const k=c.g; by[k]=(by[k]||0)+1;});
  const seen=[]; CONJ.forEach(c=>{if(seen.indexOf(c.g)<0) seen.push(c.g);});
  let h='<button class="chip'+(cjG==="all"?" on":"")+'" data-cg="all">전체 묶음 <span class="chipN">'+num(base.length)+'</span></button>';
  seen.forEach(g=>{const n=by[g]||0; if(!n) return; const gn=(CONJ.find(c=>c.g===g)||{}).gn||g; h+='<button class="chip'+(cjG===g?" on":"")+'" data-cg="'+esc(g)+'">'+esc(gn)+' <span class="chipN">'+num(n)+'</span></button>';});
  el.innerHTML=h;
}
function cellExHTML(ex){
  if(!ex)return "";
  const arr=Array.isArray(ex)?ex:[ex];
  return arr.filter(x=>x&&x.s).map(x=>'<span class="cellEx"><span class="ceS">'+fmt(x.s)+'</span>'
    +(x.ko?'<span class="ceKo">'+esc(x.ko)+'</span>':"")+'</span>').join("");
}
function tableHTML(head,rows,exCells){
  return '<div class="tableWrap"><table><thead><tr>'
    +head.map(x=>'<th scope="col">'+fmt(x)+'</th>').join("")
    +'</tr></thead><tbody>'
    +rows.map((r,ri)=>'<tr>'+r.map((c,ci)=>'<td class="cellJP">'+fmt(c)+cellExHTML(exCells&&exCells[ri]?exCells[ri][ci]:null)+'</td>').join("")+'</tr>').join("")
    +'</tbody></table></div>';
}
function buildConjExList(c){
  const out=[];
  if(c.ex&&c.ex.length)out.push(...c.ex);
  if(c.exCells){
    c.exCells.forEach(row=>{
      if(!Array.isArray(row))return;
      row.forEach(cell=>{
        if(Array.isArray(cell))cell.forEach(x=>{if(x&&x.s&&!out.some(o=>o.s===x.s))out.push(x);});
        else if(cell&&cell.s&&!out.some(o=>o.s===cell.s))out.push(cell);
      });
    });
  }
  return out;
}
function renderConj(hlId){
  if(!hasCONJ){$("#view-conj").innerHTML=loadFail("conj");return;}
  const q=$("#qConj").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  const baseAll=CONJ.filter(c=>{
    if(cjG!=="all"&&c.g!==cjG) return false;
    if(!q) return true;
    const cellTexts=[];(c.exCells||[]).forEach(row=>(row||[]).forEach(x=>{
      if(Array.isArray(x))x.forEach(y=>{if(y)cellTexts.push(y.s,y.ko);});
      else if(x)cellTexts.push(x.s,x.ko);
    }));
    return hay(c.t,c.desc,c.tip,c.head,c.rows,c.ex.map(x=>[x.s,x.ko]),cellTexts).includes(q);
  });
  paintLvCounts("#conjLv",baseAll,c=>String(c.lv||""));
  paintConjCats(CONJ.filter(c=>{
    if(cjLv!=="all"&&String(c.lv)!==cjLv) return false;
    if(!q) return true;
    const cellTexts=[];(c.exCells||[]).forEach(row=>(row||[]).forEach(x=>{
      if(Array.isArray(x))x.forEach(y=>{if(y)cellTexts.push(y.s,y.ko);});
      else if(x)cellTexts.push(x.s,x.ko);
    }));
    return hay(c.t,c.desc,c.tip,c.head,c.rows,c.ex.map(x=>[x.s,x.ko]),cellTexts).includes(q);
  }));
  const keep=baseAll.filter(c=> (cjLv==="all"||String(c.lv)===cjLv));
  const perG={};keep.forEach(c=>{perG[c.g]=(perG[c.g]||0)+1;});
  const blk=[];let curG="",rows=0;
  keep.forEach(c=>{
    rows+=c.rows.length;
    if(c.g!==curG){curG=c.g;blk.push({t:"h",lv:0,html:secHd("",c.gn,perG[c.g]+"표")});}
    blk.push({t:"c",k:c.id,html:'<div class="uCard'+(hlId===c.id?" hl":"")+'" id="cj-'+esc(c.id)+'">'
      +uTop(lvBadge(c.lv),fmt(c.t),c.id)
      +'<div class="uDesc">'+fmt(c.desc)+'</div>'
      +tableHTML(c.head,c.rows,c.exCells)
      +(c.tip?tipBox(fmt(c.tip)):"")
      +exList(buildConjExList(c),{itemKind:"활용표",itemKey:c.t})
      +'</div>'});
  });
  PGFN.conj=()=>renderConj(hlId);
  pgFlush("conj",pgSig(cjLv,cjG,q),blk,"#view-conj","conj");
  setCount(MODE.conj+" "+num(keep.length)+"표","표 "+num(rows)+"행"+(cjG!=="all"?" · "+(((CONJ.find(c=>c.g===cjG)||{}).gn)||cjG):""));
  if(hlId){pgGoto("conj",hlId);focusCard("#cj-"+hlId);}
}
function gotoConj(id){
  switchView("conj");
  $("#qConj").value="";cjLv="all";cjG="all";
  chipAll("#conjLv","l");
  renderConj(id);
}
/* ══════════ 활용 드릴 ══════════
   활용표의 각 행(활용형)과 각 열(동사)에서 한 칸을 문제로 낸다.
   정답은 표에 있는 그 칸이고, 규칙 칸은 틀렸을 때 힌트로 보여 준다. */
let cjDrillOn=false, cjDrillPool=null, cjDrillCur=null, cjDrillOk=0, cjDrillNo=0;
function cjDrillBuild(){
  const pool=[];
  if(!hasCONJ)return pool;
  CONJ.forEach(c=>{
    const head=c.head||[], rows=c.rows||[];
    if(head.length<3)return;
    rows.forEach(row=>{
      for(let ci=2;ci<head.length;ci++){
        const ansCell=row[ci]; if(!ansCell)continue;
        const ans=stripM(String(ansCell)).trim(), verb=stripM(String(head[ci]||"")).trim();
        if(!ans||!verb||ans==="—"||ans==="-"||ans===verb)continue;
        if(/[·／\/]/.test(ans)||ans.length>10||/→/.test(ans))continue;
        pool.push({form:String(row[0]||""),verb,answer:ans,rule:String(row[1]||""),card:c.t});
      }
    });
  });
  return pool;
}
function cjDrillNext(){
  if(!cjDrillPool||!cjDrillPool.length)cjDrillPool=cjDrillBuild();
  const el=$("#conjDrill"); if(!el)return;
  if(!cjDrillPool.length){el.innerHTML='<div class="note">드릴에 쓸 표가 없습니다.</div>';return;}
  cjDrillCur=cjDrillPool[Math.floor(Math.random()*cjDrillPool.length)];
  el.innerHTML='<div class="uCard drillCard">'
    +'<div class="uTop"><span class="uT jp">'+fmt(cjDrillCur.verb)+'</span><span class="uMeta">'+esc(cjDrillCur.form)+'</span></div>'
    +'<div class="drillScore">맞힘 <b>'+num(cjDrillOk)+'</b> · 틀림 <b>'+num(cjDrillNo)+'</b></div>'
    +'<div class="drillQ">「'+fmt(cjDrillCur.verb)+'」의 '+esc(cjDrillCur.form)+'은?</div>'
    +'<div class="drillRow"><input id="drillIn" class="drillIn" type="text" autocomplete="off" spellcheck="false" placeholder="정답 입력">'
    +'<button type="button" class="pgBtn" id="drillCheck">확인</button>'
    +'<button type="button" class="pgBtn" id="drillShow">정답 보기</button>'
    +'<button type="button" class="pgBtn" id="drillNext">다음</button></div>'
    +'<div class="drillFb" id="drillFb"></div></div>';
  $("#drillCheck").onclick=()=>cjDrillCheck(false);
  $("#drillShow").onclick=()=>cjDrillCheck(true);
  $("#drillNext").onclick=()=>cjDrillNext();
  $("#drillIn").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();cjDrillCheck(false);}});
  $("#drillIn").focus();
}
function cjDrillCheck(show){
  if(!cjDrillCur)return;
  const inp=$("#drillIn"); if(!inp)return;
  const v=(inp.value||"").trim().replace(/\s+/g,"");
  const ok=v===cjDrillCur.answer;
  const fb=$("#drillFb"); if(!fb)return;
  if(show){ fb.innerHTML='<span class="drillAns">정답: '+esc(cjDrillCur.answer)+'</span><span class="drillRule">'+esc(cjDrillCur.rule)+'</span>'; return; }
  if(ok){ cjDrillOk++; fb.innerHTML='<span class="drillOk">맞았습니다.</span>'; setTimeout(()=>cjDrillNext(),500); }
  else { cjDrillNo++; fb.innerHTML='<span class="drillNo">다시</span> <span class="drillRule">규칙: '+esc(cjDrillCur.rule)+'</span>'; inp.focus(); inp.select(); }
  const sc=document.querySelector(".drillScore"); if(sc)sc.innerHTML='맞힘 <b>'+num(cjDrillOk)+'</b> · 틀림 <b>'+num(cjDrillNo)+'</b>';
}
$("#conjDrillBtn").addEventListener("click",()=>{
  cjDrillOn=!cjDrillOn;
  $("#conjDrillBtn").classList.toggle("on",cjDrillOn);
  $("#conjDrillBtn").textContent=cjDrillOn?"활용 드릴 닫기":"활용 드릴";
  const el=$("#conjDrill"); if(!el)return;
  el.classList.toggle("hidden",!cjDrillOn);
  if(cjDrillOn) cjDrillNext(); else { el.innerHTML=""; cjDrillCur=null; }
});
$("#conjLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  cjLv=c.dataset.l;setChips("#conjLv",c);renderConj();});
if($("#conjG"))$("#conjG").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  cjG=c.dataset.cg||"all";renderConj();});
$("#qConj").addEventListener("input",debounce(()=>{renderConj();cjDrillPool=null;},150));

/* ══════════════════════════════════════════════════════════
   대화 모드 — "교과서"가 아니라 "장면에 들어가는" 화면
   ──────────────────────────────────────────────────────────
   다른 여섯 모드가 "사전"이라면 여기는 "회화"다.
   조회창이 아니라 장면이 먼저이고, 설명은 말 뒤에 붙는다.
   1. 처음엔 일본어만 보인다 (본문.noKo)
   2. 번역을 누르면 그때 한국어가 붙는다
   3. 태그를 누르면 그 표현이 있는 모드로 건너뛴다
   ══════════════════════════════════════════════════════════ */
/* 이름 → 첫 글자(두 글자까지). 아바타용 */
function initial(n){return n?String(n).slice(0,1):"?";}

let tkScene="all", tkWho="all", tkLv="all", tkSrc="all", tkKo=true, tkKind="all", tkCloze=false, tkView="list", tkCourse=false, tkTrack="scene";
/* 각 대화에 요일 루틴(Day 1~7) 배정 — 서사 대화(d01~d80)와 예문 뱅크(p001~) 각각 7일 균등 분배 */
const DLG_DAY={};
if(hasTALK){
  let si=0, pi=0;
  DIALOGS.forEach(d=>{
    const prac=/^p\d+$/.test(String(d.id||""));
    DLG_DAY[d.id]=String(((prac?pi++:si++)%7)+1);
  });
}

/* ══════════ 대화의 출처(어느 사전 탭에서 왔는가) ══════════
   272편은 두 갈래다.
     · 서사 대화 d01~d81 — 실제 상황을 이어 붙인 이야기 (출처 = 서사).
       d81 부터는 줄마다 item 태그가 붙어 있어 서사 + 문형/표현… 이 함께 잡힌다.
     · 연습 뱅크 p001~   — 사전 항목의 예문을 모아 만든 대사. 줄마다 item 이
       「문형 · 〜たい」「한자 · 郁 (우울할 울)」처럼 붙어 있고 그 앞머리가 곧 출처다.
   한 편이 문형과 활용표를 함께 다루기도 하므로 "포함" 기준으로 센다(중복 허용).
   줄 단위 합계는 SRC_LINE 에 정확히 나뉜다. */
const SRC_ORDER=["서사","문형","문법","활용표","품사","구어체","표현","한자"];
const DLG_SRC=new Map(), SRC_DLG={}, SRC_LINE={};
if(hasTALK){
  DIALOGS.forEach(d=>{
    const set=new Set();
    (d.lines||[]).forEach(l=>{
      const m=l.item?String(l.item).match(/^([^ ·]+)/):null;
      const k=m?m[1]:"서사";
      if(k){set.add(k);SRC_LINE[k]=(SRC_LINE[k]||0)+1;}
    });
    (d.tags||[]).forEach(t=>{if(t&&t[0])set.add(t[0]);});
    /* id 로 서사/연습을 가른다 — 항목 태그가 붙어도 서사 대화는 서사로 남는다 */
    if(/^p\d+$/.test(String(d.id))){if(!set.size)set.add("기타");}
    else set.add("서사");
    DLG_SRC.set(d.id,set);
    set.forEach(k=>{SRC_DLG[k]=(SRC_DLG[k]||0)+1;});
  });
}

function whoList(){
  const sel=$("#talkWho");
  const used={};DIALOGS.forEach(d=>(d.chars||[]).forEach(w=>used[w]=1));
  const list=CHARS.filter(c=>used[c.id]);
  if(sel){
    if(sel.tagName==="SELECT"){
      sel.innerHTML='<option value="all">화자: 전체 ('+list.length+'명)</option>'
        +list.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+' — '+esc(c.role)+'</option>').join("");
    }else{
      let h='<button class="chip on" data-w="all">전체 화자</button>';
      list.forEach(c=>{h+='<button class="chip" data-w="'+c.id+'">'+esc(c.name)+'</button>';});
      sel.innerHTML=h;
    }
  }
  /* 출연진 배지 행 */
  const row=$("#talkWhoRow");
  if(row)row.innerHTML=list.map(c=>
     '<span class="who"><span class="wd" style="background:'+c.color+'"></span>'
    +'<b>'+esc(c.name)+'</b><span>'+esc(c.role)+'</span></span>').join("");
}
function isStudyDlg(d){return /^[vsu]\d+$/i.test(String(d&&d.id||""));}
function isYojiDlg(d){return /^y\d+$/i.test(String(d&&d.id||""));}
function isPosDlg(d){return /^p\d+$/i.test(String(d&&d.id||""));}
function isBibleDlg(d){return /^b\d+$/i.test(String(d&&d.id||""));}
function dlgKind(d){return isYojiDlg(d)?"yoji":isBibleDlg(d)?"bible":isPosDlg(d)?"pos":isStudyDlg(d)?"study":"story";}
function sceneList(){
  const sel=$("#talkScene");
  if(!sel)return;
  if(tkCourse&&typeof LESSONS!=="undefined"){
    const pool=LESSONS.filter(l=>(l.track||"scene")===tkTrack && (tkLv==="all"||l.level==="N"+tkLv));
    const seen=[];
    pool.forEach(l=>{if(l.scene&&seen.indexOf(l.scene)<0)seen.push(l.scene);});
    if(sel.tagName==="SELECT"){
      const cur=tkScene;
      sel.innerHTML='<option value="all">장면: 전체 ('+seen.length+'장면)</option>'
        +seen.map(s=>{const n=pool.filter(l=>l.scene===s).length;
          return '<option value="'+esc(s)+'">'+esc(s)+' ('+n+'편)</option>';}).join("");
      if(cur&&Array.from(sel.options).some(o=>o.value===cur)) sel.value=cur; else { tkScene="all"; sel.value="all"; }
    }
    return;
  }
  const ok=d=>!isBibleDlg(d)&&(tkKind==="all"||dlgKind(d)===tkKind)&&(tkLv==="all"||d.lv===tkLv)&&(tkWho==="all"||(d.chars||[]).indexOf(tkWho)>=0);
  const seen=[];DIALOGS.forEach(d=>{if(ok(d)&&d.scene&&seen.indexOf(d.scene)<0)seen.push(d.scene);});
  if(sel.tagName==="SELECT"){
    const cur=tkScene;
    sel.innerHTML='<option value="all">장면: 전체 ('+seen.length+'장면)</option>'
      +seen.map(s=>{const n=DIALOGS.filter(d=>ok(d)&&d.scene===s).length;
        return '<option value="'+esc(s)+'">'+esc(s)+' ('+n+')</option>';}).join("");
    if(cur&&Array.from(sel.options).some(o=>o.value===cur)) sel.value=cur; else { tkScene="all"; sel.value="all"; }
  }else{
    const cur=tkScene;
    let h='<button class="chip'+(cur==="all"?" on":"")+'" data-sc="all">전체 장면</button>';
    seen.forEach(s=>{const n=DIALOGS.filter(d=>ok(d)&&d.scene===s).length;
      h+='<button class="chip'+(cur===s?" on":"")+'" data-sc="'+esc(s)+'">'+esc(s)+' <span class="chipN">'+n+'</span></button>';});
    sel.innerHTML=h;
    if(cur!=="all"&&seen.indexOf(cur)<0) tkScene="all";
  }
}
/* 서사 대화(d01~) 와 연습 대화(p001~) 를 가르는 기준.
   연습 대화는 id 가 p 로 시작하고 scene 이 「연습 · 」으로 시작한다. */
const isPractice = d => /^p\d+$/.test(String(d.id || '')) || /^연습[ ·]/.test(String(d.scene || ''));
function talkMatch(d){
  /* 바이블 대화(b001~)는 대화 메뉴에 넣지 않는다 — 전용 메뉴(btalk)에서만 보인다 */
  if(isBibleDlg(d))return false;
  if(tkLv!=="all"&&d.lv!==tkLv)return false;
  if(tkSrc!=="all"){const s=DLG_SRC.get(d.id);if(!s||!s.has(tkSrc))return false;}
  if(tkScene!=="all"&&d.scene!==tkScene)return false;
  if(tkWho!=="all"&&(d.chars||[]).indexOf(tkWho)<0)return false;
  if(tkKind!=="all"&&dlgKind(d)!==tkKind)return false;

  return true;
}
/* 한 줄 — 화자 · 일본어 · 한국어 */
function lineHTML(d,l,i){
  const base=CHARBY[l.who]||{color:"#667085"};
  const c={name:(d.cast&&d.cast[l.who])||base.name||l.who,color:base.color||"#667085"};
  const itemBadge=l.item?'<span class="lineItemTag">'+fmt(l.item)+'</span>':'';
  return '<div class="line" id="dlg-'+esc(d.id)+'-'+i+'" data-l="'+i+'" data-who="'+esc(l.who)+'">'
    +'<span class="av" style="background:'+c.color+'">'+esc(initial(c.name))+'</span>'
    +'<span class="lb"><span class="whoName" style="color:'+c.color+'">'+esc(c.name)+'</span>'+itemBadge
    +'<span class="jp">'+fmt(l.s)+'</span>'
    +(l.ko?'<span class="ko">'+esc(l.ko)+'</span>':"")+'</span>'
    +'</div>';
}
/* 이 대화에서 배우는 것 — 태그가 아니라 '목표'로 보여 준다 */
function targetsHTML(d){
  const ts=d.targets||[];
  if(!ts.length)return "";
  const auto=ts.every(t=>t.auto);
  return '<div class="dlgTargets"><span class="uLabel">이 대화에서 배우는 것 '+ts.length+(auto?' · 자동 요약':'')+'</span>'
    +'<div class="tgChips">'
    +ts.map(t=>'<span class="tgChip"><b>'+esc(t.kind)+'</b> '+fmt(t.key)+'</span>').join("")
    +'</div></div>';
}
function pointsHTML(p){
  if(!p||!p.length)return "";
  return '<div class="dlgPoints"><span class="uLabel">핵심 포인트</span><ol>'
    +p.map(x=>'<li><b>'+fmt(x.t)+'</b>'+fmt(x.d)+'</li>').join("")+'</ol></div>';
}
function tagsHTML(t){
  if(!t||!t.length)return "";
  const CLS={"문형":"patBadge","문법":"patBadge","한자":"jumpBadge","구어체":"jumpBadge","표현":"jumpBadge","품사":"jumpBadge"};
  /* 배지 글자 — 〜だ|だ 처럼 표준형|구어형을 파이프로 적은 데이터가 있어 ／ 로 보여 준다.
     검색어(data-q)는 원문 그대로 둔다 */
  const tagText=v=>fmt(v).replace(/\|/g,"／");
  return '<div class="dlgTags"><span class="uFootLabel">등장 표현</span>'
    +t.map(x=>{
        const kind=x[0],val=x[1];
        const go=kind==="문형"?"pat":kind==="문법"?"gram":kind==="한자"?"study"
                :kind==="구어체"?"spoken":kind==="conj"?"conj":kind==="품사"?"pos"
                :kind==="표현"?"expr":"expr";
        return '<span class="dlgTag '+(CLS[kind]||"")+'" data-go="'+go+'" data-q="'+esc(val)+'">'
          +'<i>'+esc(kind)+'</i>'+tagText(val)+'</span>';
      }).join(" ")+'</div>';
}
/* 목록 한 줄 — 카드 대신 제목·목표·길이만. 누르면 읽기 화면이 열린다 */
function dlgRowHTML(d){
  const n=(d.lines||[]).length;
  const ts=((d.targets&&d.targets.length)?d.targets:(d.tags||[]).map(t=>({kind:t[0],key:t[1]}))).slice(0,3);
  return '<button type="button" class="dlgRow" data-open-dlg="'+esc(d.id)+'">'
    +'<span class="lvdot n'+esc(d.lv)+'">N'+esc(d.lv)+'</span>'
    +'<span class="rowMain"><span class="rowT">'+fmt(d.title)+'</span>'
    +'<span class="rowS">'+esc(d.scene||"")+' · '+esc(d.place||"")+'</span></span>'
    +'<span class="rowTags">'+ts.map(t=>'<span class="rowTag">'+esc(t.kind)+' '+fmt(t.key)+'</span>').join("")+'</span>'
    +'<span class="rowN">'+n+'줄</span>'
    +'<span class="rowGo">읽기 →</span></button>';
}
/* ── 코스 — 4트랙 662쇼츠 ── */
let lessonNav=[], lessonCur=null;
function lessonRowHTML(l){
  const n=(l.to-l.from);
  const ts=(l.targets||[]).slice(0,3);
  return '<button type="button" class="dlgRow" data-open-lesson="'+esc(l.id)+'">'
    +'<span class="lvdot n'+esc(String(l.level).replace('N',''))+'">'+esc(l.level)+'</span>'
    +'<span class="rowMain"><span class="rowT">'+fmt(l.goal)+'</span>'
    +'<span class="rowS">'+esc(l.scene||"")+' · '+n+'줄 · '+esc(l.id)+'</span></span>'
    +'<span class="rowTags">'+ts.map(t=>'<span class="rowTag">'+esc(t.kind)+' '+fmt(t.key)+'</span>').join("")+'</span>'
    +'<span class="rowN">'+((l.targets||[]).length)+'목표</span>'
    +'<span class="rowGo">읽기 →</span></button>';
}
function setTalkModeUI(course){
  ["#talkKind","#talkSrc","#talkView","#talkWho","#talkLegend"].forEach(function(sel){const el=$(sel);if(el)el.style.display=course?"none":"";});
  const tr=$("#talkTrack");if(tr)tr.style.display=course?"":"none";
}
function setTalkCount(){
  /* 쇼츠는 대화 목록으로 합쳤다 — 세는 것도 대화 하나만 (바이블 대화는 btalk 메뉴 몫) */
  const n=((typeof DIALOGS!=="undefined")?DIALOGS.filter(d=>!isBibleDlg(d)).length:0);
  const a=$("#cntTalk");if(a)a.textContent=num(n);
}
function renderCourse(){
  setTalkModeUI(true);
  setTalkCount();talkDeft();
  sceneList();
  const q=($("#qTalk")?$("#qTalk").value:"").trim().toLowerCase();
  const keep=LESSONS.filter(l=>{
    if((l.track||"scene")!==tkTrack)return false;
    if(tkLv!=="all"&&l.level!=="N"+tkLv)return false;
    if(tkScene!=="all"&&l.scene!==tkScene)return false;
    if(!q)return true;
    return hay(l.goal,l.scene,l.level,l.id,(l.targets||[]).map(t=>[t.kind,t.key,t.note]),(l.review||[]).map(r=>[r.key,r.note,r.example])).includes(q);
  });
  lessonNav=keep.map(l=>l.id);
  const order=[];keep.forEach(l=>{if(order.indexOf(l.scene)<0)order.push(l.scene);});
  const tcount=keep.reduce((a,l)=>a+((l.targets||[]).length),0);
  const byKind={};keep.forEach(l=>(l.targets||[]).forEach(t=>{byKind[t.kind]=(byKind[t.kind]||0)+1;}));
  const cov='<details class="covBox"><summary>이 트랙의 목표 '+num(tcount)+'개 — 종류별</summary>'
    +'<table class="covTable"><tr><th>종류</th><th>목표</th></tr>'
    +Object.keys(byKind).map(k=>'<tr><td>'+esc(k)+'</td><td class="covOk">'+num(byKind[k])+'</td></tr>').join("")
    +'</table><p class="covNote">목표는 각 쇼츠 본문에 실제로 나오는 항목만 셉니다. 1편당 3~4개, 목표 없는 줄이 71%입니다.</p></details>';
  const blk=[{t:"c",k:"course-cov",html:cov}];
  order.forEach((sc,i)=>{
    const ls=keep.filter(l=>l.scene===sc);
    blk.push({t:"h",lv:0,html:secHd(String(i+1).padStart(2,"0"),sc,ls.length+"편")});
    ls.forEach(l=>blk.push({t:"c",k:l.id,html:lessonRowHTML(l)}));
  });
  PGFN.talk=()=>renderTalk();
  PGPER.talk=24;
  pgFlush("talk",pgSig("course",tkScene,tkLv,q,tkKind),blk,"#view-talk","talk");
  const TRACK_LABEL={scene:"장면",grammar:"문법",kanji:"한자",n1:"N1"};
  setCount((TRACK_LABEL[tkTrack]||"쇼츠")+" "+num(keep.length)+"편 · 목표 "+num(tcount)+"개", "장면 "+order.length+"개");
  bindTalk();
  applyKo();
}
function openLesson(id){
  const l=LESSONS.filter(x=>x.id===id)[0]; if(!l)return;
  lessonCur=l;
  const el=$("#dlgReader"); if(!el)return;
  el.classList.add("on"); el.setAttribute("aria-hidden","false");
  document.body.classList.add("readerOn");
  paintLesson();
}
/* 본문 위 후리가나·한국어 토글 — 읽기 화면 안에서 바로 켜고 끈다 */
function viewTogglesHTML(){
  const fo=document.body.classList.contains("noFuri");
  const ko=document.body.classList.contains("noKo");
  return '<div class="rdToggles">'
    +'<button type="button" class="furi'+(fo?' off':'')+'" data-furi aria-pressed="'+String(!fo)+'">ふりがな '+(fo?'OFF':'ON')+'</button>'
    +'<button type="button" class="furi'+(ko?' off':'')+'" data-ko aria-pressed="'+String(!ko)+'">한국어 '+(ko?'OFF':'ON')+'</button>'
    +'</div>';
}
function paintLesson(){
  const l=lessonCur; if(!l)return;
  const d=DIALOGS.filter(x=>x.id===l.src)[0]||l;
  const idx=lessonNav.indexOf(l.id);
  const box=$("#dlgReaderBox"); if(!box||!d||!d.lines)return;
  const ts=(l.targets||[]);
  const rv=(l.review||[]);
  box.innerHTML='<div class="rdTop"><span class="lvdot n'+esc(String(l.level).replace('N',''))+'">'+esc(l.level)+'</span>'
    +'<span class="dlgScene">'+esc(l.id)+'</span>'
    +'<span class="rdTitle">'+fmt(l.goal)+'</span>'
    +'<button type="button" class="rdClose" id="rdClose" aria-label="닫기">×</button></div>'
    +'<div class="rdMeta">'+esc(l.scene||"")+' · '+esc(d.place||"")+' · '+(l.to-l.from)+'줄</div>'
    +viewTogglesHTML()
    +'<div class="dlgTargets"><span class="uLabel">이 쇼츠에서 배우는 것 '+ts.length+'</span><div class="tgChips">'
    +ts.map(t=>'<span class="tgChip" title="'+esc(t.note||"")+'"><b>'+esc(t.kind)+'</b> '+fmt(t.key)+'</span>').join("")
    +'</div></div>'
    +'<div class="dlgLines">'+d.lines.slice(l.from,l.to).map((x,j)=>lineHTML(d,x,l.from+j)).join("")+'</div>'
    +(rv.length?'<div class="rdReview"><span class="uLabel">이 대화에 다시 나온 것 '+rv.length+'</span>'
      +rv.map(r=>'<div class="reviewCard"><b>'+esc(r.kind)+' · '+fmt(r.key)+'</b>'
        +(r.note?'<span>'+fmt(r.note)+'</span>':'')
        +(r.example?'<span class="reviewEx">'+fmt(r.example)+'</span><span class="reviewKo">'+esc(r.ko||"")+'</span>':'')
        +'</div>').join("")+'</div>':'')
    +'<div class="rdFoot"><div class="rdNav"><button type="button" class="chip" id="rdPrev"'+(idx<=0?' disabled':'')+'>‹ 이전 쇼츠</button>'
    +'<span class="rdPos">'+(idx>=0?idx+1:"-")+' / '+lessonNav.length+'</span>'
    +'<button type="button" class="chip on" id="rdNext"'+(idx<0||idx>=lessonNav.length-1?' disabled':'')+'>다음 쇼츠 ›</button></div></div>';
  box.scrollTop=0;
  const cl=$("#rdClose"); if(cl)cl.onclick=closeDlg;
  const pv=$("#rdPrev"); if(pv)pv.onclick=()=>{if(idx>0)openLesson(lessonNav[idx-1]);};
  const nx=$("#rdNext"); if(nx)nx.onclick=()=>{if(idx>=0&&idx<lessonNav.length-1)openLesson(lessonNav[idx+1]);};
}
function renderTalk(){
  const view=$("#view-talk");
  if(!view)return;
  if(!hasTALK){view.innerHTML=emptyNote("talk");setCount("대화 — 데이터 없음");return;}
  if(tkCourse&&typeof LESSONS!=="undefined"&&LESSONS.length){renderCourse();return;}
  setTalkModeUI(false);
  setTalkCount();talkDeftDlg();
  sceneList();
  const q=($("#qTalk")?$("#qTalk").value:"").trim().toLowerCase();
  const keep=DIALOGS.filter(d=>{
    if(!talkMatch(d))return false;
    if(!q)return true;
    return hay(d.title,d.scene,d.place,(d.lines||[]).map(l=>[l.s,l.ko]),
               (d.points||[]).map(p=>[p.t,p.d]),(d.tags||[]).map(t=>[t[0],t[1]])).includes(q);
  });
  dlgNav=keep.map(d=>d.id);
  let lines=0;
  keep.forEach(d=>{(d.lines||[]).forEach(()=>lines++);});
  /* 장면별로 모아서 보여 준다 — 같은 장소의 대화가 붙어 있어야 "현장"이 된다 */
  const order=[];DIALOGS.forEach(d=>{if(keep.indexOf(d)>=0&&order.indexOf(d.scene)<0)order.push(d.scene);});
  const blk=[];
  order.forEach(sc=>{
    const ds=keep.filter(d=>d.scene===sc);
    blk.push({t:"h",lv:0,html:secHd(String(order.indexOf(sc)+1).padStart(2,"0"),sc,ds.length+"대화 · "+ds.reduce((a,d)=>a+(d.lines||[]).length,0)+"줄")});
    ds.forEach(d=>{
      if(tkView==="list"){ blk.push({t:"c",k:d.id,html:dlgRowHTML(d)}); return; }
      const n=(d.lines||[]).length;
      const dayLabel=DLG_DAY[d.id]?'Day '+DLG_DAY[d.id]:'';
      blk.push({t:"c",k:d.id,html:'<div class="uCard dlg'+(isPractice(d)?" dlgP":"")+'" id="dlg-'+esc(d.id)+'">'
        +'<div class="dlgHead">'+lvBadge(d.lv)+'<span class="dlgScene">'+esc(d.id||"")+(dayLabel?' · '+dayLabel:'')+'</span>'
        +'<span class="dlgTitle">'+fmt(d.title)+'</span>'
        +'<span class="dlgMeta">'+esc(d.place||"")+' · '+n+'줄 '
        +'</span></div>'
        +targetsHTML(d)
        +'<div class="dlgLines">'+d.lines.map((l,j)=>lineHTML(d,l,j)).join("")+'</div>'
        +pointsHTML(d.points)
        +tagsHTML(d.tags)
        +'</div>'});
    });
  });
  if(tkKind==="study"||tkKind==="yoji"||tkKind==="pos"){
    blk.unshift({t:"h",lv:0,html:'<div class="note"><b>'+(tkKind==="yoji"?"사자성어 장면":tkKind==="pos"?"품사 장면":"어휘·표현 학습 장면")+'</b> — 단어가 설명이 아니라 대사 속에서 어떻게 쓰이는지 확인하며 보세요.</div>'});
  }
  PGFN.talk=()=>renderTalk();
  PGPER.talk=tkView==="list"?24:3;
  pgFlush("talk",pgSig(tkScene,tkWho,tkLv,tkSrc,tkKind,q,tkView),blk,"#view-talk","talk");
  setCount("대화 "+num(keep.length)+"편",num(lines)+"줄");
  bindTalk();
  applyKo();
}

/* ══════════ 바이블 대화 — 대화 메뉴와 따로 두는 전용 메뉴 ══════════
   바이블 대화(b001~120)는 옛 대화 아카이브의 한 종류 칩이 아니다.
   생활 바이블에서 확인한 지명·상호·가격·영업시간으로만 짠 장면이라
   대화(talk)에서는 아예 빼고, 이 메뉴에서만 보인다. */
let btScene="all", btWho="all", btLv="all", btView="list";
function btalkList(){
  const selC=$("#btalkScene"), selW=$("#btalkWho");
  const pool=DIALOGS.filter(isBibleDlg);
  const scenes=[];pool.forEach(d=>{if(d.scene&&scenes.indexOf(d.scene)<0)scenes.push(d.scene);});
  if(selC)selC.innerHTML='<option value="all">장면: 전체 ('+scenes.length+'장면)</option>'
    +scenes.map(s=>{const n=pool.filter(d=>d.scene===s).length;
      return '<option value="'+esc(s)+'">'+esc(s)+' ('+n+'편)</option>';}).join("");
  const used={};pool.forEach(d=>(d.chars||[]).forEach(w=>used[w]=1));
  const list=CHARS.filter(c=>used[c.id]);
  if(selW)selW.innerHTML='<option value="all">화자: 전체 ('+list.length+'명)</option>'
    +list.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+' — '+esc(c.role)+'</option>').join("");
}
function renderBtalk(){
  const view=$("#view-btalk");
  if(!view)return;
  if(!hasTALK){view.innerHTML=emptyNote("btalk");setCount("바이블 대화 — 데이터 없음");return;}
  const pool=DIALOGS.filter(isBibleDlg);
  const el=$("#btalkDeft");
  if(el)el.innerHTML='바이블 대화 <b>'+num(pool.length)+'</b>편 · <b>'+num(pool.reduce((a,d)=>a+(d.lines||[]).length,0))+'</b>줄 — 생활 바이블에서 확인한 지명·상호·가격·영업시간으로만 짠 장면입니다. 대화 메뉴에는 넣지 않습니다.';
  const q=($("#qBtalk")?$("#qBtalk").value:"").trim().toLowerCase();
  const keep=pool.filter(d=>{
    if(btLv!=="all"&&d.lv!==btLv)return false;
    if(btScene!=="all"&&d.scene!==btScene)return false;
    if(btWho!=="all"&&(d.chars||[]).indexOf(btWho)<0)return false;
    if(!q)return true;
    return hay(d.title,d.scene,d.place,(d.lines||[]).map(l=>[l.s,l.ko]),
               (d.points||[]).map(p=>[p.t,p.d]),(d.tags||[]).map(t=>[t[0],t[1]])).includes(q);
  });
  dlgNav=keep.map(d=>d.id);
  let lines=0;
  keep.forEach(d=>{(d.lines||[]).forEach(()=>lines++);});
  const order=[];pool.forEach(d=>{if(keep.indexOf(d)>=0&&order.indexOf(d.scene)<0)order.push(d.scene);});
  const blk=[{t:"c",k:"__btalkNote",html:'<div class="note"><b>바이블 대화</b> — 지명·상호·가격·영업시간은 생활 바이블에서 확인한 것만 대사에 넣었습니다.</div>'}];
  order.forEach(sc=>{
    const ds=keep.filter(d=>d.scene===sc);
    blk.push({t:"h",lv:0,html:secHd(String(order.indexOf(sc)+1).padStart(2,"0"),sc,ds.length+"대화 · "+ds.reduce((a,d)=>a+(d.lines||[]).length,0)+"줄")});
    ds.forEach(d=>{
      if(btView==="list"){ blk.push({t:"c",k:d.id,html:dlgRowHTML(d)}); return; }
      const n=(d.lines||[]).length;
      const dayLabel=DLG_DAY[d.id]?'Day '+DLG_DAY[d.id]:'';
      blk.push({t:"c",k:d.id,html:'<div class="uCard dlg" id="dlg-'+esc(d.id)+'">'
        +'<div class="dlgHead">'+lvBadge(d.lv)+'<span class="dlgScene">'+esc(d.id||"")+(dayLabel?' · '+dayLabel:'')+'</span>'
        +'<span class="dlgTitle">'+fmt(d.title)+'</span>'
        +'<span class="dlgMeta">'+esc(d.place||"")+' · '+n+'줄 '
        +'</span></div>'
        +targetsHTML(d)
        +'<div class="dlgLines">'+d.lines.map((l,j)=>lineHTML(d,l,j)).join("")+'</div>'
        +pointsHTML(d.points)
        +tagsHTML(d.tags)
        +'</div>'});
    });
  });
  PGFN.btalk=()=>renderBtalk();
  PGPER.btalk=btView==="list"?24:3;
  pgFlush("btalk",pgSig(btScene,btWho,btLv,q,btView),blk,"#view-btalk","btalk");
  setCount("바이블 대화 "+num(keep.length)+"편",num(lines)+"줄");
  bindTalk();
  applyKo();
  applyCloze();
}

/* ── 읽기 화면 — 한 편만 크게, 12줄씩 끊어서 ── */
let dlgNav=[], dlgCur=null, dlgPart=0, dlgReturnFocus=null;
function openDlg(id){
  const d=DIALOGS.filter(x=>x.id===id)[0]
    ||((typeof CURRICULUM!=="undefined")?CURRICULUM.filter(x=>x.id===id)[0]:null);
  if(!d)return;
  const el=$("#dlgReader"); if(!el)return;
  if(!el.contains(document.activeElement))dlgReturnFocus=document.activeElement;
  dlgCur=d; dlgPart=0;
  el.classList.add("on"); el.setAttribute("aria-hidden","false");
  document.body.classList.add("readerOn");
  paintDlg();
  const cl=$("#rdClose"); if(cl)cl.focus({preventScroll:true});
}
function closeDlg(){
  const el=$("#dlgReader"); if(!el)return;
  el.classList.remove("on"); el.setAttribute("aria-hidden","true");
  document.body.classList.remove("readerOn");
  dlgCur=null;lessonCur=null;
  if(document.querySelector("#page-cur.on"))renderCur();
  if(dlgReturnFocus&&dlgReturnFocus.isConnected)dlgReturnFocus.focus({preventScroll:true});
  dlgReturnFocus=null;
}
function paintDlg(){
  const d=dlgCur; if(!d)return;
  const MAX=12, parts=Math.max(1,Math.ceil((d.lines||[]).length/MAX));
  if(dlgPart>=parts)dlgPart=parts-1;
  const from=dlgPart*MAX, to=Math.min(from+MAX,(d.lines||[]).length);
  const idx=dlgNav.indexOf(d.id);
  const box=$("#dlgReaderBox"); if(!box)return;
  box.innerHTML='<div class="rdTop"><span class="lvdot n'+esc(d.lv)+'">N'+esc(d.lv)+'</span>'
    +'<span class="dlgScene">'+esc(d.id||"")+'</span>'
    +'<span class="rdTitle">'+fmt(d.title)+'</span>'
    +'<button type="button" class="rdClose" id="rdClose" aria-label="닫기">×</button></div>'
    +'<div class="rdMeta">'+esc(d.scene||"")+' · '+esc(d.place||"")+' · '+(d.lines||[]).length+'줄'
    +(parts>1?' · '+parts+'부 중 '+(dlgPart+1)+'부':'')+'</div>'
    +viewTogglesHTML()
    +targetsHTML(d)
    +'<div class="dlgLines">'+(d.lines||[]).slice(from,to).map((l,j)=>lineHTML(d,l,from+j)).join("")+'</div>'
    +pointsHTML(d.points)
    +tagsHTML(d.tags)
    +'<div class="rdFoot">'
    +(parts>1?'<div class="rdParts">'+Array.from({length:parts},(_,i)=>'<button type="button" class="rdPart'+(i===dlgPart?' on':'')+'" data-part="'+i+'">'+(i+1)+'</button>').join("")+'</div>':'')
    +'<div class="rdNav"><button type="button" class="chip" id="rdPrev"'+(idx<=0?' disabled':'')+'>‹ 이전</button>'
    +'<span class="rdPos">'+(idx>=0?idx+1:"-")+' / '+dlgNav.length+'</span>'
    +'<button type="button" class="chip on" id="rdNext"'+(idx<0||idx>=dlgNav.length-1?' disabled':'')+'>다음 ›</button></div>'
    +'</div>';
  box.scrollTop=0;
  const cl=$("#rdClose"); if(cl)cl.onclick=closeDlg;
  $$("#dlgReader .rdPart").forEach(b=>b.onclick=()=>{dlgPart=+b.dataset.part;paintDlg();});
  const pv=$("#rdPrev"); if(pv)pv.onclick=()=>{if(idx>0)openDlg(dlgNav[idx-1]);};
  const nx=$("#rdNext"); if(nx)nx.onclick=()=>{if(idx>=0&&idx<dlgNav.length-1)openDlg(dlgNav[idx+1]);};
}
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&(dlgCur||lessonCur)){closeDlg();return;}
  if(!dlgCur||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||""))return;
  const idx=dlgNav.indexOf(dlgCur.id);
  if(e.key==="ArrowRight"&&idx>=0&&idx<dlgNav.length-1){e.preventDefault();openDlg(dlgNav[idx+1]);}
  else if(e.key==="ArrowLeft"&&idx>0){e.preventDefault();openDlg(dlgNav[idx-1]);}
});
document.addEventListener("click",e=>{if(e.target&&e.target.id==="dlgReader")closeDlg();});

/* ── 한국어 숨김/보임 · 빈칸 암기 모드 ── */
function applyKo(){
  document.body.classList.toggle("noKo",!tkKo);
  $$('[data-ko],#talkKo').forEach(b=>{
    b.classList.toggle("off",!tkKo);
    b.textContent=tkKo?"한국어 ON":"한국어 OFF";
    b.setAttribute("aria-pressed",String(tkKo));
  });
}
function saveView(){
  try{
    localStorage.setItem("jp_noFuri",document.body.classList.contains("noFuri")?"1":"0");
    localStorage.setItem("jp_noKo",tkKo?"0":"1");
  }catch(e){}
}
function applyCloze(){
  document.body.classList.toggle("clozeOn",tkCloze);
  ["#talkCloze","#btalkCloze"].forEach(function(sel){
    const b=$(sel);
    if(b){
      b.classList.toggle("off",!tkCloze);
      b.textContent=tkCloze?"빈칸 암기 ON":"빈칸 암기 OFF";
      b.setAttribute("aria-pressed",String(tkCloze));
    }
  });
}

function bindTalk(){
  /* 태그 → 해당 모드로 검색어를 넘겨 건너뛴다.
     대화 태그는 사전 표제어와 한 끗 차이가 난다.
     예) 「〜なりに／〜なりの」「〜じゃない？」「尊敬語」
     한 가지 후보만 던지면 걸리는 것이 걸리지 않는다.
     후보를 여러 개 만들어 순서대로 시도하고, 처음 걸리는 것을 쓴다. */
  const TILDE_A = "\u301C", TILDE_B = "\uFF5E";   /* 〜 / ～ */
  function normTilde(t){
    return String(t).replace(/\u301C/g,"\uFF5E");
  }
  /* 후보 목록을 만든다.
     「〜なりに／〜なりの」 -> [〜なりに, なりに, 〜なりの, なり]
     조사 제거는 맨 마지막에만 한다. 「〜なりに」에서 に 를 빼면
     「〜なり」이 되어 오히려 안 걸린다. */
  function tagCandidates(q){
    const raw = String(q || "").replace(/[\uFF1F\u003F\uFF01\u0021]/g, "");
    const segs = raw.split("\uFF0F").concat(raw.split("/"));
    const out = [];
    const pushCand = function (v) {
      if (!v) return;
      if ((v.length >= 2 || /[\u4E00-\u9FFF]/.test(v)) && out.indexOf(v) < 0) out.push(v);
    };
    segs.forEach(function (s) {
      s = s.trim();
      if (!s) return;
      const t = normTilde(s);
      [t, t.replace(/\uFF5E/g, "")].forEach(pushCand);
    });
    /* 마지막 수단: 조사를 뺀 형태 */
    const last = normTilde(segs[0] || "").replace(/[\u3092\u306B\u3067\u306F\u3068\u304C\u3082]/g, "");
    pushCand(last);
    /* 마지막 수단 2: 표기 기호를 벗긴 형태 */
    [stripK(raw), stripM(raw)].forEach(function (v) {
      pushCand(normTilde(v));
    });
    /* 한자 합성어 태그(예: 空席)가 통째로 안 걸릴 때는 개별 한자로도 찾는다 */
    const cleanK = stripK(raw);
    for (let i = 0; i < cleanK.length; i++) {
      if (/[\u4E00-\u9FFF]/.test(cleanK[i])) pushCand(cleanK[i]);
    }
    return out;
  }
  function runTagQuery(k, q){
    const gs = GS_TAB[k]; if (!gs) return false;
    switchView(k);
    const el = $(gs[0]); if (!el) return false;
    const cands = tagCandidates(q);
    /* 품사 탭은 '묶음 표'와 '낱말 보기' 두 화면이라 양쪽을 다 시도한다 */
    const modes = (k === "pos" && hasWORDS) ? ["group", "word"] : [null];
    for (let m = 0; m < modes.length; m++) {
      for (let i = 0; i < cands.length; i++) {
        el.value = cands[i];
        gs[1]();
        if (modes[m]) { posMode = modes[m]; renderPos(); }
        const hit = $$("#view-" + k + " .uCard, #view-" + k + " .card").length;
        if (hit) return true;
      }
    }
    return false;
  }
  $$("#view-talk .dlgTag").forEach(t=>t.onclick=()=>{
    runTagQuery(t.dataset.go,t.dataset.q);
    scrollTop();
  });
  /* 목록 행 → 읽기 화면 */
  $$("#view-talk [data-open-dlg]").forEach(b=>b.onclick=()=>openDlg(b.dataset.openDlg));
  $$("#view-talk [data-open-lesson]").forEach(b=>b.onclick=()=>openLesson(b.dataset.openLesson));
  /* 바이블 대화도 같은 카드·읽기 화면을 쓴다 — 붙이는 곳만 전용 뷰이다 */
  $$("#view-btalk .dlgTag").forEach(t=>t.onclick=()=>{
    runTagQuery(t.dataset.go,t.dataset.q);
    scrollTop();
  });
  $$("#view-btalk [data-open-dlg]").forEach(b=>b.onclick=()=>openDlg(b.dataset.openDlg));
}

/* ── 카드↔대화 양방향 점프 ── */
function gotoDlgLine(dlgId,lineIdx){
  /* 바이블 대화는 전용 메뉴(btalk)에만 있다 — 그쪽으로 보낸다 */
  const target=DIALOGS.filter(x=>x.id===dlgId)[0];
  const isB=isBibleDlg(target);
  const viewKey=isB?"btalk":"talk", mount=isB?"#view-btalk":"#view-talk";
  if(isB){
    btScene="all";btWho="all";btLv="all";btView="card";
    if($("#qBtalk"))$("#qBtalk").value="";
    if($("#btalkScene"))$("#btalkScene").value="all";
    if($("#btalkWho"))$("#btalkWho").value="all";
    chipAll("#btalkLv","l");
    const bv=$('#btalkView .chip[data-vw="card"]');if(bv)setChips("#btalkView",bv);
  }else{
    tkScene="all";tkWho="all";tkLv="all";tkSrc="all";
    tkKind="all";
    /* 대화 아카이브로 전환해야 그 편이 화면에 있다 */
    tkCourse=false;
    tkView="card";
    const md=$('#talkMode .chip[data-md="dialog"]');if(md)setChips("#talkMode",md);
    if($("#qTalk"))$("#qTalk").value="";
    if($("#talkScene")&&$("#talkScene").tagName==="SELECT")$("#talkScene").value="all";
    if($("#talkWho")&&$("#talkWho").tagName==="SELECT")$("#talkWho").value="all";
    const kc=$('#talkKind .chip[data-k="'+tkKind+'"]');if(kc)setChips("#talkKind",kc);
    chipAll("#talkLv","l");chipAll("#talkSrc","s");
  }
  switchView(viewKey);
  pgGoto(viewKey,dlgId);   /* 대상 대화가 다른 페이지에 있으면 그 페이지로 옮겨 논다 */
  const ln=$("#dlg-"+dlgId+"-"+lineIdx)||$("#dlg-"+dlgId);
  const card=$("#dlg-"+dlgId);
  $$(mount+" .uCard").forEach(x=>x.classList.remove("hl"));
  $$(mount+" .line").forEach(x=>x.classList.remove("hlLine"));
  if(card)card.classList.add("hl");
  if(ln){
    if(ln.classList.contains("line"))ln.classList.add("hlLine");
    setTimeout(()=>scrollToTarget(ln,"center"),40);
    const jp=ln.querySelector?ln.querySelector(".jp"):null;
    if(jp)jp.classList.add("on");
  }
}
document.addEventListener("click",e=>{
  const lb=e.target.closest(".dlgLinkBadge");
  if(lb){
    e.preventDefault();
    gotoDlgLine(lb.getAttribute("data-goto-dlg"),parseInt(lb.getAttribute("data-goto-line")||"0",10));
    return;
  }
  if(document.body.classList.contains("clozeOn")){
    const em=e.target.closest("em.g");
    if(em){em.classList.toggle("peek");return;}
  }
});

/* ── 배선 ── */
/* 대화 출처 칩 — 각 사전 탭에서 온 대화가 몇 편인지 함께 보여 준다 */
function srcChips(){
  const el=$("#talkSrc");if(!el)return;
  let h='<button class="chip on" data-s="all">출처 전체 <span class="chipN">'+DLG_SRC.size+'</span></button>';
  SRC_ORDER.forEach(k=>{const n=SRC_DLG[k]||0;if(!n)return;
    h+='<button class="chip" data-s="'+esc(k)+'">'+esc(k)+' <span class="chipN">'+n+'</span></button>';});
  el.innerHTML=h;
}
/* 대화 분포 — 271편이 어느 탭에서 왔고 어느 N레벨이며 줄이 어떻게 짜였는지 한눈에 */
function talkLegend(){
  const el=$("#talkLegend");if(!el)return;
  const pool=DIALOGS.filter(d=>!isBibleDlg(d));
  const lv={};pool.forEach(d=>{const k='N'+(d.lv||'?');lv[k]=(lv[k]||0)+1;});
  const lvOrder=['N5','N4','N3','N2','N1','N0'].filter(k=>lv[k]);
  const study=pool.filter(isStudyDlg).length;
  const yoji=pool.filter(isYojiDlg).length;
  const pos=pool.filter(isPosDlg).length;
  const story=pool.length-study-yoji-pos;
  const lineTot=pool.reduce((a,d)=>a+(d.lines||[]).length,0);
  const row=(k,inner)=>'<div class="tlgRow"><span class="tlgK">'+k+'</span><span class="tlgI">'+inner+'</span></div>';
  const srcs=SRC_ORDER.filter(k=>SRC_DLG[k]).map(k=>'<span class="tlgChip">'+esc(k)+' <b>'+SRC_DLG[k]+'</b></span>').join("");
  const lvs=lvOrder.map(k=>'<span class="tlgChip">'+k+' <b>'+lv[k]+'</b></span>').join("");
  const lines=SRC_ORDER.filter(k=>SRC_LINE[k]).map(k=>esc(k)+' <b>'+num(SRC_LINE[k])+'</b>').join(" · ");
  el.innerHTML=
    row('구성','이야기 대화 <b>'+story+'</b>편 · 어휘·표현 학습 <b>'+study+'</b>편 · 사자성어 <b>'+yoji+'</b>편 · 품사 <b>'+pos+'</b>편 = <b>'+pool.length+'</b>편 · <b>'+num(lineTot)+'</b>줄 (바이블 대화는 전용 메뉴)')
    +row('출처',srcs+' <span class="tlgNote">(한 편이 여러 탭을 겸하면 중복 집계)</span>')
    +row('N레벨',lvs)
    +row('줄 구성',lines);
}
/* 쇼츠 탭 머리말 — 4트랙 실제 집계 */
function talkDeft(){
  const el=$("#talkDeft");if(!el)return;
  if(typeof LESSONS==="undefined"||!LESSONS.length){el.textContent="";return;}
  const c={scene:0,grammar:0,kanji:0,n1:0};
  LESSONS.forEach(l=>{c[l.track]=(c[l.track]||0)+1;});
  el.innerHTML='장면 <b>'+num(c.scene)+'</b> · 문법 <b>'+num(c.grammar)+'</b> · 한자 <b>'+num(c.kanji)+'</b> · N1 <b>'+num(c.n1)+'</b>'
    +' — 총 <b>'+num(LESSONS.length)+'편</b>. 목표는 모두 그 쇼츠 본문에 실제로 나오는 항목만 셉니다.';
}
/* 대화 모드 머리말 — 옛 대화 아카이브 집계 */
function talkDeftDlg(){
  const el=$("#talkDeft");if(!el)return;
  if(typeof DIALOGS==="undefined"||!DIALOGS.length){el.textContent="";return;}
  const pool=DIALOGS.filter(d=>!isBibleDlg(d));
  const lines=pool.reduce((a,d)=>a+(d.lines||[]).length,0);
  el.innerHTML='대화 <b>'+num(pool.length)+'</b>편 · <b>'+num(lines)+'</b>줄 — 장면별 실전 대화. 난이도·장면·화자로 걸러 봅니다. 바이블 대화는 전용 메뉴에 있습니다.';
}
/* 대화 보기 칩 — 연습 뱅크가 비면 서사 칩 하나만 남긴다 */
function talkKindChips(){
  const el=$("#talkKind");if(!el)return;
  const pool=DIALOGS.filter(d=>!isBibleDlg(d));
  const study=pool.filter(isStudyDlg).length;
  const yoji=pool.filter(isYojiDlg).length;
  const pos=pool.filter(isPosDlg).length;
  const story=pool.length-study-yoji-pos;
  const chip=(k,label)=>'<button class="chip'+(tkKind===k?' on':'')+'" data-k="'+k+'">'+label+'</button>';
  el.innerHTML=chip("all","전체 "+num(pool.length))
    +chip("story","이야기 대화 "+num(story))
    +chip("study","어휘·표현 학습 "+num(study))
    +chip("yoji","사자성어 "+num(yoji))
    +chip("pos","품사 "+num(pos));
  el.classList.remove("single");
}
if(hasTALK){sceneList();whoList();btalkList();srcChips();talkLegend();talkDeft();talkKindChips();applyKo();applyCloze();}
if($("#talkSrc"))$("#talkSrc").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  tkSrc=c.dataset.s;setChips("#talkSrc",c);
  /* 옛 대화 아카이브의 출처 필터 */
  renderTalk();});
if($("#talkKind"))$("#talkKind").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  tkKind=c.dataset.k;setChips("#talkKind",c);
  /* 트랙을 고르면 장면 목록도 그 트랙 것만 보여 준다 */
  tkScene="all";if($("#talkScene")&&$("#talkScene").tagName==="SELECT")$("#talkScene").value="all";
  sceneList();
  tkSrc="all";chipAll("#talkSrc","s");renderTalk();});
if($("#talkTrack"))$("#talkTrack").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  tkTrack=c.dataset.tr;setChips("#talkTrack",c);
  if(!tkCourse){tkCourse=true;const md=$('#talkMode .chip[data-md="course"]');if(md)setChips("#talkMode",md);}
  tkLv="all";chipAll("#talkLv","l");
  tkScene="all";if($("#talkScene")&&$("#talkScene").tagName==="SELECT")$("#talkScene").value="all";
  sceneList();renderTalk();});
if($("#talkView"))$("#talkView").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  tkView=c.dataset.vw;setChips("#talkView",c);renderTalk();});
if($("#talkMode"))$("#talkMode").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  tkCourse=c.dataset.md==="course";setChips("#talkMode",c);
  /* 모드를 오가도 종류 필터는 그대로 둔다 — 코스는 종류와 무관하다 */
  tkScene="all";if($("#talkScene")&&$("#talkScene").tagName==="SELECT")$("#talkScene").value="all";
  sceneList();renderTalk();});
if($("#qTalk")){let _talkSearchTimer;$("#qTalk").addEventListener("input",()=>{clearTimeout(_talkSearchTimer);_talkSearchTimer=setTimeout(renderTalk,120);});}
if($("#talkScene")){
  if($("#talkScene").tagName==="SELECT"){
    $("#talkScene").addEventListener("change",e=>{tkScene=e.target.value;renderTalk();});
  }else{
    $("#talkScene").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
      tkScene=c.dataset.sc;setChips("#talkScene",c);renderTalk();});
  }
}
if($("#talkWho")){
  if($("#talkWho").tagName==="SELECT"){
    $("#talkWho").addEventListener("change",e=>{tkWho=e.target.value;renderTalk();});
  }else{
    $("#talkWho").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
      tkWho=c.dataset.w;setChips("#talkWho",c);renderTalk();});
  }
}
if($("#talkLv"))$("#talkLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  tkLv=c.dataset.l;setGlobalLv(tkLv);setChips("#talkLv",c);sceneList();renderTalk();});
if($("#talkKo"))$("#talkKo").setAttribute("aria-label","한국어 뜻 켜기/끄기");
if($("#talkCloze"))$("#talkCloze").onclick=()=>{tkCloze=!tkCloze;applyCloze();
  toast(tkCloze?"빈칸 암기 모드 ON — 밑줄 표현에 마우스를 올리거나 눌러 확인하세요":"빈칸 암기 모드 OFF");};
/* 바이블 대화 배선 */
if($("#qBtalk")){let _btTimer;$("#qBtalk").addEventListener("input",()=>{clearTimeout(_btTimer);_btTimer=setTimeout(renderBtalk,120);});}
if($("#btalkScene"))$("#btalkScene").addEventListener("change",e=>{btScene=e.target.value;renderBtalk();});
if($("#btalkWho"))$("#btalkWho").addEventListener("change",e=>{btWho=e.target.value;renderBtalk();});
if($("#btalkLv"))$("#btalkLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  btLv=c.dataset.l;setGlobalLv(btLv);setChips("#btalkLv",c);renderBtalk();});
if($("#btalkView"))$("#btalkView").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  btView=c.dataset.vw;setChips("#btalkView",c);renderBtalk();});
if($("#btalkKo"))$("#btalkKo").setAttribute("aria-label","한국어 뜻 켜기/끄기");
if($("#btalkCloze"))$("#btalkCloze").onclick=()=>{tkCloze=!tkCloze;applyCloze();
  toast(tkCloze?"빈칸 암기 모드 ON — 밑줄 표현에 마우스를 올리거나 눌러 확인하세요":"빈칸 암기 모드 OFF");};
/* ══════════ 구어체 ══════════ */
let spLv="all", spCat="all";
/* 묶음 기준은 sec 가 아니라 sn 이다.
   dialect.js 는 sec 하나("dialect")에 関東·関西·語尾·音変化·語彙 다섯 묶음을
   sn 으로 갈라 넣었다. sec 로 묶으면 48개가 「関東弁 — 語尾」 하나에 통째로 사라진다.
   기존 파일은 sec 와 sn 이 1:1 이었으므로 sn 으로 바꿔도 결과가 같다 */
const SPKEY=x=>x.sn||x.sec;
if(hasSPOKEN){(function(){
  const order=[];SPOKEN.forEach(x=>{const k=SPKEY(x);if(order.indexOf(k)<0)order.push(k);});
  SPOKEN.sort((a,b)=>order.indexOf(SPKEY(a))-order.indexOf(SPKEY(b)));
})();}
function paintSpokenCats(base){
  const el=$("#spokenCat"); if(!el||!hasSPOKEN) return;
  const by={}; base.forEach(x=>{const k=SPKEY(x); by[k]=(by[k]||0)+1;});
  const order=[]; SPOKEN.forEach(x=>{const k=SPKEY(x); if(order.indexOf(k)<0) order.push(k);});
  let h='<button class="chip'+(spCat==="all"?" on":"")+'" data-sc="all">전체 <span class="chipN">'+num(base.length)+'</span></button>';
  order.forEach(k=>{const n=by[k]||0; if(!n) return; h+='<button class="chip'+(spCat===k?" on":"")+'" data-sc="'+esc(k)+'">'+esc(k)+' <span class="chipN">'+num(n)+'</span></button>';});
  el.innerHTML=h;
}
/* 분류 칩은 JLPT 레벨만 둔다. 묶음(sn) 머리글은 카드 섹션으로 남긴다 */
function renderSpoken(){
  if(!hasSPOKEN){$("#view-spoken").innerHTML=loadFail("spoken");return;}
  const q=$("#qSpoken").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  const baseAll=SPOKEN.filter(x=>{
    if(spCat!=="all"&&SPKEY(x)!==spCat) return false;
    return !q||hay(x.t,x.rule,x.warn,x.forms,(x.ex||[]).map(e=>[e.s,e.ko])).includes(q);
  });
  paintLvCounts("#spokenLv",baseAll,x=>String(x.lv||""));
  paintSpokenCats(SPOKEN.filter(x=>{
    if(spLv!=="all"&&String(x.lv)!==spLv) return false;
    return !q||hay(x.t,x.rule,x.warn,x.forms,(x.ex||[]).map(e=>[e.s,e.ko])).includes(q);
  }));
  const keep=baseAll.filter(x=> (spLv==="all"||String(x.lv)===spLv));
  const perSec={};keep.forEach(x=>{const k=SPKEY(x);perSec[k]=(perSec[k]||0)+1;});
  /* 묶음 순서 = 화면에 뜨는 순서. 머리에 붙이는 번호도 이 순서를 따른다 */
  const gorder=[];keep.forEach(x=>{const k=SPKEY(x);if(gorder.indexOf(k)<0)gorder.push(k);});
  const blk=[];let curSec="",pairs=0;
  keep.forEach(x=>{
    pairs+=x.forms.length;
    const k=SPKEY(x);
    if(k!==curSec){
      curSec=k;
      blk.push({t:"h",lv:0,html:secHd(String(gorder.indexOf(k)+1).padStart(2,"0"),k,perSec[k]+"항목")});
    }
    const rel=relBadges(x.rel);
    blk.push({t:"c",k:x.t,html:'<div class="uCard">'
      +uTop(lvBadge(x.lv),fmt(x.t),x.sn,true)
      +'<div class="uDesc">'+fmt(x.rule)+'</div>'
      +tableHTML(x.head||["정식·원형","구어형","메모"],x.forms)
      +(x.warn?warnBox(fmt(x.warn)):"")
      +exList(x.ex,{itemKind:"구어체",itemKey:x.t})
      +(rel?'<div class="uFoot">'+rel+'</div>':"")
      +'</div>'});
  });
  PGFN.spoken=()=>renderSpoken();
  pgFlush("spoken",pgSig(spLv,spCat,q),blk,"#view-spoken","spoken");
  setCount(MODE.spoken+" "+num(keep.length)+"항목","변환 "+num(pairs)+"쌍"+(spCat!=="all"?" · "+spCat:""));
  bindJumps("#view-spoken");
}
if($("#spokenLv"))$("#spokenLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  spLv=c.dataset.l;setChips("#spokenLv",c);renderSpoken();});
if($("#spokenCat"))$("#spokenCat").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  spCat=c.dataset.sc||"all";renderSpoken();});
if($("#qSpoken"))$("#qSpoken").addEventListener("input",debounce(()=>renderSpoken(),150));

/* ══════════ 높낮이 (액센트·인토네이션) ══════════ */
let pitchLv="all";
function renderPitch(){
  if(typeof PITCH==="undefined"){$("#view-pitch").innerHTML=loadFail("pitch");return;}
  const q=$("#qPitch").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  const baseAll=PITCH.filter(x=> !q||hay(x.t,x.rule,x.warn,x.head,x.forms,(x.ex||[]).map(e=>[e.s,e.ko])).includes(q));
  paintLvCounts("#pitchLv",baseAll,x=>String(x.lv||""));
  const keep=baseAll.filter(x=> (pitchLv==="all"||String(x.lv)===pitchLv));
  const perSec={};keep.forEach(x=>{perSec[x.sn]=(perSec[x.sn]||0)+1;});
  const order=[];keep.forEach(x=>{if(order.indexOf(x.sn)<0)order.push(x.sn);});
  const blk=[];let curSec="",nForms=0;
  keep.forEach(x=>{
    nForms+=(x.forms||[]).length;
    if(x.sn!==curSec){
      curSec=x.sn;
      blk.push({t:"h",lv:0,html:secHd(String(order.indexOf(x.sn)+1).padStart(2,"0"),x.sn,perSec[x.sn]+"항목")});
    }
    blk.push({t:"c",k:x.t,html:'<div class="uCard">'
      +uTop(lvBadge(x.lv),fmt(x.t),x.sn,true)
      +'<div class="uDesc">'+fmt(x.rule)+'</div>'
      +tableHTML(x.head||["정식·원형","구어형","메모"],x.forms)
      +(x.warn?warnBox(fmt(x.warn)):"")
      +exList(x.ex)
      +'</div>'});
  });
  PGFN.pitch=()=>renderPitch();
  pgFlush("pitch",pgSig(pitchLv,q),blk,"#view-pitch","pitch");
  setCount(MODE.pitch+" "+num(keep.length)+"항목","표 "+num(nForms)+"행");
}
if($("#pitchLv"))$("#pitchLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  pitchLv=c.dataset.l;setGlobalLv(pitchLv);setChips("#pitchLv",c);renderPitch();});
if($("#qPitch"))$("#qPitch").addEventListener("input",debounce(()=>renderPitch(),150));

/* ══════════ 품사 사전 — 묶음 표 + 낱말, 두 층 ══════════ */
let posP="all",posMode="word",posCat="all";
/* 보기 모드는 상태와 칩을 항상 함께 바꾼다.
   예전에는 posMode 만 바꾸고 chipAll("#posView","m") 을 불렀는데,
   data-m="all" 칩이 없어 아무 일도 하지 않았다 → 칩은 낱말, 내용은 묶음. */
function setPosMode(m){
  posMode=m;
  /* 낱말 카드가 없는 품사(조사·명사 등)에서 낱말 보기로 바꾸면 분류를 전체로 되돌린다 */
  if(m==="word"&&posCat!=="all"&&!WORDS.some(x=>x.g===posCat))posCat="all";
  const c=$('#posView .chip[data-m="'+m+'"]');
  if(c)setChips("#posView",c);
}
/* ── 품사 상태를 주소에 싣는다 (#pos?m=word&p=2&q=…) ──
   새로고침·뒤로가기·링크 공유에서 보기/레벨/검색이 그대로 복원된다.
   hashchange 로 들어올 때는 applyPosHash, 화면이 바뀔 때는 syncPosHash. */
function posHashParams(){
  const h=(location.hash||"").replace(/^#/,"");
  const i=h.indexOf("?");
  if(i<0||h.slice(0,i)!=="pos")return null;
  return new URLSearchParams(h.slice(i+1));
}
function applyPosHash(){
  const p=posHashParams(); if(!p)return false;
  const m=p.get("m")==="group"?"group":"word";
  const raw=p.get("p")||"all";
  const lv=["5","4","3","2","1"].includes(raw)?raw:"all";
  const rawC=p.get("c")||"all";
  const cat=(PNAME[rawC]&&(m!=="word"||WORDS.some(x=>x.g===rawC)))?rawC:"all";
  const q=p.get("q")||"";
  posMode=m; posP=lv; posCat=cat;
  const qi=$("#qPos"); if(qi)qi.value=q;
  const mc=$('#posView .chip[data-m="'+m+'"]'); if(mc)setChips("#posView",mc);
  const lc=$('#posP .chip[data-l="'+lv+'"]'); if(lc)setChips("#posP",lc);
  return true;
}
function syncPosHash(){
  if(!document.querySelector("#page-pos.on"))return;
  const p=new URLSearchParams();
  if(posMode!=="word")p.set("m",posMode);
  if(posP!=="all")p.set("p",posP);
  if(posCat!=="all")p.set("c",posCat);
  const q=$("#qPos")?$("#qPos").value.trim():"";
  if(q)p.set("q",q);
  const h="#pos"+(p.toString()?"?"+p.toString():"");
  if(location.hash!==h){ try{history.replaceState(null,"",h);}catch(e){} }
}
(function(){
  if(!hasPOS)return;
  /* 분류 칩은 문형 탭처럼 JLPT 레벨(N5~N1)로 둔다. 품사별 분류는 묶음/낱말
     두 층의 코드가 달라(낱말 층에 조사·명사 없음) 칩이 0건이 되는 문제가 있었다. */
  const v=$("#posView");
  if(v&&!hasWORDS){v.classList.add("hidden");return;}
  /* 두 보기에 각각 몇 개가 들어 있는지 칩에 적는다.
     낱말 층이 있는 줄 모르고 "그 낱말 없더라" 하는 일이 없게 */
  if(v){
    const c=v.querySelectorAll(".chip");
    if(c[0])c[0].innerHTML='묶음 보기 <span class="chipN">'+num(POS.length)+'</span>';
    if(c[1])c[1].innerHTML='낱말 보기 <span class="chipN">'+num(WORDS.length)+'</span>';
  }
})();
/* 묶음 보기 — "함께 외워야 하는 것"을 표로 세운다 */
function buildPosExList(x){
  const out=[];
  if(x.ex&&x.ex.length)out.push(...x.ex);
  const head=x.head||[];
  const exIdx=head.findIndex(h=>/예|例/.test(String(h)));
  const meanIdx=head.findIndex(h=>/뜻|의미/.test(String(h)));
  if(exIdx>=0&&(x.rows||[]).length){
    (x.rows||[]).forEach(r=>{
      const s=r[exIdx];
      const ko=meanIdx>=0?r[meanIdx]:null;
      if(s&&!out.some(o=>o.s===s))out.push({s:s,ko:ko});
    });
  }
  return out;
}
/* 품사 분류 칩 — 묶음/낱말 두 보기가 같은 칩을 쓴다.
   낱말 보기에는 낱말 카드가 있는 품사만 세운다(조사·명사 등은 묶음 표에만 있다) */
function paintPosCat(){
  const el=$("#posCat"); if(!el)return;
  const isWord=posMode==="word";
  const pool=isWord?WORDS:POS;
  const q=posQuery();
  const base=pool.filter(x=>{
    if(posP!=="all"&&String(x.lv)!==posP)return false;
    return !q||(isWord?hayPosWord(x):hayPosGroup(x)).includes(q);
  });
  const counts={};
  base.forEach(x=>{const k=isWord?x.g:x.p;counts[k]=(counts[k]||0)+1;});
  let h='<button type="button" class="chip'+(posCat==="all"?" on":"")+'" data-pc="all" aria-pressed="'+(posCat==="all")+'">'
    +(isWord?"전체 낱말":"전체 묶음")+' <span class="chipN">'+num(base.length)+'</span></button>';
  const wordCats=isWord?new Set(WORDS.map(x=>x.g)):null;
  PORDER.forEach(p=>{
    if(wordCats&&!wordCats.has(p))return;
    const n=counts[p]||0;
    h+='<button type="button" class="chip'+(posCat===p?" on":"")+'" data-pc="'+esc(p)+'" aria-pressed="'+(posCat===p)+'">'
      +esc(PNAME[p]||p)+' <span class="chipN">'+num(n)+'</span></button>';
  });
  el.innerHTML=h;
  paintPosViewCounts();
}
/* 보기 전환 칩에도 각 층의 건수를 적는다 — 묶음 40 · 낱말 166처럼 바로 비교된다 */
function paintPosViewCounts(){
  const el=$("#posView"); if(!el)return;
  const q=posQuery();
  const count=mode=>{
    const w=mode==="word";
    if(w&&!hasWORDS)return 0;
    const pool=w?WORDS:POS;
    const catOk=posCat==="all"||pool.some(x=>(w?x.g:x.p)===posCat);
    return pool.filter(x=>{
      if(posP!=="all"&&String(x.lv)!==posP)return false;
      if(catOk&&posCat!=="all"&&(w?x.g:x.p)!==posCat)return false;
      return !q||(w?hayPosWord(x):hayPosGroup(x)).includes(q);
    }).length;
  };
  const put=(m,label)=>{
    const c=el.querySelector('.chip[data-m="'+m+'"]');
    if(c)c.innerHTML=label+' <span class="chipN">'+num(count(m))+'</span>';
  };
  put("group","묶음 보기");
  put("word","낱말 보기");
}
function paintPosNote(){
  const el=$("#notePos"); if(!el)return;
  el.textContent=posMode==="word"
    ? "낱말 하나에 카드 하나입니다. 조사·명사·조동사·대명사·접두·접미사는 낱말 카드가 없어 묶음 보기 표에만 있습니다."
    : "품사마다 함께 외워야 하는 표를 묶었습니다. 품사 분류 칩으로 좁히고, 낱말 보기로 그 품사의 낱말 카드를 봅니다.";
}
function renderPosGroup(hlId){
  const q=posQuery();
  paintPosLvCounts();
  paintPosCat();
  paintPosNote();
  /* 검색·레벨·품사 분류는 함께 적용한다. 빈 화면 안내가 빠진 조건을 되짚어 준다 */
  const keep=POS.filter(x=>{
    if(posP!=="all"&&String(x.lv)!==posP)return false;
    if(posCat!=="all"&&x.p!==posCat)return false;
    return !q||hayPosGroup(x).includes(q);
  });
  const perGn={};keep.forEach(x=>{perGn[x.gn]=(perGn[x.gn]||0)+1;});
  const blk=[];let curG="",rows=0;
  keep.forEach(x=>{
    rows+=x.rows.length;
    if(x.gn!==curG){curG=x.gn;blk.push({t:"h",lv:0,html:secHd("",posGn(x),perGn[x.gn]+"항목")});}
    /* 표제어가 있는 항목은 낱말을 앞세우고, 묶음 항목은 제목만 세운다 */
    const title=x.w
      ? '<span class="posW">'+fmt(x.w)+'</span>'+fmt(x.t.replace(/^.*?—\s*/,""))
      : fmt(x.t);
    blk.push({t:"c",k:x.id,html:'<div class="uCard'+(hlId===x.id?" hl":"")+'" id="ps-'+esc(x.id)+'">'
      +uTop(lvBadge(x.lv),title,x.pn)   /* 낱말은 .posW 가 세리프를 쓰고, 뒤따르는 설명은 UI 서체다 */
      +(x.mean?meanBox(x.mean):"")
      +'<div class="uDesc">'+fmt(x.desc)+'</div>'
      +tableHTML(x.head,x.rows)
      +(x.tip?tipBox(fmt(x.tip)):"")
      +exList(buildPosExList(x),{itemKind:"품사",itemKey:x.t})
      +(hasWORDS&&WORDS.some(w=>w.g===x.p)
        ?'<div class="uFoot"><button type="button" class="elseBtn" data-posw="'+esc(x.p)+'">'
          +esc(PNAME[x.p]||x.p)+' 낱말 '+num(WORDS.filter(w=>w.g===x.p).length)+'개 보기 →</button></div>'
        :"")
      +'</div>'});
  });
  PGFN.pos=()=>renderPosGroup(hlId);
  pgFlush("pos",pgSig(posP,posMode,posCat,q),blk,"#view-pos","pos");
  setCount(MODE.pos+" "+num(keep.length)+"묶음","묶음 표 · "+num(rows)+"행"+(posCat!=="all"?" · "+(PNAME[posCat]||posCat):""));
  if(hlId){pgGoto("pos",hlId);focusCard("#ps-"+hlId);}
  syncPosHash();
}
/* 같은 표제어가 두 분류에 있으면 카드 하나로 합친다(n2-pos.js). */
const POS_HINT={
  degree:"정도를 조절하는 부사. 뒤의 형용사·동사를 꾸미고, 부정 호응이면 문말이 정해진다.",
  quant:"양·빈도의 부사. 수량 명사와 함께 쓰거나 동사 앞에 놓인다.",
  time:"시간·순서의 부사. 시제와 함께 쓰면 기준 시점이 분명해진다.",
  state:"상태·양태의 부사. 「〜に」 꼴로 형용사·동사를 꾸민다.",
  mood:"화자의 진술·호응을 나타내는 부사. 문말 표현(だろう·ない·べき)과 짝을 이룬다.",
  sound:"의성어. 실제 소리를 흉내 내며 「〜と」를 붙여 인용하듯 쓴다.",
  manner:"의태어. 동작의 모습을 그리며 동사 앞에 바로 온다.",
  feel:"감정·심리의 의태어. 3인칭이면 「〜がる」나 「〜ようだ」로 감싼다.",
  add:"순접·첨가의 접속사. 앞 내용에 더한다.",
  advs:"역접의 접속사. 앞 내용과 반대되는 말을 잇는다.",
  cause:"인과의 접속사. 이유와 결과를 잇는다.",
  turn:"화제 전환·환언의 접속사.",
  rest:"환언·예시·선택의 접속사.",
  rentai:"연체사. 명사만 꾸미고 활용하지 않는다.",
  excl:"감탄사. 놀람·감동을 짧게 나타낸다.",
  call:"부름·인사의 감탄사. 상대에 따라 정중도가 갈린다.",
  resp:"응답의 감탄사. 긍정·부정·보류를 짧게.",
  fill:"망설임·군말. 대화를 끊지 않고 시간을 번다.",
  numread:"수의 읽기. 음독·훈독이 갈리는 자리를 통째로 외운다.",
  counter:"조수사. 수 뒤에 붙어 세는 단위를 만든다. 앞 숫자에 따라 소리가 변한다.",
  vfeel:"감정·심리의 동사. 사람이 주어일 때와 사물이 주어일 때 조사가 갈린다.",
  vsocial:"대인 관계의 동사. 상하 관계에 따라 경어형이 따로 있다.",
  vdo:"판단·처리·생활의 동사. 목적어 조사와 자주 붙는 꼴을 함께 외운다.",
  kidiom:"관용이 된 형용 표현. 형태 전체를 한 덩어리로 쓴다.",
  keval:"평가·인상의 형용사. 「〜がる」로 3인칭 감정을 나타낸다.",
  vlife:"몸·생활의 동사. 자동사·타동사 짝이 따로 있다.",
  jk_time:"숙자훈·아테지. 한 글자씩이 아니라 낱말 전체의 읽기를 외운다.",
  jk_person:"숙자훈·아테지. 한 글자씩이 아니라 낱말 전체의 읽기를 외운다.",
  jk_food:"숙자훈·아테지. 한 글자씩이 아니라 낱말 전체의 읽기를 외운다.",
  jk_nature:"숙자훈·아테지. 한 글자씩이 아니라 낱말 전체의 읽기를 외운다.",
  jk_life:"숙자훈·아테지. 한 글자씩이 아니라 낱말 전체의 읽기를 외운다.",
  jk_body:"숙자훈·아테지. 한 글자씩이 아니라 낱말 전체의 읽기를 외운다.",
  jk_ateji:"아테지. 뜻을 버리고 소리만 빌린 표기.",
  seikatsu:"일본식 한자어. 같은 한자라도 한국어 뜻과 다를 수 있다.",
  mono:"일본식 한자어. 같은 한자라도 한국어 뜻과 다를 수 있다.",
  jukuji:"숙자훈. 글자와 읽기가 따로 논다.",
  ateji:"아테지. 소리를 빌린 표기.",
  doon:"동형이의어. 한자는 같은데 일본어 뜻이 한국어와 다르다.",
  emotion:"감정의 형용사. 「〜なる」「〜がる」와 함께 쓰인다.",
  personality:"성격·인상의 형용사.",
  taste:"맛·감각의 형용사.",
  difficulty:"난이도의 형용사.",
  situation:"상황·장면의 형용사."
};
/* 낱말 보기 — 낱말 하나에 카드 하나. 다른 화면과 같은 예문 블록을 쓴다 */
function wordCard(x){
  const r=stripM(x.w)===x.r?"":x.r;          /* 가나 낱말은 읽기를 겹쳐 적지 않는다 */
  const cats=(x.cats&&x.cats.length>1)?x.cats:[];
  /* 개별 메모가 없으면 분류 수준의 쓰임 힌트를 쓴다. 447개가 빈 상자로 남지 않게 */
  const hint=x.n||POS_HINT[x.c]||"";
  return '<div class="uCard" data-w="'+esc(stripM(x.w))+'">'
    +uTop(lvBadge(x.lv),'<span class="posW">'+fmt(x.w)+'</span>',r)
    +meanBox(x.m)
    +exList(x.ex,{itemKind:"품사",itemKey:x.w})
    +(hint?labelBox("uTip","쓰임",fmt(hint)):"")
    +(cats.length?'<div class="uFoot">'+cats.map(c=>'<span class="patBadge">'+esc(WCAT[c]||c)+'</span>').join(" ")+'</div>':"")
    +'<div class="uFoot"><button type="button" class="elseBtn" data-posg="'+esc(x.g)+'">'+esc(PNAME[x.g]||x.g)+' 묶음 표 보기 →</button></div>'
    +'</div>';
}
/* 검색어 정규화는 두 보기가 같은 함수를 쓴다 */
function posQuery(){
  return $("#qPos").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
}
/* 레벨 칩에 지금 조건의 개수를 적는다. 칩을 눌러 0건을 만나는 일을 줄인다.
   레벨 필터 자체는 빼고 세므로, 레벨을 오가도 숫자가 흔들리지 않는다 */
function paintLvCounts(sel, items, lvOf){
  const lvOfFn=typeof lvOf==="function"?lvOf:(x=>String(x.lv||""));
  const total=items.length;
  const by={}; ["1","2","3","4","5"].forEach(l=>by[l]=0);
  items.forEach(x=>{const l=lvOfFn(x); if(by[l]!==undefined)by[l]++;});
  const put=(l,n)=>{
    const el=$(sel+' .chip[data-l="'+l+'"]');
    if(!el) return;
    const label=l==="all"?"N 전체":"N"+l;
    el.innerHTML=label+' <span class="chipN">'+num(n)+'</span>';
  };
  put("all",total);
  ["5","4","3","2","1"].forEach(l=>put(l,by[l]||0));
}
function paintPosLvCounts(){
  const q=posQuery();
  const pool=(posMode==="word"?WORDS:POS).filter(x=>posCat==="all"||(posMode==="word"?x.g:x.p)===posCat);
  const hit=pool.filter(x=>!q||(posMode==="word"?hayPosWord(x):hayPosGroup(x)).includes(q));
  paintLvCounts("#posP",hit,x=>String(x.lv||""));
}
function renderPosWord(){
  const q=posQuery();
  paintPosLvCounts();
  paintPosCat();
  paintPosNote();
  const keep=WORDS.filter(x=>{
    if(posP!=="all"&&String(x.lv)!==posP)return false;
    if(posCat!=="all"&&x.g!==posCat)return false;
    return !q||hayPosWord(x).includes(q);
  });
  /* 품사 칩 순서 → 분류 첫 등장 순서로 두 단계 묶는다 */
  const order=[],bucket={};
  keep.forEach(x=>{
    const k=x.g+"\u0001"+x.c;
    if(!bucket[k]){bucket[k]=[];order.push(k);}
    bucket[k].push(x);
  });
  order.sort((a,b)=>PORDER.indexOf(a.split("\u0001")[0])-PORDER.indexOf(b.split("\u0001")[0]));
  const blk=[];
  order.forEach(k=>{
    const [g,c]=k.split("\u0001");
    blk.push({t:"h",lv:0,html:secHd("",(PNAME[g]||g)+" · "+(WCAT[c]||c),bucket[k].length+"낱말")});
    bucket[k].forEach(x=>{blk.push({t:"c",k:stripM(x.w),html:wordCard(x)});});
  });
  PGFN.posW=()=>renderPosWord();
  pgFlush("posW",pgSig(posP,posMode,posCat,q),blk,"#view-pos","pos");
  setCount(MODE.pos+" "+num(keep.length)+"낱말",(posCat!=="all"?(PNAME[posCat]||posCat)+" · ":"")+order.length+"갈래");
  syncPosHash();
}
function renderPos(hlId){
  if(!hasPOS){$("#view-pos").innerHTML=loadFail("pos");return;}
  if(posMode==="word"&&hasWORDS)renderPosWord(); else renderPosGroup(hlId);
}
/* 문법에서 건너뛸 때는 묶음 표가 목적지다 */
function gotoPos(id){
  switchView("pos");
  $("#qPos").value="";posP="all";posCat="all";
  chipAll("#posP","l");
  setPosMode("group");
  renderPos(id);
}
if($("#posP"))$("#posP").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  posP=c.dataset.l;setGlobalLv(posP);setChips("#posP",c);renderPos();});
if($("#posCat"))$("#posCat").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  posCat=c.dataset.pc;renderPos();});
if($("#posView"))$("#posView").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  setPosMode(c.dataset.m);renderPos();scrollTop();});
if($("#qPos"))$("#qPos").addEventListener("input",debounce(()=>renderPos(),150));
if($("#posReset"))$("#posReset").addEventListener("click",()=>{
  const q=$("#qPos"); if(q)q.value="";
  posP="all"; posCat="all"; chipAll("#posP","l"); renderPos(); scrollTop();
});
/* 좁은 화면에서는 품사 필터를 접는다. 넓은 화면은 항상 펼침 */
(function(){
  const b=$("#posFltBtn"), f=$("#posFilters");
  if(!b||!f)return;
  const sync=()=>{
    const narrow=document.documentElement.classList.contains("narrow");
    if(!narrow)f.classList.add("open");
    b.hidden=!narrow;
    b.setAttribute("aria-expanded",String(f.classList.contains("open")));
    b.textContent=f.classList.contains("open")?"필터 닫기":"필터";
  };
  f.classList.toggle("open",!document.documentElement.classList.contains("narrow"));
  sync();
  b.addEventListener("click",()=>{
    const open=f.classList.toggle("open");
    b.setAttribute("aria-expanded",String(open));
    b.textContent=open?"필터 닫기":"필터";
  });
  window.addEventListener("resize",sync);
})();

/* ══════════ 표현·관용구 ══════════ */
const EXPR_CATNAME={"aizuchi":"아이즈치(相槌)","kimari":"상용구·정형구(決まり文句)","spoken":"구어 표현(口語表現)","kanyou":"관용구·숙어(慣用句)","yoji":"四字熟語","kotowaza":"ことわざ·故事成語"};
let exLv="all", exCat="all";
const EXPR_CAT_ORDER=["aizuchi","kimari","spoken","kanyou","yoji","kotowaza"];
function paintExprCats(base){
  const el=$("#exprCat"); if(!el) return;
  const by={}; base.forEach(x=>{by[x.cat]=(by[x.cat]||0)+1;});
  let h='<button class="chip'+(exCat==="all"?" on":"")+'" data-ec="all">전체 <span class="chipN">'+num(base.length)+'</span></button>';
  EXPR_CAT_ORDER.forEach(c=>{const n=by[c]||0; if(!n) return; h+='<button class="chip'+(exCat===c?" on":"")+'" data-ec="'+esc(c)+'">'+esc(EXPR_CATNAME[c]||c)+' <span class="chipN">'+num(n)+'</span></button>';});
  el.innerHTML=h;
}
/* 표현 항목에는 레벨이 없다. 대화에서 "표현 · …"로 태그된 가장 쉬운 자리의 레벨을 빌린다.
   태그가 없는 두어 개는 분류 기본값으로 보정한다 */
let EXPR_LV=null;
function exprLvOf(x){
  if(x.lv)return String(x.lv);
  if(!EXPR_LV){
    EXPR_LV={};
    (typeof DIALOGS!=="undefined"?DIALOGS:[]).forEach(d=>{
      const lv=String(d.lv||"");
      if(!/^[1-5]$/.test(lv))return;
      const put=raw=>{
        if(!raw)return;
        const key=stripM(String(raw)).replace(/\s+/g,"");
        if(!key)return;
        const p=EXPR_LV[key];
        if(p===undefined||+lv>+p)EXPR_LV[key]=lv;
      };
      (d.lines||[]).forEach(l=>{
        if(l.item&&l.item.indexOf("표현")===0){const i=l.item.indexOf("·");put(i>=0?l.item.slice(i+1):l.item);}
      });
      (d.tags||[]).forEach(t=>{if(t&&t[0]==="표현")put(t[1]);});
    });
  }
  const hit=EXPR_LV[String(x.expr).replace(/\s+/g,"")];
  if(hit)return hit;
  return {aizuchi:"5",kimari:"5",spoken:"4",kanyou:"3",yoji:"2",kotowaza:"3"}[x.cat]||"3";
}
function renderExpr(){
  if(typeof EXPR==="undefined"){$("#view-expr").innerHTML=loadFail("expr");return;}
  const q=$("#qExpr").value.trim().toLowerCase().replace(/\u301C/g,"\uFF5E").replace(/[\uFF1F\u003F]/g,"");
  const baseAll=EXPR.filter(x=>{
    if(exCat!=="all"&&x.cat!==exCat) return false;
    return !q||hay(x.expr,x.reading,x.mean,(x.ex||[]).map(e=>[e.s,e.ko])).includes(q);
  });
  paintLvCounts("#exprLv",baseAll,x=>exprLvOf(x));
  paintExprCats(EXPR.filter(x=>{
    if(exLv!=="all"&&exprLvOf(x)!==exLv) return false;
    return !q||hay(x.expr,x.reading,x.mean,(x.ex||[]).map(e=>[e.s,e.ko])).includes(q);
  }));
  const keep=baseAll.filter(x=> (exLv==="all"||exprLvOf(x)===exLv));
  const perCat={};keep.forEach(x=>{perCat[x.cat]=(perCat[x.cat]||0)+1;});
  const blk=[];let curCat="";
  keep.forEach(x=>{
    if(x.cat!==curCat){curCat=x.cat;
      blk.push({t:"h",lv:0,html:secHd("",EXPR_CATNAME[x.cat]||x.cat,perCat[x.cat]+"개")});}
    blk.push({t:"c",k:x.expr,html:'<div class="uCard" data-c="'+esc(x.cat)+'">'
      +uTop(lvBadge(exprLvOf(x)),fmt(x.expr),x.reading||"",true)
      +meanBox(x.mean)
      +exList(x.ex,{itemKind:"표현",itemKey:x.expr})
      +'</div>'});
  });
  PGFN.expr=()=>renderExpr();
  pgFlush("expr",pgSig(exLv,exCat,q),blk,"#view-expr","expr");
  setCount(MODE.expr+" "+num(keep.length)+"개",Object.keys(perCat).length+"분류"+(exCat!=="all"?" · "+(EXPR_CATNAME[exCat]||exCat):""));
}
$("#exprLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  exLv=c.dataset.l;setChips("#exprLv",c);renderExpr();});
if($("#exprCat"))$("#exprCat").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  exCat=c.dataset.ec||"all";renderExpr();});
$("#qExpr").addEventListener("input",debounce(()=>renderExpr(),150));

/* ══════════ 르포 ══════════ */
function reportTargets(x){
  return (x.targets||[]).map(t=>{
    const kind=Array.isArray(t)?t[0]:t.kind, key=Array.isArray(t)?t[1]:t.key;
    return '<span class="tgChip"><b>'+esc(kind)+'</b> '+fmt(key)+'</span>';
  }).join(" ");
}
let bibleSec="all";
(function(){
  const el=$("#bibleChips");
  if(!el||typeof BIBLE==="undefined")return;
  let h='<button class="chip on" data-b="all">전체</button>';
  BIBLE.forEach(s=>{h+='<button class="chip" data-b="'+esc(s.id)+'">'+esc(s.title)+'</button>';});
  el.innerHTML=h;
})();
function renderBible(){
  const view=$("#view-bible");if(!view)return;
  if(typeof BIBLE==="undefined"){view.innerHTML=loadFail("bible");return;}
  const q=($("#qBible")?$("#qBible").value:"").trim().toLowerCase();
  const keep=BIBLE.filter(s=>(bibleSec==="all"||s.id===bibleSec)&&(!q||s.search.includes(q)||s.title.toLowerCase().includes(q)));
  view.innerHTML=keep.length?keep.map(s=>'<div class="uCard bibleSec"><h3 class="bibleTitle">'+fmt(s.title)+'</h3><div class="bibleBody">'+s.html+'</div></div>').join(""):emptyNote("bible");
  setCount(MODE.bible+" "+num(keep.length)+"섹션","전체 "+num(BIBLE.length)+"섹션");
}
if($("#bibleChips"))$("#bibleChips").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  bibleSec=c.dataset.b;setChips("#bibleChips",c);renderBible();});
if($("#qBible"))$("#qBible").addEventListener("input",debounce(()=>renderBible(),150));

/* ══════════ 통합 검색 — 일곱 모드를 한 번에 훑는다 ══════════ */
const GS_ORDER=["cur","study","pos","gram","conj","pat","talk","spoken","pitch","expr","column"];
let GS_INDEX=null,GS_FLAT=[],gsCursor=-1;
function chipAll(sel,attr){const c=$(sel+' .chip[data-'+attr+'="all"]');if(c)setChips(sel,c);}
/* 인덱스는 처음 검색할 때 한 번만 만든다. 한자 2,454자의 예문까지 실으므로
   페이지 로드 시점에 만들면 첫 화면이 늦어진다.
   색인 문자열은 탭 검색과 똑같은 hay() 규칙을 쓴다 */
function buildGsIndex(){
  const I=[];
  if(typeof DIALOGS!=="undefined")DIALOGS.forEach(d=>{
    if(isBibleDlg(d)){
      I.push({k:"btalk",label:d.title,sub:(d.scene||"")+" · "+(d.place||""),
        hay:hay(d.title,d.scene,d.place,(d.lines||[]).map(l=>[l.s,l.ko]),
                (d.points||[]).map(p=>[p.t,p.d]),(d.tags||[]).map(t=>[t[0],t[1]])),
        go:()=>{switchView("btalk");$("#qBtalk").value="";btScene="all";btWho="all";btLv="all";
          if($("#btalkScene"))$("#btalkScene").value="all";if($("#btalkWho"))$("#btalkWho").value="all";
          chipAll("#btalkLv","l");renderBtalk();
          pgGoto("btalk",d.id);
          const card=$("#dlg-"+d.id);if(card)card.scrollIntoView({block:"start"});}});
      return;
    }
    I.push({k:"talk",label:d.title,sub:(d.scene||"")+" · "+(d.place||""),
      hay:hay(d.title,d.scene,d.place,(d.lines||[]).map(l=>[l.s,l.ko]),
              (d.points||[]).map(p=>[p.t,p.d]),(d.tags||[]).map(t=>[t[0],t[1]])),
      go:()=>{switchView("talk");$("#qTalk").value="";tkScene="all";tkWho="all";
        chipAll("#talkScene","sc");chipAll("#talkWho","w");renderTalk();
        pgGoto("talk",d.id);   /* 찾은 대화가 있는 페이지로 */
        const card=$("#dlg-"+d.id);if(card)card.scrollIntoView({block:"start"});}});
  });
  ALL.forEach((r,i)=>{const e=STUDYBYK[r[0]],rank=i+1;
    const sub=(e?e.hun+" · ":"")+(r[1]||"—")+" / "+(r[2]||"—")+(r[5]?" · "+r[5]:"");
    I.push({k:"study",label:r[0],sub,
      key:hay(r[0],e?[e.hun,e.on,e.kun,e.kor]:[r[1],r[2],r[3]],r[5]),
      hay:e?hay(r[0],e.hun,e.on,e.kun,e.kor,e.ex.map(x=>[x.s,x.ko]))
           :hay(r[0],r[1],r[2],r[3],r[5]),
      go:()=>{
        switchView("study");$("#qStudy").value="";fLv="all";chipAll("#lvChips","l");
        fJoyo="all";chipAll("#joyoChips","j");renderStudy();
        studyPager("go",rank);
        focusCard('.card[data-r="'+rank+'"]');
      }});
  });
  PATS.forEach(p=>I.push({k:"pat",label:p.pat,sub:"N"+p.lv+" · "+p.mean,
    hay:hay(p.pat,p.mean,p.clu,p.ex.map(x=>[x.s,x.ko])),go:()=>gotoPat(p.pat)}));
  if(typeof GRAMMAR!=="undefined")GRAMMAR.filter(gramVisible).forEach(g=>I.push({k:"gram",label:g.t,sub:g.cn+(g.lv!=="0"?" · N"+g.lv:""),
    hay:hay(g.t,g.desc,g.cn,g.ex.map(x=>[x.s,x.ko])),
    go:()=>{switchView("gram");gLv="all";gCh="all";gShowAdv=false;chipAll("#gramLv","l");
      $("#qGram").value=stripM(g.t);renderGrammar();}}));
  if(hasCONJ)CONJ.forEach(c=>I.push({k:"conj",label:c.t,sub:c.gn,
    hay:hay(c.t,c.desc,c.tip,c.head,c.rows,c.ex.map(x=>[x.s,x.ko])),
    go:()=>gotoConj(c.id)}));
  POS.forEach(x=>I.push({k:"pos",label:x.w||x.t,sub:(x.w?x.t.replace(/^.*?—\s*/,"")+" · ":"")+x.pn+" · "+x.gn,
    hay:hayPosGroup(x),
    go:()=>gotoPos(x.id)}));
  WORDS.forEach(x=>I.push({k:"pos",label:x.w,sub:(PNAME[x.g]||x.g)+" · "+(WCAT[x.c]||x.c)+" · "+x.m,
    hay:hayPosWord(x),
    go:()=>{switchView("pos");posP="all";posCat="all";
      chipAll("#posP","l");setPosMode("word");
      $("#qPos").value=stripM(x.w);renderPos();}}));
  if(hasSPOKEN)SPOKEN.forEach(x=>I.push({k:"spoken",label:x.t,sub:x.sn,
    hay:hay(x.t,x.rule,x.warn,x.forms,(x.ex||[]).map(e=>[e.s,e.ko])),
    go:()=>{switchView("spoken");spLv="all";chipAll("#spokenLv","l");$("#qSpoken").value=stripM(x.t);renderSpoken();}}));
  if(typeof PITCH!=="undefined")PITCH.forEach(x=>I.push({k:"pitch",label:x.t,sub:x.sn,
    hay:hay(x.t,x.rule,x.warn,x.head,x.forms,(x.ex||[]).map(e=>[e.s,e.ko])),
    go:()=>{switchView("pitch");pitchLv="all";chipAll("#pitchLv","l");$("#qPitch").value=stripM(x.t);renderPitch();}}));
  if(typeof EXPR!=="undefined")EXPR.forEach(x=>I.push({k:"expr",label:x.expr,sub:(EXPR_CATNAME[x.cat]||x.cat)+" · "+x.mean,
    hay:hay(x.expr,x.reading,x.mean,(x.ex||[]).map(e=>[e.s,e.ko])),
    go:()=>{switchView("expr");exLv="all";chipAll("#exprLv","l");$("#qExpr").value=x.expr;renderExpr();}}));
  if(typeof COLUMNS!=="undefined")COLUMNS.forEach(c=>I.push({k:"column",label:c.title,
    sub:"칼럼 "+c.n+" · N"+c.lv+(c.tags&&c.tags.length?" · "+c.tags.join(" · "):""),
    hay:hay(c.title,c.summary,c.body,(c.tags||[]).join(" ")),
    go:()=>{switchView("column");const el=$("#col-"+c.id);if(el)el.scrollIntoView({block:"start"});}}));
  if(typeof BIBLE!=="undefined")BIBLE.forEach(s=>I.push({k:"bible",label:s.title,sub:"생활 바이블",
    hay:hay(s.title,s.search),
    go:()=>{switchView("bible");bibleSec="all";chipAll("#bibleChips","b");$("#qBible").value="";renderBible();}}));
  return I;
}
/* 표제어 안에서 맞은 글자만 밑줄로 표시한다. 루비 마크업이 있으면 건드리지 않는다 */
function gsMark(label,q){
  if(/[\[{]/.test(label))return fmt(label);
  const i=label.toLowerCase().indexOf(q);
  if(i<0)return esc(label);
  return esc(label.slice(0,i))+"<mark>"+esc(label.slice(i,i+q.length))+"</mark>"+esc(label.slice(i+q.length));
}
function gsRender(){
  const panel=$("#gsPanel"),inp=$("#qAll");if(!panel||!inp)return;
  const q=inp.value.trim().toLowerCase();
  GS_FLAT=[];gsCursor=-1;
  if(!q){panel.hidden=true;panel.innerHTML="";return;}
  if(!GS_INDEX)GS_INDEX=buildGsIndex();
  const groups={};let total=0;
  for(const it of GS_INDEX){
    if(!it.hay.includes(q))continue;
    /* 「[仕方|しかた]ない」는 루비를 펴면 "仕方しかたない" 라 「仕方ない」로 쳐도 맨 앞에 안 온다.
       그래서 한자만 남긴 꼴로도 점수를 매기고 둘 중 잘 맞은 쪽을 쓴다 */
    const rank=lab=>lab===q?0:lab.startsWith(q)?1:lab.includes(q)?2:4;
    const score=Math.min(rank(stripM(it.label).toLowerCase()),rank(stripK(it.label).toLowerCase()),
                         (it.key&&it.key.includes(q))?3:4);
    (groups[it.k]=groups[it.k]||[]).push([score,it]);total++;
  }
  /* 묶음 순서도 "가장 잘 맞은 항목"이 앞에 오게 한다. ながら를 치면 예문에 ながら가
     들어간 한자 35자보다 문형 ～ながら 가 먼저 보여야 한다 */
  const MAX=6;let h="";
  const ks=GS_ORDER.filter(k=>groups[k]).map(k=>{groups[k].sort((a,b)=>a[0]-b[0]);return [groups[k][0][0],GS_ORDER.indexOf(k),k];})
    .sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
  ks.forEach(k=>{const g=groups[k];
    h+='<div class="gsGroup" style="--rail:var(--c-'+k+')"><div class="gsHd"><span class="pn">'+MODE[k]+'</span>'
      +'<span class="pn2">'+num(g.length)+'</span></div>';
    g.slice(0,MAX).forEach(([sc,it])=>{const idx=GS_FLAT.push(it)-1;
      h+='<button class="gsRow" role="option" data-i="'+idx+'"><span class="gsLabel">'+gsMark(it.label,q)+'</span>'
        +'<span class="gsSub">'+esc(stripM(it.sub))+'</span></button>';});
    if(g.length>MAX)h+='<button class="gsMore" data-k="'+k+'">외 '+num(g.length-MAX)+'개 — '+MODE[k]+' 탭에서 「'+esc(q)+'」로 검색 →</button>';
    h+='</div>';
  });
  if(!h)h='<div class="gsEmpty">「'+esc(q)+'」에 맞는 항목이 없어요. 한자·읽기·뜻·예문 어느 쪽으로든 찾습니다.</div>';
  else h+='<div class="gsFoot">'+num(total)+'건 · <kbd>↑</kbd><kbd>↓</kbd> 이동 <kbd>Enter</kbd> 열기 <kbd>Esc</kbd> 닫기</div>';
  panel.innerHTML=h;panel.hidden=false;
}
/* 탭별 검색창·렌더러 대응. "외 N개" 와 검색어 넘기기에 쓴다 */
const GS_TAB={talk:["#qTalk",()=>{tkCourse=false;tkScene="all";tkWho="all";tkLv="all";tkKind="all";tkSrc="all";
    if($("#talkScene")&&$("#talkScene").tagName==="SELECT")$("#talkScene").value="all";else chipAll("#talkScene","sc");
    chipAll("#talkLv","l");renderTalk();}],
  study:["#qStudy",()=>{fLv="all";chipAll("#lvChips","l");fJoyo="all";chipAll("#joyoChips","j");renderStudy();}],
  pat:["#qPat",()=>{pLv="all";pCat="all";chipAll("#patLv","l");renderPat();}],
  gram:["#qGram",()=>{gLv="all";gCh="all";gShowAdv=false;chipAll("#gramLv","l");renderGrammar();}],
  conj:["#qConj",()=>{cjLv="all";cjG="all";chipAll("#conjLv","l");renderConj();}],
  pos:["#qPos",()=>{posP="all";posCat="all";chipAll("#posP","l");setPosMode("group");renderPos();}],
  spoken:["#qSpoken",()=>{spLv="all";spCat="all";chipAll("#spokenLv","l");renderSpoken();}],
  pitch:["#qPitch",()=>{pitchLv="all";chipAll("#pitchLv","l");renderPitch();}],
  expr:["#qExpr",()=>{exLv="all";exCat="all";chipAll("#exprLv","l");renderExpr();}],
  column:["#qColumn",()=>renderColumn()],};
function gsToTab(k,q){const t=GS_TAB[k];if(!t)return;gsClose();if(window.__palClose)window.__palClose();$("#qAll").blur();switchView(k);$(t[0]).value=q;t[1]();}
function gsClose(){const p=$("#gsPanel");if(p){p.hidden=true;}gsCursor=-1;}
function gsPick(i){const it=GS_FLAT[i];if(!it)return;gsClose();if(window.__palClose)window.__palClose();$("#qAll").blur();it.go();}
function gsMove(d){
  const rows=$$("#gsPanel .gsRow");if(!rows.length)return;
  gsCursor=(gsCursor+d+rows.length)%rows.length;
  rows.forEach((r,i)=>r.classList.toggle("on",i===gsCursor));
  rows[gsCursor].scrollIntoView({block:"nearest"});
}
(function(){
  const inp=$("#qAll"),panel=$("#gsPanel");if(!inp||!panel)return;
  let t=null;
  inp.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(gsRender,90);});
  inp.addEventListener("focus",()=>{if(inp.value.trim())gsRender();});
  inp.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"){e.preventDefault();gsMove(1);}
    else if(e.key==="ArrowUp"){e.preventDefault();gsMove(-1);}
    else if(e.key==="Enter"){e.preventDefault();gsPick(gsCursor<0?0:gsCursor);}
    else if(e.key==="Escape"){gsClose();inp.blur();}
  });
  panel.addEventListener("click",e=>{
    const b=e.target.closest(".gsRow");if(b){gsPick(+b.dataset.i);return;}
    const m=e.target.closest(".gsMore");if(m)gsToTab(m.dataset.k,inp.value.trim());
  });
  panel.addEventListener("mousedown",e=>e.preventDefault()); // 클릭해도 입력창 포커스가 안 빠지게
  document.addEventListener("click",e=>{if(!e.target.closest(".gs"))gsClose();});
})();

/* ── 통합 검색 — 명령 팔레트로 ─────────────────────────────
   /it 규격: 상단 [검색 ⌘K] 버튼을 누르면 .pal-backdrop + .pal 이 뜨고,
   입력하면 전 모드 색인에서 찾는다. 결과는 .pal-list 안에 나열한다. */
(function(){
  var box=$("#palbox"), lid=$("#gsPanel"), input=$("#qAll"), btn=$("#searchBtn"), back=$("#palBackdrop");
  if(!box||!lid||!input||!btn||!back)return;

  function open(){
    box.classList.add("on"); back.classList.add("on");
    document.body.classList.add("palOpen");
    input.focus(); input.select();
  }
  function close(){
    box.classList.remove("on"); back.classList.remove("on");
    document.body.classList.remove("palOpen");
  }
  function isOn(){ return box.classList.contains("on"); }
  window.__palClose=close;

  btn.addEventListener("click",open);
  back.addEventListener("click",close);
  input.addEventListener("keydown",function(e){
    if(e.key==="Escape"){close();btn.focus();}
  });
  return {open:open,close:close,isOn:isOn};
})();

/* ── 사이드바 필터 — 학습 모드를 글자로 좁힌다 ── */
(function(){
  var f=$("#navFilter");
  if(!f)return;
  f.addEventListener("input",function(){
    var q=f.value.trim().toLowerCase();
    $$(".nav-item").forEach(function(n){
      var on=!q||n.textContent.toLowerCase().indexOf(q)>-1;
      n.classList.toggle("hide",!on);
    });
    $$(".nav-stage").forEach(function(st){
      var any=st.querySelectorAll(".nav-item:not(.hide)").length;
      st.classList.toggle("hide",any===0);
    });
  });
})();
/* ══════════ 커리큘럼 ══════════ */
const CUR_READ_KEY="jp_cur_read";
let curPage=0;
let curLv="all";
function curRead(){
  try{return new Set(JSON.parse(localStorage.getItem(CUR_READ_KEY)||"[]"));}catch(e){return new Set();}
}
function curMarkRead(id){
  try{const s=curRead();s.add(id);localStorage.setItem(CUR_READ_KEY,JSON.stringify([...s]));}catch(e){}
}
function curChips(d){
  return ((d.targets||[]).slice(0,4)).map(t=>'<span class="rowTag">'+esc(t.kind)+' '+fmt(t.key)+'</span>').join("");
}
function renderCur(){
  const host=$("#view-cur"); if(!host)return;
  if(typeof CURRICULUM==="undefined"||!CURRICULUM.length){
    host.innerHTML='<p class="curEmpty">커리큘럼 데이터가 없습니다. data/curriculum/ 을 확인하세요.</p>';return;
  }
  const read=curRead();
  const allUnits=(typeof CURRICULUM_META!=="undefined"&&CURRICULUM_META.units)||[];
  const units=curLv==="all"?allUnits:allUnits.filter(u=>String(u.level)===String(curLv));
  const total=CURRICULUM.length, done=CURRICULUM.filter(d=>read.has(d.id)).length;
  let refs=0; const uniq=new Set();
  CURRICULUM.forEach(d=>(d.lines||[]).forEach(l=>{
    refs+=(l.targets||[]).length;
    (l.targets||[]).forEach(t=>uniq.add(t.kind+'\u0000'+t.key));
  }));
  let h='<div class="curHero">'
    +'<div class="curKicker">COURSE TRACK <span>'+esc((CURRICULUM_META&&CURRICULUM_META.version)||"")+'</span></div>'
    +'<p class="curLead">'+esc((CURRICULUM_META&&CURRICULUM_META.lead)||"")+'</p>'
    +'<div class="curStats">'
      +'<span><b>'+num(units.length)+'</b>단원</span>'
      +'<span><b>'+num(total)+'</b>대화</span>'
      +'<span><b>'+num(refs)+'</b>목표 참조</span>'
      +'<span><b>'+num(uniq.size)+'</b>고유 항목</span>'
      +'<span><b>'+num(done)+'/'+num(total)+'</b>읽음</span>'
    +'</div></div>';
  // level filter
  const curCounts={all:allUnits.length,'5':0,'4':0,'3':0,'2':0,'1':0};
  allUnits.forEach(u=>{const k=String(u.level||''); if(curCounts[k]!==undefined) curCounts[k]++;});
  h+='<div class="chips lvchips" id="curLvChips" style="margin:8px 0 12px;">'+['all','5','4','3','2','1'].map(l=>'<button class="chip'+(String(curLv)===String(l)?' on':'')+(l!=='all'?' lv'+l:'')+'" data-l="'+l+'">'+(l==='all'?'전체':'N'+l)+' <span class="chipN">'+num(curCounts[l]||0)+'</span></button>').join('')+'</div>';
  const CUR_PER=30;
  const totalPages=Math.max(1,Math.ceil(units.length/CUR_PER));
  if(curPage<0)curPage=0;
  if(curPage>=totalPages)curPage=totalPages-1;
  const startUnit=curPage*CUR_PER;
  const pageUnits=units.slice(startUnit,startUnit+CUR_PER);
  pageUnits.forEach((u,ui)=>{const ui2=allUnits.indexOf(u);
    const ds=(u.dialogues||[]).map(id=>CURRICULUM.filter(d=>d.id===id)[0]).filter(Boolean);
    const rd=ds.filter(d=>read.has(d.id)).length;
    h+='<div class="curUnit">'
      +'<div class="curUnitHead">'
      +'<span class="curUnitNo">'+String(ui2+1).padStart(2,"0")+'</span>'
      +'<div class="curUnitMain"><h3>'+esc(u.title)+' <small>'+esc(u.sub||"")+'</small></h3><p>'+esc(u.goal||"")+'</p></div>'
      +'<div class="curUnitProg"><b>'+rd+'/'+ds.length+'</b><span>읽음</span><div class="curBar"><i style="width:'+(ds.length?Math.round(rd/ds.length*100):0)+'%"></i></div></div>'
      +'</div><div class="curPath">';
    ds.forEach((d,k)=>{
      const isRead=read.has(d.id);
      h+='<button type="button" class="dlgRow curRow'+(isRead?' read':'')+'" data-open-cur="'+esc(d.id)+'">'
        +'<span class="curStep">'+String(k+1).padStart(2,"0")+'</span>'
        +'<span class="lvdot n'+esc(d.lv)+'">N'+esc(d.lv)+'</span>'
        +'<span class="rowMain"><span class="rowT">'+fmt(d.title)+'</span>'
        +'<span class="rowS">'+esc(d.scene||"")+' · '+esc(d.place||"")+' · '+esc(d.kind||"")+'</span></span>'
        +'<span class="rowTags">'+curChips(d)+'</span>'
        +'<span class="rowN">'+(d.lines||[]).length+'줄</span>'
        +'<span class="rowGo">'+(isRead?'✓ 읽음':'읽기 →')+'</span></button>';
    });
    h+='</div></div>';
  });
  if(totalPages>1){var _pd=(curPage<=0)?" disabled":"";var _nd=(curPage>=totalPages-1)?" disabled":"";h+="<div class=\"curPager\" style=\"margin:16px 0;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;\"><button type=\"button\" class=\"pgBtn\" data-cpga=\"prev\""+_pd+">이전</button><span class=\"pgInfo\">"+(curPage+1)+" / "+totalPages+" ("+units.length+"단원)</span><button type=\"button\" class=\"pgBtn\" data-cpga=\"next\""+_nd+">다음</button><select id=\"curPageSel\" style=\"padding:6px 8px;border:1px solid var(--line);border-radius:6px;\">"+Array.from({length:totalPages},(_,i)=>"<option value=\""+i+"\""+(i===curPage?" selected":"")+">"+(i+1)+" / "+totalPages+"</option>").join("")+"</select></div>";}
  h+='<p class="curFoot">기존 <b>대화</b> 탭과 데이터가 분리되어 있습니다. 원장은 <code>build/curriculum/ledger.json</code>, 검증은 <code>node tools/cur-validate.cjs</code>.</p>';
  host.innerHTML=h;
  const cp=host.querySelector(".curPager");
  if(cp){cp.querySelectorAll(".pgBtn").forEach(b=>b.onclick=()=>{if(b.dataset.cpga==="prev")curPage=Math.max(0,curPage-1);else curPage=curPage+1;renderCur();scrollTop();}); const sel=cp.querySelector("#curPageSel"); if(sel) sel.onchange=()=>{curPage=parseInt(sel.value,10)||0;renderCur();scrollTop();};}
  const lvChips=host.querySelector("#curLvChips");
  if(lvChips){lvChips.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{curLv=c.dataset.l;GLOBAL_LV=curLv;const gs=$("#lvGlobal"); if(gs) gs.value=curLv;curPage=0;renderCur();scrollTop();});}
  $$("#view-cur [data-open-cur]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.openCur;
    const d=CURRICULUM.filter(x=>x.id===id)[0]; if(!d)return;
    const u=units.filter(x=>(x.dialogues||[]).indexOf(id)>=0)[0];
    dlgNav=u?(u.dialogues||[]).slice():[id];
    curMarkRead(id);
    openDlg(id);
  });
  const cc=$("#cntCur"); if(cc)cc.textContent=num(total);
  const mc=document.querySelector('#modebar .mc[data-for="cur"]'); if(mc)mc.textContent=num(total);
}

/* ══════════ 탭/툴바 ══════════ */
const VIEWS=GS_ORDER;
const TBID={talk:"tbTalk",study:"tbStudy",pat:"tbPat",gram:"tbGram",conj:"tbConj",pos:"tbPos",spoken:"tbSpoken",pitch:"tbPitch",expr:"tbExpr",column:"tbColumn"};
const NOTEID={talk:"noteTalk",study:"noteStudy",pat:"notePat",gram:"noteGram",conj:"noteConj",pos:"notePos",spoken:"noteSpoken",pitch:"notePitch",expr:"noteExpr"};
const RENDER={study:renderStudy,pat:renderPat,gram:renderGrammar,conj:renderConj,
              pos:renderPos,spoken:renderSpoken,pitch:renderPitch,expr:renderExpr,talk:renderTalk,cur:renderCur,column:renderColumn};
/* 스크롤 컨테이너 — 셸이 .scroll 을 엔진으로 쓰므로 창이 아니라 그쪽을 되감는다 */
const SCROLL=function(){return document.getElementById("main")||document.scrollingElement;};
function scrollTop(){const s=SCROLL();if(s&&s.scrollTo)s.scrollTo({top:0});else window.scrollTo({top:0});}
function showPage(id){
  $$(".page").forEach(p=>p.classList.toggle("on",p.id===id));
  const nav=$("#navCover");if(nav)nav.classList.toggle("on",id==="page-cover");
  if(window.paintModebar)paintModebar(id==="page-cover"?"cover":id.replace("page-",""));
}
/* 표지로 돌아가기 — 탭과 사이드바에서 같이 쓴다 */
function showCover(opts){
  activeView="cover";
  showPage("page-cover");
  $$(".tab").forEach(t=>{t.classList.remove("on");t.setAttribute("aria-pressed","false");});
  setCrumb("cover");
  if(typeof window.syncSubTabs==="function")window.syncSubTabs("");
  scrollTop();
  if(!(opts&&opts.noHash)&&location.hash!=="#cover"){
    try{history.pushState({view:"cover"},"","#cover");}catch(e){}
  }
}

/* ══════════ 모드 탭 스트립 ══════════
   사이드바가 접히는 좁은 화면에서도 모드를 하나 고를 수 있게
   상단바 아래에 같은 목록을 가로 탭으로 세운다.
   사이드바 버튼과 양방향 동기화한다. */
(function(){
  var bar=$("#modebar");
  if(!bar)return;
  var ICON={
    cover:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"M9 22V12h6v10\"/></svg>",
    talk:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/></svg>",
    cur:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z\"/><path d=\"M9 3v15M15 6v15\"/></svg>",
    btalk:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/></svg>",
    study:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/></svg>",
    pat:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01\"/></svg>",
    gram:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m16 18 6-6-6-6M8 6l-6 6 6 6\"/></svg>",
    conj:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18M3 15h18M12 3v18\"/></svg>",
    pos:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/></svg>",
    spoken:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z\"/><path d=\"M19 10v1a7 7 0 0 1-14 0v-1\"/><path d=\"M12 18v4\"/></svg>",
    pitch:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 17c3 0 3-10 6-10s3 14 6 14 3-8 6-8\"/></svg>",
    cur:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z\"/><path d=\"M9 3v15M15 6v15\"/></svg>",
    expr:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M10 11H6a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5a4 4 0 0 0-4-4\"/><path d=\"M20 11h-4a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5a4 4 0 0 0-4-4\"/></svg>",
    column:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2\"/><path d=\"M18 14h-8\"/><path d=\"M15 18h-5\"/><path d=\"M10 6h8v4h-8V6Z\"/></svg>",
    bible:"<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/></svg>",
  };
  var LABEL={talk:"대화",cur:"커리큘럼",study:"한자 사전",pat:"문형 사전",gram:"문법 사전",conj:"활용표",
             pos:"품사 사전",spoken:"구어체",pitch:"높낮이",expr:"표현·관용구",column:"칼럼"};
  var items=[{v:"cover",t:"표지",ic:ICON.cover}].concat(
    (typeof VIEWS!=="undefined"?VIEWS:[]).map(function(v){
      return {v:v,t:LABEL[v]||v,ic:ICON[v]||""};
    }));
  bar.innerHTML=items.map(function(it){
    return '<button type="button" data-v="'+it.v+'"><span class="mi">'+it.ic+'</span>'
      +'<span>'+it.t+'</span><span class="mc" data-for="'+it.v+'"></span></button>';
  }).join("");
  bar.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b)return;
    var v=b.dataset.v;
    if(v==="cover"){showCover();return;}
    switchView(v);
    var on=bar.querySelector('button[data-v="'+v+'"]');
    if(on)on.scrollIntoView({block:"nearest",inline:"nearest"});
  });
  window.paintModebar=function(v){
    $$("#modebar button").forEach(function(b){
      b.classList.toggle("on",b.dataset.v===v);
      b.setAttribute("aria-pressed",String(b.dataset.v===v));
    });
    if(bar.clientWidth>0 && bar.scrollWidth>bar.clientWidth){
      var on=bar.querySelector("button.on");
      if(on){
        var br=bar.getBoundingClientRect(), rr=on.getBoundingClientRect();
        if(rr.left<br.left) bar.scrollLeft-=(br.left-rr.left)+12;
        else if(rr.right>br.right) bar.scrollLeft+=(rr.right-br.right)+12;
      }
    }
  };
  paintModebar("cover");
})();

/* ══════════ 전역 레벨 ══════════
   한 번 고르면 모든 탭이 같은 레벨로 열린다. 탭 안의 레벨 칩을 눌러도
   setChips 가 GLOBAL_LV 를 같이 맞추므로, 다음 탭으로 이동해도 유지된다. */
let activeView="cover";
/* 사이드바가 11개 모드를 직접 세우므로 모든 항목이 자기 자신을 활성으로 표시한다 */
const PARENT_TAB={};
function currentView(){return activeView;}
const LVBIND={
  study:{set:v=>fLv=v,chip:"#lvChips",render:renderStudy},
  pos:{set:v=>posP=v,chip:"#posP",render:()=>renderPos()},
  gram:{set:v=>gLv=v,chip:"#gramLv",render:renderGrammar},
  conj:{set:v=>cjLv=v,chip:"#conjLv",render:renderConj},
  pat:{set:v=>pLv=v,chip:"#patLv",render:renderPat},
  talk:{set:v=>tkLv=v,chip:"#talkLv",render:renderTalk},
  spoken:{set:v=>spLv=v,chip:"#spokenLv",render:renderSpoken},
  pitch:{set:v=>pitchLv=v,chip:"#pitchLv",render:renderPitch},
  expr:{set:v=>exLv=v,chip:"#exprLv",render:renderExpr},
  cur:{set:v=>{curLv=v;},chip:"#curLvChips",render:renderCur},
  column:{set:v=>{colLv=v;},chip:"#columnLv",render:renderColumn},
};
function setGlobalLv(v){ GLOBAL_LV=v; const gs=$("#lvGlobal"); if(gs) gs.value=v; }
function applyGlobalLevel(v){
  GLOBAL_LV=v;
  const b=LVBIND[currentView()]; if(!b)return;
  b.set(v);
  const c=$(b.chip+' .chip[data-l="'+v+'"]');
  if(c)setChips(b.chip,c);
  b.render();
}
if($("#lvGlobal"))$("#lvGlobal").addEventListener("change",e=>applyGlobalLevel(e.target.value));

function switchView(v, opts){
  if(VIEWS.indexOf(v)<0)v="study";
  activeView=v;
  const lvb=LVBIND[v];
  if(lvb){
    lvb.set(GLOBAL_LV);
    const c=$(lvb.chip+' .chip[data-l="'+GLOBAL_LV+'"]');
    if(c)setChips(lvb.chip,c);
  }
  const parent=PARENT_TAB[v];
  $$(".tab").forEach(t=>{
    var pv=t.dataset.v, isOn=!!((pv===v)||(parent&&pv===parent));
    t.classList.toggle("on",isOn);t.setAttribute("aria-pressed",String(isOn));
  });
  showPage("page-"+v);
  VIEWS.forEach(x=>{
    const vx=$("#view-"+x); if(vx)vx.classList.toggle("hidden",x!==v);
    const tb=$("#"+TBID[x]);if(tb)tb.classList.toggle("hidden",x!==v);
    const nt=$("#"+NOTEID[x]);if(nt)nt.classList.toggle("hidden",x!==v);
  });
  $$(".pager").forEach(p=>{if(v!=="study")p.classList.add("hidden");});
  RENDER[v]();
  updateProgress();
  setCrumb(v);
  if(typeof window.syncSubTabs==="function")window.syncSubTabs(v);
  try{window.dispatchEvent(new CustomEvent("jp:view",{detail:v}));}catch(e){}
  scrollTop();
  if(!(opts&&opts.noHash)){
    const h="#"+v;
    if(location.hash.split("?")[0]!==h){
      try{ if(opts&&opts.replace) history.replaceState({view:v},"",h); else history.pushState({view:v},"",h); }catch(e){}
    }
  }
}
/* 상단바 빵부스러기 — 통합 검색으로 튀어 들어올 때도 같이 따라간다 */
function setCrumb(v){
  const el=$("#crumb");if(!el)return;
  const FULL={study:"한자 사전",pat:"문형 사전",gram:"문법 사전",conj:"활용표",column:"칼럼",
              pos:"품사 사전",spoken:"구어체",pitch:"높낮이",expr:"표현·관용구",talk:"대화",cur:"커리큘럼",cover:""};
  const label=FULL[v]||"";
  el.innerHTML="<b>빈도순 일본어</b>"+(label?" · "+label:"");
  document.title=(label?label+" · ":"")+"빈도순 일본어";
}
$$(".tab").forEach(t=>t.onclick=()=>switchView(t.dataset.v));

/* 표지 카드 — 누르면 해당 모드로 바로 들어간다 */
$$("#stageGrid .st-card").forEach(a=>a.addEventListener("click",e=>{
  e.preventDefault();switchView(a.dataset.v);
}));

$("#lvChips").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  fLv=c.dataset.l;setGlobalLv(fLv);setChips("#lvChips",c);renderStudy();});
if($("#joyoChips"))$("#joyoChips").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  fJoyo=c.dataset.j;setChips("#joyoChips",c);renderStudy();});
$("#patLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  pLv=c.dataset.l;setGlobalLv(pLv);setChips("#patLv",c);renderPat();});
if($("#patCat"))$("#patCat").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;
  pCat=c.dataset.pc||"all";renderPat();});
$("#qStudy").addEventListener("input",debounce(()=>renderStudy(),150));
$("#qPat").addEventListener("input",debounce(()=>renderPat(),150));

(function(){
  const btn=$("#fltToggle"); if(!btn) return;
  document.body.classList.add("fltCollapsed");
  btn.onclick=()=>{
    const col=document.body.classList.toggle("fltCollapsed");
    btn.textContent=col?"☰ 필터":"✕ 닫기";
    btn.setAttribute("aria-expanded",String(!col));
  };
})();

/* 맨 위로 */
(function(){var b=$("#toTop");if(!b)return;
  var s=SCROLL();
  if(s)s.addEventListener("scroll",function(){b.classList.toggle("show",s.scrollTop>420);},{passive:true});
  b.onclick=function(){if(s&&s.scrollTo)s.scrollTo({top:0,behavior:"smooth"});else scrollTop();};})();

/* ふりがな 토글 */
function toggleFurigana(){
  document.body.classList.toggle("noFuri");
  const off=document.body.classList.contains("noFuri");
  $$('[data-furi]').forEach(btn=>{
    btn.textContent="ふりがな "+(off?"OFF":"ON");
    btn.classList.toggle("off",off);
    btn.setAttribute("aria-pressed",String(!off));
  });
  saveView();
}
/* 한국어 뜻 토글 */
function toggleKo(){
  tkKo=!tkKo;
  applyKo();
  saveView();
  if(typeof toast==="function")toast(tkKo?"한국어 뜻을 켰어요":"한국어 뜻을 껐어요 — 일본어만");
}
/* 읽기 화면은 다시 그려지므로 버튼마다 붙이지 않고 문서에서 한 번만 받는다 */
document.addEventListener("click",e=>{
  const t=e.target;
  if(!t||!t.closest)return;
  if(t.closest("[data-furi]")){toggleFurigana();return;}
  if(t.closest("[data-ko]")){toggleKo();}
});
/* 저장한 선택 복원 */
(function(){
  try{
    if(localStorage.getItem("jp_noFuri")==="1")document.body.classList.add("noFuri");
    tkKo=localStorage.getItem("jp_noKo")!=="1";
    document.body.classList.toggle("noKo",!tkKo);
  }catch(e){}
  const off=document.body.classList.contains("noFuri");
  $$('[data-furi]').forEach(btn=>{
    btn.textContent="ふりがな "+(off?"OFF":"ON");
    btn.classList.toggle("off",off);
    btn.setAttribute("aria-pressed",String(!off));
  });
  applyKo();
})();

/* 문형 분류 칩은 JLPT 레벨만 둔다. 의미 분류 머리글은 카드 섹션으로 남긴다 */

/* 순위 이동 입력칸의 상한은 실제 한자 수에 맞춘다 */
$$(".pgRank").forEach(el=>el.setAttribute("max",String(ALL.length)));

/* ══════════ 레벨 코스 ══════════
   표지에서 N5~N1 하나를 고르면 각 화면의 레벨 필터를 그 레벨로 맞춰 연다. */
const COURSE_ROWS=[["5","N5"],["4","N4"],["3","N3"],["2","N2"],["1","N1"]];
function courseCounts(lv){
  const k=String(lv), ids=new Set();
  (typeof DIALOGS!=="undefined"?DIALOGS:[]).forEach(d=>{if(String(d.lv)===k)ids.add(d.id);});
  return [
    ["talk","대화",ids.size],
    ["pat","문형",(typeof PATS!=="undefined"?PATS:[]).filter(p=>String(p.lv)===k).length],
    ["gram","문법",(typeof GRAMMAR!=="undefined"?GRAMMAR:[]).filter(g=>String(g.lv)===k).length],
    ["conj","활용",hasCONJ?CONJ.filter(c=>String(c.lv)===k).length:0],
    ["pos","품사",(hasPOS?POS.filter(x=>String(x.lv)===k).length:0)+(hasWORDS?WORDS.filter(x=>String(x.lv)===k).length:0)],
    ["spoken","구어체",hasSPOKEN?SPOKEN.filter(x=>String(x.lv)===k).length:0],
    ["pitch","높낮이",(typeof PITCH!=="undefined")?PITCH.filter(x=>String(x.lv)===k).length:0],
    ["expr","표현",(typeof EXPR!=="undefined")?EXPR.filter(x=>exprLvOf(x)===k).length:0],
  ];
}
function renderCourse(){
  const el=$("#course"); if(!el)return;
  el.innerHTML='<div class="courseHd"><span class="courseT">레벨 코스</span>'
    +'<span class="courseS">N5~N1 하나를 고르면 그 레벨로 모든 화면을 엽니다</span></div>'
    +COURSE_ROWS.map(([lv,name])=>{
      const links=courseCounts(lv).map(([v,label,n])=>'<button type="button" class="chip courseChip" data-course="'+v+'" data-lv="'+lv+'"'+(n?'':' disabled')+'>'+esc(label)+' <b>'+num(n)+'</b></button>').join("");
      return '<div class="courseRow"><span class="courseLv lv'+lv+'">'+name+'</span><span class="courseLinks">'+links+'</span></div>';
    }).join("");
}

/* ══════════ 주제 허브 ══════════
   탭(유형) 축과 별개로, 개념(주제) 축에서 여러 탭을 가로지른다.
   TOPICS 는 data/topics.js 가 정의한다 (없으면 표지는 비운다). */
function openTopicLink(v,q,m){
  if(v==="pos"){
    switchView("pos");
    const qi=$("#qPos"); if(qi)qi.value=q||"";
    posP="all"; posCat="all"; chipAll("#posP","l"); setPosMode(m||"group");
    renderPos(); scrollTop(); return;
  }
  if(typeof gsToTab==="function"){ gsToTab(v,q||""); return; }
  switchView(v);
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-topic-link]"); if(!b)return;
  openTopicLink(b.dataset.v,b.dataset.q,b.dataset.m||"");
});
function renderTopics(){
  const el=$("#topicGrid"); if(!el)return;
  if(typeof TOPICS==="undefined"||!TOPICS.length){el.innerHTML="";return;}
  el.innerHTML=TOPICS.map(tp=>'<details class="topicCard">'
    +'<summary>'+esc(tp.ko)+'<span class="tpJa">'+esc(tp.ja||"")+'</span>'
    +'<span class="tpDesc">'+esc(tp.desc||"")+'</span></summary>'
    +'<div class="topicLinks">'+(tp.links||[]).map(l=>
      '<button type="button" class="chip" data-topic-link data-v="'+esc(l.v)+'" data-q="'+esc(l.q||"")+'" data-m="'+esc(l.m||"")+'">'+esc(l.label||l.v)+'</button>'
    ).join("")+'</div></details>').join("");
}
function openLevel(view,lv){
  switchView(view);
  const pick=(sel,attr)=>{const c=$(sel+' .chip[data-'+attr+'="'+lv+'"]');if(c)setChips(sel,c);};
  if(view==="talk"){tkLv=lv;pick("#talkLv","l");renderTalk();}
  else if(view==="pat"){pLv=lv;pick("#patLv","l");renderPat();}
  else if(view==="gram"){gLv=lv;pick("#gramLv","l");renderGrammar();}
  else if(view==="conj"){cjLv=lv;pick("#conjLv","l");renderConj();}
  else if(view==="pos"){posP=lv;posCat="all";pick("#posP","l");renderPos();}
  else if(view==="spoken"){spLv=lv;pick("#spokenLv","l");renderSpoken();}
  else if(view==="pitch"){pitchLv=lv;pick("#pitchLv","l");renderPitch();}
  else if(view==="expr"){exLv=lv;pick("#exprLv","l");renderExpr();}
  scrollTop();
}
if($("#course"))$("#course").addEventListener("click",e=>{
  const b=e.target.closest("[data-course]"); if(!b||b.disabled)return;
  openLevel(b.dataset.course,b.dataset.lv);
});

/* ══════════ 사이드바 개수 · 표지 속성 ══════════ */
(function(){
  const kanji=ALL.length, pats=PATS.length,
        gram=(typeof GRAMMAR!=="undefined")?GRAMMAR.length:0,
        expr=(typeof EXPR!=="undefined")?EXPR.length:0,
        conj=hasCONJ?CONJ.length:0, spoken=hasSPOKEN?SPOKEN.length:0,
        pitch=(typeof PITCH!=="undefined")?PITCH.length:0,
        pos=hasPOS?POS.length:0;
  const allDialogs=(typeof DIALOGS!=="undefined")?DIALOGS:[];
  const talkDialog=allDialogs.filter(d=>!isBibleDlg(d)).length;
  const talkLines=allDialogs.filter(d=>!isBibleDlg(d)).reduce((a,d)=>a+(d.lines||[]).length,0);
  const curDialog=(typeof CURRICULUM!=="undefined")?CURRICULUM.length:0;
  const colCount=(typeof COLUMNS!=="undefined")?COLUMNS.length:0;
  const btalkDialog=allDialogs.filter(isBibleDlg).length;
  const btalkLines=allDialogs.filter(isBibleDlg).reduce((a,d)=>a+(d.lines||[]).length,0);
  const set=(id,v)=>{const el=$("#"+id);if(el)el.textContent=num(v);};
  set("cntStudy",kanji);set("cntPat",pats);set("cntGram",gram);
  set("cntConj",conj);set("cntSpoken",spoken);set("cntPitch",pitch);set("cntExpr",expr);
  set("cntCur",curDialog);
  set("cntColumn",colCount);
  set("stnColumn",colCount);
  const posPid=document.querySelector("#page-pos .pid");
  if(posPid)posPid.textContent=num(pos)+"묶음 · "+num(WORDS.length)+"낱말";
  const gramPid=document.querySelector("#page-gram .pid");
  if(gramPid)gramPid.textContent=num(gram)+"항목";
  /* 품사 개수는 합산(1,116) 대신 묶음·낱말 둘을 함께 적는다 — 페이지 칩과 같은 셈 */
  const posLabel=num(pos)+"묶음·"+num(WORDS.length)+"낱말";
  const cpEl=$("#cntPos");if(cpEl)cpEl.textContent=posLabel;
  set("cntBible",(typeof BIBLE!=="undefined"?BIBLE.length:0));
  set("cntBtalk",btalkDialog);
  /* 상단 탭 스트립에도 같은 개수를 둔다 */
  const COPY={talk:talkDialog,cur:curDialog,btalk:btalkDialog,study:kanji,pat:pats,gram:gram,conj:conj,
              pos:posLabel,spoken:spoken,pitch:pitch,expr:expr,column:colCount,bible:(typeof BIBLE!=="undefined"?BIBLE.length:0)};
  $$("#modebar .mc").forEach(function(el){
    const v=el.dataset.for;
    if(COPY[v]!=null){el.textContent=(typeof COPY[v]==="number"?num(COPY[v]):COPY[v]);el.style.display="";}
  });
  /* LESSONS 는 DIALOGS 안 장면을 가리키는 목차라, 더하면 두 번 센다 */
  set("cntTalk",talkDialog);
  set("stnTalk",talkDialog);set("stnBtalk",btalkDialog);set("stnStudy",kanji);set("stnPat",pats);set("stnGram",gram);
  set("stnConj",conj);set("stnSpoken",spoken);set("stnPitch",pitch);set("stnExpr",expr);
  const spEl=$("#stnPos");if(spEl)spEl.textContent=posLabel;
  set("stnBible",(typeof BIBLE!=="undefined"?BIBLE.length:0));
  const conjRows=hasCONJ?CONJ.reduce((a,c)=>a+c.rows.length,0):0;
  const posRows=hasPOS?POS.reduce((a,x)=>a+x.rows.length,0):0;
  const spRows=hasSPOKEN?SPOKEN.reduce((a,x)=>a+x.forms.length,0):0;
  const pitchRows=(typeof PITCH!=="undefined")?PITCH.reduce((a,x)=>a+(x.forms||[]).length,0):0;
  const gramCh=(typeof GRAMMAR!=="undefined")?new Set(GRAMMAR.map(g=>g.ch)).size:0;
  const exprCat=(typeof EXPR!=="undefined")?new Set(EXPR.map(x=>x.cat)).size:0;
  const props=[
    ["한자 사전",num(kanji)+"자","상용 2,136 · 상용 외 464 · 식재료 47"],
    ["품사 사전",num(pos)+"묶음 · "+num(WORDS.length)+"낱말","표 "+num(posRows)+"행 · 품사 "+num(new Set(POS.map(x=>x.p)).size)+"분류"],
    ["문법",num(gram)+"항목",gramCh+"장"],
    ["활용표",num(conj)+"표","표 "+num(conjRows)+"행"],
    ["문형 사전",num(pats)+"개","JLPT N5~N1"],
    ["대화",num(talkDialog)+"편",num(talkLines)+"줄"],
    ["구어체",num(spoken)+"항목","변환 "+num(spRows)+"쌍"],
    ["높낮이",num(pitch)+"항목","표 "+num(pitchRows)+"행"],
    ["표현·관용구",num(expr)+"개",exprCat+"분류"],
    ["칼럼",num(colCount)+"편","한자어·문법 사고"],
  ];
  const el=$("#props");
  if(el)el.innerHTML=props.map(p=>'<div class="prop"><span class="prop-k">'+p[0]+'</span>'
    +'<b>'+p[1]+'</b><span class="prop-v">'+p[2]+'</span></div>').join("");
})();

/* ══════════ 접근성(ARIA) ══════════ */
(function(){
  var tl=$(".tabs"); if(tl){tl.setAttribute("role","group");tl.setAttribute("aria-label","보기 전환");}
  $$(".tab").forEach(function(t){t.setAttribute("aria-pressed",t.classList.contains("on"));});
  var glab={lvChips:"JLPT 레벨 필터",patLv:"JLPT 레벨 필터",gramLv:"JLPT 레벨 필터",
            conjLv:"JLPT 레벨 필터",posP:"JLPT 레벨 필터",posView:"품사 사전 보기 전환",
            spokenLv:"JLPT 레벨 필터",exprLv:"JLPT 레벨 필터"};
  Object.keys(glab).forEach(function(id){var el=$("#"+id);if(el){el.setAttribute("role","group");el.setAttribute("aria-label",glab[id]);}});
  $$(".chip").forEach(function(c){c.setAttribute("aria-pressed",c.classList.contains("on"));});
  [["qStudy","한자·뜻·읽기·예문 검색"],["qPat","문형·의미 검색"],["qGram","문법 검색"],
   ["qConj","활용표 검색"],["qPos","품사 사전 검색"],["qSpoken","구어체 검색"],["qExpr","표현·관용구 검색"]].forEach(function(a){
    var el=$("#"+a[0]);if(el)el.setAttribute("aria-label",a[1]);});
  $$(".pgRank").forEach(function(el){el.setAttribute("aria-label","순위로 이동 (숫자 입력)");});
  var cnt=$("#cnt"); if(cnt){cnt.setAttribute("role","status");cnt.setAttribute("aria-live","polite");}
  /* 개수 줄은 화면마다 다시 그려진다. 필터 결과를 스크린리더에도 알린다 */
  $$(".count").forEach(function(el){el.setAttribute("aria-live","polite");});
  var ft=$("#fltToggle"); if(ft){ft.setAttribute("aria-controls","tbStudy");ft.setAttribute("aria-expanded","false");}
  $$('[data-furi]').forEach(function(fb){fb.setAttribute("aria-pressed",String(!document.body.classList.contains("noFuri")));});
})();

renderStudy();

/* 헤더의 개수는 데이터에서 다시 센다. 데이터가 늘 때 HTML 이 낡지 않게 */
(function(){
  const set=(sel,v)=>{const el=document.querySelector(sel);if(el)el.textContent=v;};
  if(typeof ALL!=="undefined")set("#page-study .pid",num(ALL.length)+"자");
  if(typeof PATS!=="undefined")set("#page-pat .pid",num(PATS.length)+"개");
  if(typeof GRAMMAR!=="undefined")set("#page-gram .pid",num(GRAMMAR.length)+"항목");
  if(typeof EXPR!=="undefined")set("#page-expr .pid",new Set(EXPR.map(x=>x.cat)).size+"분류");
})();

/* ── 테마 — /it(it-2026-09-05) 와 같은 규격 ──
   밝음/어둠 둘 다 같은 셸이다. 값은 localStorage 에 기억하고,
   아무 것도 없으면 OS 설정을 따른다(prefers-color-scheme). */
(function(){
  var KEY='jpstudy:theme', root=document.documentElement;
  var saved=null;
  try{ saved=localStorage.getItem(KEY); }catch(e){}
  if(saved!=="light"&&saved!=="dark"){
    saved=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches)?"light":"dark";
  }
  root.setAttribute("data-theme",saved);
  var btn=$("#themeToggle");
  function paint(){
    var dark=root.getAttribute("data-theme")==="dark";
    if(btn){
      btn.innerHTML=dark?'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/></svg>':'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
      btn.title=dark?"밝은 테마로 전환":"어두운 테마로 전환";
      btn.setAttribute("aria-pressed",String(dark));
    }
    var tc=document.querySelector('meta[name="theme-color"]');
    if(tc)tc.setAttribute("content",dark?"#0d1117":"#ffffff");
  }
  if(btn)btn.addEventListener("click",function(){
    var next=root.getAttribute("data-theme")==="dark"?"light":"dark";
    root.setAttribute("data-theme",next);
    try{localStorage.setItem(KEY,next);}catch(e){}
    paint();
  });
  paint();
})();

/* 진행률 바 — 학습 카드에서 "전체 한자 중 몇 번째까지 왔는지"를 보여 준다.
   스크롤이 아니라 페이징 기준이라 렌더링·이동 시점에만 갱신하면 된다 */
function updateProgress(){
  const wrap=$("#progressWrap"),bar=$("#progressBar");
  if(!wrap||!bar)return;
  const view=$("#view-study");
  const isStudy=view&&!view.classList.contains("hidden");
  if(!isStudy||!studyItems.length){wrap.style.display="none";return;}
  wrap.style.display="block";
  const end=Math.min(studyPage+PAGE,studyItems.length);
  const lastRank=studyItems[end-1].rank;
  const pct=Math.min(100,(lastRank/ALL.length)*100);
  bar.style.width=pct.toFixed(1)+"%";
  const rail=$("#topProg");
  if(rail)rail.style.width=pct.toFixed(1)+"%";
  bar.title=num(lastRank)+" / "+num(ALL.length)+"자 ("+pct.toFixed(0)+"%)";
}

/* 토스트 알림 */
let toastTimer=null;
function toast(msg){
  const el=$("#toast");
  if(!el)return;
  el.textContent=msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove("show"),2000);
}

/* 학습 통계 대시보드 */
(function(){
  const view=$("#main")||$("#scroll");
  if(!view)return;
  const stats=document.createElement("div");
  stats.className="stats-bar";
  const SI=function(k){const P={
    study:'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    pat:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    gram:'<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    mark:'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>'};
    return '<span class="stat-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'
      +(P[k]||'')+'</svg></span>';};
  stats.innerHTML='<span class="stat-item">'+SI('study')+' 한자 <b id="statKanji">\u2014</b></span>'
    +'<span class="stat-item">'+SI('pat')+' 문형 <b id="statPat">\u2014</b></span>'
    +'<span class="stat-item">'+SI('gram')+' 문법 <b id="statGram">\u2014</b></span>'
    +'<span class="stat-item">'+SI('mark')+' 북마크 <b id="bmCount">0</b></span>';
  view.insertBefore(stats,view.firstChild);
  $("#statKanji").textContent=num(ALL.length);
  $("#statPat").textContent=num(typeof PATS!=="undefined"?PATS.length:0);
  $("#statGram").textContent=num(typeof GRAMMAR!=="undefined"?GRAMMAR.length:0);
  renderBookmarks();
})();

/* 표지의 레벨 코스는 모든 사전이 로드된 뒤 마지막에 그린다 */
renderCourse();
renderTopics();
const _lo=document.getElementById("loadingOverlay");if(_lo)_lo.remove();


/* ══════════ 칼럼 ══════════ */
function columnMd(src){
  const lines=String(src||"").split(/\r?\n/);
  let out="",ul=false,ol=false;
  const close=()=>{if(ul){out+="</ul>";ul=false;}if(ol){out+="</ol>";ol=false;}};
  const inline=s=>fmt(esc(s));
  for(const raw of lines){
    const t=raw.trim();
    if(!t){close();continue;}
    if(t.startsWith("### ")){close();out+='<h4 class="colH">'+inline(t.slice(4))+'</h4>';continue;}
    if(t.startsWith("## ")){close();out+='<h4 class="colH">'+inline(t.slice(3))+'</h4>';continue;}
    if(t.startsWith("- ")||t.startsWith("* ")){
      if(ol){out+="</ol>";ol=false;}
      if(!ul){out+='<ul class="colList">';ul=true;}
      out+="<li>"+inline(t.slice(2))+"</li>";continue;
    }
    if(/^\d+\.\s/.test(t)){
      if(ul){out+="</ul>";ul=false;}
      if(!ol){out+='<ol class="colList">';ol=true;}
      out+="<li>"+inline(t.replace(/^\d+\.\s+/,""))+"</li>";continue;
    }
    close();out+='<p class="colP">'+inline(t)+'</p>';
  }
  close();return out;
}
let colLv="all";
function renderColumn(){
  const host=$("#view-column"); if(!host)return;
  if(typeof COLUMNS==="undefined"||!COLUMNS.length){
    host.innerHTML='<p class="curEmpty">칼럼 데이터가 없습니다.</p>';return;
  }
  const q=($("#qColumn")?$("#qColumn").value:"").trim().toLowerCase();
  const baseAll=COLUMNS.filter(c=>!q||hay(c.title,c.summary,c.body,(c.tags||[]).join(" ")).includes(q));
  paintLvCounts("#columnLv",baseAll,c=>String(c.lv||""));
  const keep=baseAll.filter(c=> (colLv==="all"||String(c.lv)===colLv));
  const cards=keep.length?keep.map(c=>'<div class="uCard colCard" id="col-'+esc(c.id)+'">'
    +'<div class="dlgHead"><span class="lvdot n'+esc(c.lv)+'">N'+esc(c.lv)+'</span>'
    +'<span class="dlgScene">칼럼 '+esc(c.n)+'</span><span class="dlgTitle">'+esc(c.title)+'</span></div>'
    +'<div class="uDesc colSummary">'+esc(c.summary)+'</div>'
    +(c.body?'<div class="colBody">'+columnMd(c.body)+'</div>':'')
    +((c.tags&&c.tags.length)?'<div class="colTags">'+c.tags.map(t=>'<span class="colTag">'+esc(t)+'</span>').join("")+'</div>':'')
    +'</div>').join('')
    :'<div class="note emptyNote">조건에 맞는 칼럼이 없어요. 검색어나 레벨을 바꿔 보세요.</div>';
  host.innerHTML='<div class="curHero"><div class="curKicker">COLUMN <span>사고 프레임</span></div>'
    +'<p class="curLead">한자어·문법이 만드는 일본식 사고 프레임 — '+num(keep.length)+'편'+(colLv!=="all"?' (N'+colLv+')':'')+'</p></div>'+cards;
  setCount("칼럼 "+num(keep.length)+"편");
  const pid=$("#page-column .pid"); if(pid)pid.textContent=num(COLUMNS.length)+"편";
  const cc=$("#cntColumn"); if(cc)cc.textContent=num(COLUMNS.length);
  const mc=document.querySelector('#modebar .mc[data-for="column"]'); if(mc)mc.textContent=num(COLUMNS.length);
}
if($("#qColumn"))$("#qColumn").addEventListener("input",debounce(()=>renderColumn(),150));
if($("#columnLv"))$("#columnLv").addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return; colLv=c.dataset.l; setChips("#columnLv",c); GLOBAL_LV=colLv; const gs=$("#lvGlobal"); if(gs) gs.value=colLv; renderColumn();});
