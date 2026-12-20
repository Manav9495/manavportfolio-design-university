/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* MPDU motion layer — GSAP scroll choreography.
   Loads after components.js and before script.js. If GSAP is unavailable,
   the CSS/IntersectionObserver reveals in script.js keep working. */
(function(){
'use strict';
if(!window.gsap) return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduced) return;
const hasST=!!window.ScrollTrigger;
if(hasST) gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('gsap-ready');

function whenPreloaderGone(fn){
  if(!document.querySelector('#preloader')) return fn();
  const mo=new MutationObserver(()=>{
    if(!document.querySelector('#preloader')){ mo.disconnect(); clearTimeout(cap); fn(); }
  });
  mo.observe(document.body,{childList:true,subtree:true});
  const cap=setTimeout(()=>{ mo.disconnect(); fn(); },4000);
}

/* ── Text splitter: wraps words, keeps markup, skips media ── */
function splitWords(el){
  const words=[];
  const walk=node=>{
    [...node.childNodes].forEach(child=>{
      if(child.nodeType===3){
        const parts=child.textContent.split(/(\s+)/);
        const frag=document.createDocumentFragment();
        parts.forEach(part=>{
          if(!part) return;
          if(/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else{
            const w=document.createElement('span');
            w.className='tx-word'; w.textContent=part;
            frag.appendChild(w); words.push(w);
          }
        });
        child.replaceWith(frag);
      } else if(child.nodeType===1){
        const tag=child.tagName.toLowerCase();
        if(!['br','svg','img'].includes(tag)) walk(child);
      }
    });
  };
  walk(el);
  return words;
}

/* ── Hero entrance, held until the preloader has slid away ── */
if(document.querySelector('.hero')){
  const welcomeEl=document.querySelector('.hero-welcome');
  const titleEl=document.querySelector('.hero-title');
  const heroWelcome=splitWords(welcomeEl);
  const heroTitle=splitWords(titleEl);
  /* the words animate, so the reveal parents must start visible */
  gsap.set([welcomeEl,titleEl],{opacity:1,y:0});
  const tl=gsap.timeline({paused:true,defaults:{ease:'power3.out'}});
  tl.fromTo('.hero-wordmark',{y:26,opacity:0},{y:0,opacity:1,duration:1.1},0)
    .fromTo(heroWelcome,{y:16,opacity:0},{y:0,opacity:1,duration:.6,stagger:.05},.2)
    .fromTo(heroTitle,{y:'0.55em',opacity:0},{y:0,opacity:1,duration:.85,stagger:.045},.32)
    .fromTo('.hero-film',{y:14,opacity:0},{y:0,opacity:1,duration:.6},.5);
  whenPreloaderGone(()=>tl.play());
}

if(!hasST) return;
window.MPDU_GSAP=true;

/* ── Generic reveals (hero handles its own) ── */
const reveals=[...document.querySelectorAll('.reveal')].filter(el=>!el.closest('.hero'));
ScrollTrigger.batch(reveals,{
  start:'top 88%', once:true,
  onEnter:batch=>gsap.fromTo(batch,{y:26,opacity:0},{y:0,opacity:1,duration:.8,stagger:.09,ease:'power2.out',overwrite:true})
});

/* ── Text: display headings rise word by word ── */
[...document.querySelectorAll('main h1, main h2, main h3')]
  .filter(el=>!el.closest('.hero')&&!el.closest('.tab-panel')&&!el.closest('.dept-body')&&!el.id&&!el.querySelector('.counter'))
  .forEach(el=>{
    const words=splitWords(el);
    if(!words.length) return;
    gsap.fromTo(words,{y:'0.55em',opacity:0},{y:0,opacity:1,duration:.6,stagger:.035,ease:'power2.out',
      scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });

/* ── Text: labels, leads and page-hero lines ── */
[...document.querySelectorAll('main .eyebrow, main .paper-brand, main .page-hero-sub')]
  .filter(el=>!el.closest('.hero'))
  .forEach(el=>{
    gsap.fromTo(el,{y:12,opacity:0},{y:0,opacity:1,duration:.5,ease:'power2.out',
      scrollTrigger:{trigger:el,start:'top 92%',once:true}});
  });

/* ── Staggered bands ── */
['.stats-band .stat-cell','.alumni-stats .astat','.glance-cell'].forEach(sel=>{
  const els=[...document.querySelectorAll(sel)];
  if(!els.length) return;
  gsap.fromTo(els,{y:22,opacity:0},{y:0,opacity:1,duration:.7,stagger:.09,ease:'power2.out',
    scrollTrigger:{trigger:els[0].parentElement,start:'top 88%',once:true}});
});

/* ── Subtle image parallax ── */
['.legacy-photo img','.tp-figure img','.paper-lead-img img'].forEach(sel=>{
  document.querySelectorAll(sel).forEach(img=>{
    gsap.fromTo(img,{yPercent:-4},{yPercent:4,ease:'none',
      scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
  });
});

/* ── Wordmark drifts as the hero scrolls ── */
gsap.to('.hero-wordmark',{yPercent:12,ease:'none',
  scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

/* ── Subpage tab panels ── */
if(document.querySelector('.tab-panel')){
  document.addEventListener('click',e=>{
    const b=e.target.closest('.tab-btn'); if(!b) return;
    const panel=document.getElementById(b.getAttribute('aria-controls'));
    if(panel) gsap.fromTo(panel,{y:14,opacity:0},{y:0,opacity:1,duration:.45,ease:'power2.out',overwrite:true});
  });
  const first=document.querySelector('.tab-panel.active');
  if(first) gsap.fromTo(first,{y:14,opacity:0},{y:0,opacity:1,duration:.5,ease:'power2.out'});
}

/* ── Footer columns ── */
const footer=document.querySelector('footer#contact');
if(footer){
  gsap.fromTo('.f2-brand, .f2-cols nav',{y:20,opacity:0},{y:0,opacity:1,duration:.7,stagger:.08,ease:'power2.out',
    scrollTrigger:{trigger:footer,start:'top 78%',once:true}});
}

/* ── Small content moments: pulse lists + department rows ── */
document.addEventListener('click',e=>{
  const pulseTab=e.target.closest('.pulse-tabs button');
  if(pulseTab){
    const panel=document.getElementById(pulseTab.dataset.panel);
    if(panel) gsap.fromTo(panel.querySelectorAll('li'),{y:10,opacity:0},{y:0,opacity:1,duration:.35,stagger:.05,ease:'power2.out',overwrite:true});
  }
  const head=e.target.closest('.dept-head');
  if(head&&head.closest('.dept-item')?.classList.contains('open')){
    const body=head.nextElementSibling;
    if(body) gsap.fromTo(body.querySelectorAll('.di-inner img, .di-copy > *'),{y:16,opacity:0},{y:0,opacity:1,duration:.5,stagger:.06,ease:'power2.out',overwrite:true});
  }
});
})();
