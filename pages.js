/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* MPDU subpages — tab systems: pill ⇄ sidebar layout, tab switching, deep links. */
(function(){
'use strict';
const $$=(s,c=document)=>[...c.querySelectorAll(s)];

/* Active state for the site nav on subpages */
const here=(location.pathname.split('/').pop()||'index.html');
$$('.main-nav > a, .nav-item > a').forEach(a=>{
  a.classList.remove('active');
  const href=(a.getAttribute('href')||'').split('#')[0];
  if(href===here) a.classList.add('active');
});

$$('[data-tab-system]').forEach(sys=>{
  const tabs=$$('.tab-btn',sys);
  const panels=$$('.tab-panel',sys);
  const nav=sys.querySelector('.tab-nav');
  const switches=$$('[data-set-mode]',sys.closest('.page-tabs')||document);
  const note=sys.closest('.page-tabs')?.querySelector('[data-mode-note]');
  if(!tabs.length) return;

  const count=tabs.length;
  const storageKey='mpdu-tabs:'+location.pathname;
  const readSaved=()=>{ try{ return sessionStorage.getItem(storageKey); }catch{ return null; } };
  const save=m=>{ try{ sessionStorage.setItem(storageKey,m); }catch{} };

  let mode=readSaved()||(count>8?'sidebar':'pill');

  function setMode(m,persist){
    mode=m;
    sys.dataset.mode=m;
    nav.setAttribute('aria-orientation',m==='sidebar'?'vertical':'horizontal');
    switches.forEach(b=>{
      const on=b.dataset.setMode===m;
      b.classList.toggle('active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    if(note) note.textContent=(m==='pill'?'Pills':'Sidebar')+' · switch anytime';
    if(persist) save(m);
  }

  function activate(tab,focus){
    tabs.forEach(t=>{
      const on=t===tab;
      t.classList.toggle('active',on);
      t.setAttribute('aria-selected',String(on));
      t.tabIndex=on?0:-1;
    });
    panels.forEach(p=>p.classList.toggle('active',p.id===tab.getAttribute('aria-controls')));
    if(focus) tab.focus({preventScroll:true});
    try{ history.replaceState(null,'','#'+tab.dataset.tab); }catch{}
  }

  tabs.forEach(t=>t.addEventListener('click',()=>activate(t)));
  nav.addEventListener('keydown',e=>{
    const i=tabs.indexOf(document.activeElement);
    if(i<0) return;
    let n=null;
    if(e.key==='ArrowRight'||e.key==='ArrowDown') n=(i+1)%tabs.length;
    if(e.key==='ArrowLeft'||e.key==='ArrowUp') n=(i-1+tabs.length)%tabs.length;
    if(e.key==='Home') n=0;
    if(e.key==='End') n=tabs.length-1;
    if(n!==null){ e.preventDefault(); activate(tabs[n],true); }
  });
  switches.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.setMode,true)));

  const hash=decodeURIComponent(location.hash.slice(1));
  const fromHash=hash?tabs.find(t=>t.dataset.tab===hash||t.getAttribute('aria-controls')===hash):null;
  setMode(mode,false);
  activate(fromHash||tabs[0]);
  addEventListener('hashchange',()=>{
    const h=decodeURIComponent(location.hash.slice(1));
    const t=tabs.find(x=>x.dataset.tab===h||x.getAttribute('aria-controls')===h);
    if(t) activate(t);
  });
  if(fromHash){
    const target=sys.closest('.page-tabs')||sys;
    requestAnimationFrame(()=>target.scrollIntoView({behavior:'auto',block:'start'}));
  }
});

/* VC message player (inline, self-contained) */
$$('[data-vc-video]').forEach(box=>{
  const dur=+box.dataset.duration||166;
  const btn=box.querySelector('.vc-play'), prog=box.querySelector('.vc-progress'), time=box.querySelector('[data-vc-time]');
  if(!btn) return;
  let playing=false, sec=0, timer=null;
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
  const ui=()=>{
    btn.setAttribute('aria-pressed',String(playing));
    btn.classList.toggle('is-playing',playing);
    if(prog) prog.style.width=(sec/dur*100)+'%';
    if(time) time.textContent=fmt(sec);
  };
  btn.addEventListener('click',()=>{
    playing=!playing;
    clearInterval(timer);
    if(playing) timer=setInterval(()=>{
      sec=Math.min(sec+1,dur); ui();
      if(sec>=dur){ playing=false; clearInterval(timer); ui(); }
    },250);
    ui();
  });
  ui();
});

/* Leadership slider: one featured portrait at a time */
$$('[data-lead-slider]').forEach(sl=>{
  const slides=[...sl.querySelectorAll('.lead-slide')];
  const thumbs=[...sl.querySelectorAll('.lead-thumb')];
  const prev=sl.querySelector('[data-lead-prev]');
  const next=sl.querySelector('[data-lead-next]');
  const cur=sl.querySelector('[data-lead-current]');
  if(!slides.length) return;
  let i=0;
  const go=n=>{
    i=(n+slides.length)%slides.length;
    slides.forEach((s,j)=>{ const on=j===i; s.classList.toggle('active',on); s.setAttribute('aria-hidden',String(!on)); });
    thumbs.forEach((t,j)=>{ const on=j===i; t.classList.toggle('active',on); t.setAttribute('aria-selected',String(on)); });
    if(cur) cur.textContent=String(i+1).padStart(2,'0');
  };
  thumbs.forEach((t,j)=>t.addEventListener('click',()=>go(j)));
  prev?.addEventListener('click',()=>go(i-1));
  next?.addEventListener('click',()=>go(i+1));
  go(0);
});
})();
