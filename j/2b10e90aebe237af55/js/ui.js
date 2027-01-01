/* ══════════════════════════════════════════════════════════
   셸 동작 — 읽기 설정 · 모바일 목차 · 빵부스러기 · 단축키
   it 셸 학습자료의 index.html 말미 스크립트와 같은 규격이다.
   app.js(데이터 렌더링)와는 겹치지 않게 UI 껍데기만 다룬다.
   ══════════════════════════════════════════════════════════ */
(function(){
  var KEY='jpstudy';
  var root=document.documentElement;

  /* ── 읽기 설정: 글자 크기 · 줄 간격 · 고대비 ── */
  var RD={fs:'1',lh:'0',hc:'0'};
  try{ var sv=JSON.parse(localStorage.getItem(KEY+':read')||'{}'); for(var k in sv) if(k in RD) RD[k]=String(sv[k]); }catch(e){}
  function applyRD(){
    root.setAttribute('data-fs',RD.fs);
    root.setAttribute('data-lh',RD.lh);
    root.setAttribute('data-hc',RD.hc);
    [].slice.call(document.querySelectorAll('.seg')).forEach(function(seg){
      var key=seg.getAttribute('data-seg');
      [].slice.call(seg.children).forEach(function(b){
        b.setAttribute('aria-pressed', b.getAttribute('data-v')===RD[key] ? 'true':'false');
      });
    });
    try{localStorage.setItem(KEY+':read',JSON.stringify(RD));}catch(e){}
  }
  [].slice.call(document.querySelectorAll('.seg')).forEach(function(seg){
    seg.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      RD[seg.getAttribute('data-seg')]=b.getAttribute('data-v'); applyRD();
    });
  });
  applyRD();

  /* 읽기 설정(글자 크기 등)은 상단바에서 각 모드의 툴바로 옮겼다.
     이 파일에서는 세그먼트 동작과 적용만 남기고, 팝오버 관리는 하지 않는다. */
  function rdOpen(){}
  function set_pop_hidden(){}

  /* /it 셸은 확대 상수를 쓰지 않는다. 16px 기준 글자 크기만 남긴다. */
  root.style.setProperty('--zoom',1);
  if(window.__brk) window.__brk();
  addEventListener('resize',function(){ if(window.__brk) window.__brk(); });

  /* ── ふりがな 상태도 기억한다. 켜고 끄는 빈도가 높은 설정이다 ── */
  try{
    if(localStorage.getItem(KEY+':nofuri')==='1'){
      var fb=document.querySelector('[data-furi]');
      if(fb) fb.click();   // app.js 의 토글을 그대로 태워 버튼 표시까지 맞춘다
    }
  }catch(e){}
  [].slice.call(document.querySelectorAll('[data-furi]')).forEach(function(b){
    b.addEventListener('click',function(){
      try{localStorage.setItem(KEY+':nofuri',document.body.classList.contains('noFuri')?'1':'0');}catch(e){}
    });
  });

  /* ── 빵부스러기: 지금 보고 있는 학습 모드를 위에 적는다 ── */
  var crumb=document.getElementById('crumb');
  var LABEL={study:'한자 사전',pat:'문형 사전',gram:'문법 사전',conj:'활용표',
             pos:'품사 사전',spoken:'구어체',pitch:'높낮이',expr:'표현·관용구',talk:'대화',cur:'커리큘럼',column:'칼럼'};
  var ORDER=['cur','study','pos','gram','conj','pat','talk','spoken','pitch','expr','column'];
  /* 숫자 단축키는 핵심 학습 화면 9개에만 — 커리큘럼·칼럼은 숫자 없이 사이드바로 */
  var KEYORDER=['study','pos','gram','conj','pat','talk','spoken','pitch','expr'];
  function paintCrumb(){
    var p=document.querySelector('.page.on');
    var v=p?p.id.replace(/^page-/,''):'cover';
    if(typeof window.setCrumb==='function'){ window.setCrumb(v); return; }
    var t=v==='cover'?'':(LABEL[v]||'');
    if(crumb) crumb.innerHTML='<b>빈도순 일본어</b>'+(t?' · '+t:'');
    document.title=(t?t+' · ':'')+'빈도순 일본어';
  }
  [].slice.call(document.querySelectorAll('.tab')).forEach(function(t){
    t.addEventListener('click',function(){ paintCrumb(); closeNav(); });
  });

  /* ── 표지로 돌아가기 ── */
  var navCover=document.getElementById('navCover');
  if(navCover) navCover.addEventListener('click',function(e){
    e.preventDefault();
    if(typeof showCover==='function') showCover(); else paintCrumb();
    closeNav();
  });

  /* ── 해시 주소 ── (#cover / #study / #pat …) ── */
  function fromHash(){
    var h=(location.hash||'').replace('#','');
    var v=h.split('?')[0];
    if(!v||v==='cover'){
      if(typeof showCover==='function') showCover({noHash:true});
      else if(navCover) navCover.click();
      closeNav(); paintCrumb(); return true;
    }
    if(ORDER.indexOf(v)<0) return false;
    if(v==='pos'&&typeof applyPosHash==='function') applyPosHash();
    if(typeof switchView==='function') switchView(v,{noHash:true});
    closeNav(); paintCrumb();
    return true;
  }
  addEventListener('hashchange',fromHash);

  paintCrumb();

  /* ── 모바일 목차(사이드바 서랍) ── */
  var side=document.getElementById('side'), scrim=document.getElementById('scrim'), burger=document.getElementById('burger');
  function closeNav(){
    if(side) side.classList.remove('open');
    if(scrim) scrim.classList.remove('on');
    if(burger){ burger.style.visibility=''; burger.setAttribute('aria-expanded','false'); }
  }
  function openNav(){
    if(side) side.classList.add('open');
    if(scrim) scrim.classList.add('on');
    if(burger){ burger.style.visibility='hidden'; burger.setAttribute('aria-expanded','true'); }
  }
  ['navbtn','burger'].forEach(function(id){
    var b=document.getElementById(id);
    if(b) b.addEventListener('click',function(e){ e.stopPropagation(); side&&side.classList.contains('open')?closeNav():openNav(); });
  });
  if(scrim) scrim.addEventListener('click',closeNav);
  var sClose=document.getElementById('sidebarClose');
  if(sClose) sClose.addEventListener('click',closeNav);
  [].slice.call(document.querySelectorAll('.nav-item')).forEach(function(n){
    n.addEventListener('click',function(){ closeNav(); });
  });

  /* 해시가 처음부터 있으면 그 화면으로 바로 연다 */
  fromHash();

  /* ── 단축키 ──
     /      지금 보이는 검색창으로
     Ctrl+K 통합 검색
     1~9    핵심 학습 모드 전환 (한자·품사·문법·활용·문형·대화·구어체·높낮이·표현)
     Esc    포커스 해제 · 서랍/팝오버 닫기                              */
  function activeSearch(){
    var tb=document.querySelector('.toolbar:not(.hidden)');
    return tb?tb.querySelector('input'):null;
  }
  addEventListener('keydown',function(e){
    var typing=/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''));
    /* Ctrl+K — 통합 검색으로. 브라우저 기본 동작(주소창 검색)을 가로챈다 */
    if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){
      var ga=document.getElementById('qAll');
      if(ga){e.preventDefault();closeNav();ga.focus();ga.select();}
      return;
    }
    if(e.metaKey||e.ctrlKey||e.altKey) return;
    if(e.key==='/'&&!typing){
      var el=activeSearch();
      if(el){e.preventDefault();closeNav();el.focus();el.select();}
      return;
    }
    if(!typing&&/^[1-9]$/.test(e.key)){
      var v=KEYORDER[parseInt(e.key,10)-1];
      if(v&&typeof switchView==='function'){
        e.preventDefault(); switchView(v); paintCrumb(); closeNav();
      }
      return;
    }
    if(e.key==='Escape'){
      if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
      closeNav();
    }
  });
})();


/* 네비 그룹 접기/펼치기 (데스크톱+모바일) */
(function(){
  const groups=document.querySelectorAll('.nav-group');
  if(!groups.length)return;
  const map=new Map();
  groups.forEach(g=>{
    const items=[];
    let next=g.nextElementSibling;
    while(next && !next.classList.contains('nav-group')){
      if(next.classList.contains('nav-item')) items.push(next);
      next=next.nextElementSibling;
    }
    map.set(g,items);
    g.setAttribute('role','button');
    g.setAttribute('tabindex','0');
    g.setAttribute('aria-expanded','true');
  });
  function setOpen(g,open){
    g.classList.toggle('collapsed',!open);
    g.setAttribute('aria-expanded',String(open));
    (map.get(g)||[]).forEach(it=>{ it.style.display=open?'':'none'; });
  }
  function openGroupOfActive(){
    const on=document.querySelector('.nav-item.tab.on');
    if(!on)return;
    groups.forEach(g=>{
      const items=map.get(g)||[];
      if(items.indexOf(on)>=0) setOpen(g,true);
    });
  }
  groups.forEach(g=>{
    setOpen(g,true);
    const toggle=()=>setOpen(g,g.classList.contains('collapsed'));
    g.addEventListener('click',toggle);
    g.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}
    });
  });
  document.addEventListener('jp:view',openGroupOfActive);
  const nf=document.getElementById('navFilter');
  if(nf) nf.addEventListener('input',()=>{ if(nf.value.trim()) groups.forEach(g=>setOpen(g,true)); });
  openGroupOfActive();
})();


/* 사전/연습 서브탭 */
(function(){
  function syncSubTabs(v){
    document.querySelectorAll('.subTabs').forEach(bar=>{
      const group=bar.dataset.subtabs||'';
      const showDict=group==='dict'&&(v==='pos'||v==='gram'||v==='conj'||v==='pat');
      const showPractice=group==='practice'&&(v==='talk'||v==='spoken'||v==='pitch'||v==='expr');
      bar.style.display=(showDict||showPractice)?'flex':'none';
      bar.querySelectorAll('.subTab').forEach(b=>{
        const on=b.dataset.sub===v;
        b.classList.toggle('on',on);
        b.setAttribute('aria-pressed',String(on));
      });
    });
  }
  window.syncSubTabs=syncSubTabs;
  document.querySelectorAll('.subTab').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const v=btn.dataset.sub;
      if(typeof switchView==='function') switchView(v);
    });
  });
  const p=document.querySelector('.page.on');
  const initV=p?p.id.replace(/^page-/,''):'';
  syncSubTabs(initV==='cover'?'':initV);
})();
