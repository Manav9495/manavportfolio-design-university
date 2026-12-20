/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* MPDU — fresh section layouts: pulse tabs, department explorer, flipped map,
   alumni spotlight, masonry gallery, wide voices, news spotlight, flipped admissions. */
(function(){
'use strict';
const $=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

let toastTimer;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('show'),3400); }

/* ── Mobile menu, scrollspy, back-to-top ── */
(function initNav(){
  const burger=$('#burger'), menu=$('#mobileMenu'); if(!burger||burger.dataset.bound) return; burger.dataset.bound='true';
  burger.addEventListener('click',()=>{ const open=menu.classList.toggle('open'); burger.classList.toggle('open',open); burger.setAttribute('aria-expanded',open); });
  $$('a',menu).forEach(a=>a.addEventListener('click',()=>{ menu.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }));
  /* Sticky nav: mini-brand + shadow after scrolling past header */
  const navbar=$('#navbar');
  const onScroll=()=>navbar?.classList.toggle('scrolled',scrollY>170);
  addEventListener('scroll',onScroll,{passive:true}); onScroll();
  /* Touch dropdowns: first tap opens, second follows the link */
  $$('.nav-item.has-drop > a').forEach(link=>{
    link.addEventListener('click',e=>{
      if(!matchMedia('(hover: none)').matches) return;
      const item=link.parentElement, wasOpen=item.classList.contains('open');
      $$('.nav-item.has-drop').forEach(i=>i.classList.remove('open'));
      if(!wasOpen){ e.preventDefault(); item.classList.add('open'); }
    });
  });
  /* Mega-menu departments → drive the explorer + scroll to it */
  $$('[data-select-dept]').forEach(btn=>btn.addEventListener('click',()=>{
    const i=+btn.dataset.selectDept;
    window.MPDUSelectDept?.(i);
    $$('.nav-item.has-drop').forEach(x=>x.classList.remove('open'));
    $('#departments')?.scrollIntoView({behavior:reduced?'auto':'smooth'});
    toast('Department preview updated — hover or tap the list to explore');
  }));
  /* Expanding program search in nav */
  const searchBtn=$('#navSearchBtn'), searchForm=$('#navSearchForm'), searchInput=$('#navSearchInput');
  searchBtn?.addEventListener('click',()=>{
    const open=navbar.classList.toggle('search-open');
    searchBtn.setAttribute('aria-expanded',open);
    if(open) searchInput?.focus(); else if(searchInput) searchInput.value='';
  });
  searchForm?.addEventListener('submit',e=>{
    e.preventDefault();
    const q=(searchInput?.value||'').trim().toLowerCase();
    if(!q) return;
    const programs=[['visual','B.Des Visual Communication'],['graphic','B.Des Visual Communication'],['product','B.Des Product Design'],['fashion','B.Des Fashion Design'],['animation','B.Des Animation & Film'],['film','B.Des Animation & Film'],['motion','B.Des Animation & Film'],['ux','B.Des Interaction Design (UX/UI)'],['ui','B.Des Interaction Design (UX/UI)'],['interaction','B.Des Interaction Design (UX/UI)'],['interior','B.Des Interior & Spatial Design'],['spatial','B.Des Interior & Spatial Design'],['innovation','M.Des Design Innovation']];
    const hit=programs.find(([k])=>q.includes(k)||k.includes(q));
    const sel=$('#programSelect'); if(sel&&hit) sel.value=hit[1];
    navbar.classList.remove('search-open'); searchBtn.setAttribute('aria-expanded','false'); searchInput.value='';
    $('#admissions')?.scrollIntoView({behavior:reduced?'auto':'smooth'});
    toast(hit?`Found: ${hit[1]} — selected in Admissions Portal`:`Showing all programs for “${q}” ↓`);
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    $$('.nav-item.has-drop').forEach(i=>i.classList.remove('open'));
    navbar?.classList.remove('search-open');
    menu.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded','false');
  });
  const links=$$('.main-nav > a, .nav-item > a').filter(a=>!a.hasAttribute('data-spy-skip')&&(a.getAttribute('href')||'').startsWith('#'));
  const spy=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting) links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id));
  }),{rootMargin:'-35% 0px -58% 0px'});
  ['home','about','departments','placements','alumni','gallery','voices','news','admissions'].forEach(id=>{ const s=document.getElementById(id); if(s) spy.observe(s); });
  const toTop=$('#toTop');
  addEventListener('scroll',()=>toTop.classList.toggle('show',scrollY>600),{passive:true});
  toTop.addEventListener('click',()=>scrollTo({top:0,behavior:reduced?'auto':'smooth'}));
  $('#dashEnterBtn')?.addEventListener('click',()=>$('#admissions').scrollIntoView({behavior:reduced?'auto':'smooth'}));
})();

/* ── Reveal + counters ── */
(function initMotion(){
  const rev=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); rev.unobserve(e.target);} }),{threshold:.08});
  if(!window.MPDU_GSAP) $$('.reveal').forEach(el=>rev.observe(el));
  const counters=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return;
    const el=e.target,target=+el.dataset.target,t0=performance.now(),dur=reduced?1:1500;
    (function tick(now){ const p=Math.min((now-t0)/dur,1),ease=1-Math.pow(1-p,3); el.textContent=Math.round(target*ease).toLocaleString('en-IN'); if(p<1) requestAnimationFrame(tick); })(t0);
    counters.unobserve(el);
  }),{threshold:.4});
  $$('.counter').forEach(el=>counters.observe(el));
})();

/* ── Pulse dashboard tabs ── */
(function initPulse(){
  const tabs=$$('.pulse-tabs button'); if(!tabs.length) return;
  tabs.forEach(btn=>btn.addEventListener('click',()=>{
    tabs.forEach(b=>{ b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
    btn.classList.add('active'); btn.setAttribute('aria-selected','true');
    $$('.pulse-panel').forEach(p=>p.classList.remove('active'));
    document.getElementById(btn.dataset.panel)?.classList.add('active');
  }));
})();

/* ── Department index: expanding rows ── */
(function initDeptIndex(){
  const box=$('#deptAccordion'); if(!box||box.dataset.bound) return; box.dataset.bound='true';
  const depts=[
    {n:'Visual Communication',title:'Department of Visual Communication',meta:'42 Courses · B.Des · 4 Years',students:'420',labs:'Brand Lab · Print Studio',desc:'Advancing the frontiers of digital design and visual storytelling through world-class research and hands-on learning experiences.',img:'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1200&auto=format&fit=crop'},
    {n:'Product & Industrial Design',title:'Department of Product & Industrial Design',meta:'28 Courses · B.Des · 4 Years',students:'260',labs:'Model Shop · Rapid Prototyping',desc:'Shaping the built environment with sustainable design principles and visionary product engineering concepts — from first sketch to working prototype.',img:'https://images.unsplash.com/photo-1503602642458-232111445657?q=80&w=1200&auto=format&fit=crop'},
    {n:'Interaction Design (UX/UI)',title:'Department of Interaction Design (UX/UI)',meta:'38 Courses · B.Des · 4 Years',students:'310',labs:'HCI Lab · Design Systems Studio',desc:'Deepening our understanding of human behaviour, interfaces and communication to build a more thoughtful and connected world.',img:'https://images.unsplash.com/photo-1559028012-481c04fa702d?q=80&w=1200&auto=format&fit=crop'},
    {n:'Animation, Film & Motion',title:'Department of Animation, Film & Motion',meta:'54 Courses · B.Des · 4 Years',students:'290',labs:'Render Farm · Screening Theatre',desc:'Solving complex global challenges with cutting-edge research, media craft and sustainable creative solutions — stories that move.',img:'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1200&auto=format&fit=crop'},
    {n:'Fashion & Textile Design',title:'Department of Fashion & Textile Design',meta:'31 Courses · B.Des · 4 Years',students:'190',labs:'Garment Lab · Textile Archive',desc:'Collections rooted in craft heritage, finished for global runways, retail and responsible fashion futures.',img:'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1200&auto=format&fit=crop'},
    {n:'Interior & Spatial Design',title:'Department of Interior & Spatial Design',meta:'26 Courses · B.Des · 4 Years',students:'130',labs:'Material Library · Mock-up Bay',desc:'Spaces that shape behaviour — homes, workplaces, exhibitions and cities designed around people, not plans.',img:'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop'}];
  depts.forEach((d,i)=>{
    const item=document.createElement('article');
    item.className='dept-item'+(i===0?' open':'');
    item.innerHTML=`
      <button class="dept-head" id="dept-tab-${i}" aria-expanded="${i===0}" aria-controls="dept-body-${i}">
        <span class="di-num">${String(i+1).padStart(2,'0')}</span>
        <span class="di-name">${d.n}</span>
        <span class="di-meta">${d.meta}</span>
        <span class="di-toggle" aria-hidden="true">+</span>
      </button>
      <div class="dept-body" id="dept-body-${i}" role="region" aria-labelledby="dept-tab-${i}">
        <div>
          <div class="di-inner">
            <img src="${d.img}" alt="${d.title}" loading="lazy" decoding="async">
            <div class="di-copy">
              <h3>${d.title}</h3>
              <p>${d.desc}</p>
              <div class="di-facts"><span><b>${d.students}</b> Students</span><span>${d.labs}</span></div>
              <div class="di-actions">
                <a class="btn btn-gold" href="admissions.html#apply">Apply →</a>
                <a class="di-link" href="departments.html#dept-${String(i+1).padStart(2,'0')}">Department page →</a>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    box.appendChild(item);
  });
  const items=$$('.dept-item',box);
  function open(i,scroll){
    items.forEach((it,j)=>{
      const on=i===j;
      it.classList.toggle('open',on);
      $('.dept-head',it).setAttribute('aria-expanded',String(on));
    });
    if(scroll) items[i]?.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});
  }
  items.forEach((it,i)=>{ $('.dept-head',it).addEventListener('click',()=>open(i)); });
  window.MPDUSelectDept=i=>open(i,true);
})();

/* ── Recruiter marquee: duplicate rows for seamless loop ── */
$$('[data-logos]').forEach(row=>{ if(!row.dataset.done){ row.innerHTML+=row.innerHTML; row.dataset.done='true'; } });

/* ── Placements: real interactive map (Leaflet) ── */
(function initMapStage(){
  const host=$('#leafletMap'); if(!host||host.dataset.bound) return; host.dataset.bound='true';
  const row=$('#cityRow');
  const mentors=[
    {n:'Dr. Amara Kaur',role:'Senior Research Scientist, NASA',loc:'Washington D.C., USA',city:'washington',label:'NASA HEADQUARTERS',count:'5,240',cityLabel:'Washington D.C. Alumni',img:'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop',lat:38.9072,lng:-77.0369},
    {n:'David Chen',role:'Managing Director, Global Finance Group',loc:'Singapore',city:'singapore',label:'GLOBAL FINANCE GROUP',count:'3,180',cityLabel:'Singapore Alumni',img:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',lat:1.3521,lng:103.8198},
    {n:'Sarah Jenkins',role:'Lead Architect, Urban Design Associates',loc:'London, UK',city:'london',label:'URBAN DESIGN ASSOCIATES',count:'2,965',cityLabel:'London Alumni',img:'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop',lat:51.5074,lng:-0.1278},
    {n:'Marcus Thorne',role:'CTO, Oceanic Innovations',loc:'Sydney, Australia',city:'sydney',label:'OCEANIC INNOVATIONS',count:'1,840',cityLabel:'Sydney Alumni',img:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',lat:-33.8688,lng:151.2093},
    {n:'Priya Sharma',role:'Design Director, Asia Studio Network',loc:'Mumbai, India',city:'mumbai',label:'MPDU MUMBAI CHAPTER',count:'6,410',cityLabel:'Mumbai Alumni',img:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop',lat:19.076,lng:72.8777}];
  const HQ=[19.076,72.8777];
  const markers={}, arcs={};
  let map=null;
  function select(m,pill,move=true){
    $$('.city-pill').forEach(b=>{ const on=b===pill; b.classList.toggle('active',on); b.setAttribute('aria-selected',String(on)); });
    Object.entries(markers).forEach(([c,mk])=>mk.getElement()?.classList.toggle('active',c===m.city));
    Object.entries(arcs).forEach(([c,l])=>l.setStyle(c===m.city?{opacity:1,weight:2.6,dashArray:'1 6'}:{opacity:.45,weight:1.6,dashArray:'5 7'}));
    $('#tipLabel').textContent=m.label; $('#tipImg').src=m.img; $('#tipImg').alt=m.n;
    $('#tipName').textContent=m.n; $('#tipRole').textContent=m.role;
    $('#tipCity').textContent=m.cityLabel; $('#tipCount').textContent=m.count;
    if(map&&move) map.flyTo([m.lat,m.lng],Math.max(map.getZoom(),4),{duration:.9});
  }
  mentors.forEach((m,i)=>{
    const pill=document.createElement('button');
    pill.className='city-pill'+(i===0?' active':''); pill.setAttribute('role','tab'); pill.setAttribute('aria-selected',String(i===0));
    pill.innerHTML=`<i></i>${m.cityLabel.replace(' Alumni','')}`;
    pill.addEventListener('click',()=>select(m,pill));
    row.appendChild(pill);
  });
  if(!window.L){
    host.innerHTML='<p class="map-fallback">The interactive map could not load. Select a city above to read its mentor.</p>';
    select(mentors[0],$$('.city-pill')[0],false);
    return;
  }
  map=L.map(host,{zoomControl:false,attributionControl:true,minZoom:2,maxZoom:6,worldCopyJump:true}).setView([20,32],2);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains:'abcd',maxZoom:19}).addTo(map);
  function gc(a,b,n=72){
    const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
    const la1=rad(a[0]),lo1=rad(a[1]),la2=rad(b[0]),lo2=rad(b[1]);
    const d=2*Math.asin(Math.sqrt(Math.sin((la2-la1)/2)**2+Math.cos(la1)*Math.cos(la2)*Math.sin((lo2-lo1)/2)**2));
    const pts=[];
    for(let i=0;i<=n;i++){
      const f=i/n, A=Math.sin((1-f)*d)/Math.sin(d), B=Math.sin(f*d)/Math.sin(d);
      const x=A*Math.cos(la1)*Math.cos(lo1)+B*Math.cos(la2)*Math.cos(lo2);
      const y=A*Math.cos(la1)*Math.sin(lo1)+B*Math.cos(la2)*Math.sin(lo2);
      const z=A*Math.sin(la1)+B*Math.sin(la2);
      pts.push([deg(Math.atan2(z,Math.sqrt(x*x+y*y))),deg(Math.atan2(y,x))]);
    }
    return pts;
  }
  mentors.forEach(m=>{
    if(m.city!=='mumbai') arcs[m.city]=L.polyline(gc(HQ,[m.lat,m.lng]),{color:'#d9a21b',weight:1.6,opacity:.45,dashArray:'5 7',interactive:false}).addTo(map);
    const icon=L.divIcon({className:'lf-icon',html:`<span class="lf-pin${m.city==='mumbai'?' hq':''}"></span>`,iconSize:[28,28],iconAnchor:[14,14]});
    const mk=L.marker([m.lat,m.lng],{icon,title:m.n,alt:m.n,keyboard:true}).addTo(map);
    mk.bindTooltip(`${m.cityLabel.replace(' Alumni','')} · ${m.count}`,{direction:'top',offset:[0,-14],className:'lf-tip'});
    mk.on('click',()=>select(m,$$('.city-pill')[mentors.indexOf(m)]));
    markers[m.city]=mk;
  });
  $('#mapIn')?.addEventListener('click',()=>map.zoomIn());
  $('#mapOut')?.addEventListener('click',()=>map.zoomOut());
  $('#mapReset')?.addEventListener('click',()=>map.setView([20,32],2));
  select(mentors[0],$$('.city-pill')[0],false);
})();

/* ── Alumni rail: expanding portraits ── */
(function initAlumniRail(){
  const rail=$('#alumniRail'); if(!rail||rail.dataset.bound) return; rail.dataset.bound='true';
  const alumni=[
    {n:'Ananya Iyer',role:'Chief Technology Officer, Indian Tech Giant',img:'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=900&auto=format&fit=crop',q:'The rigorous foundation I received here didn\'t just teach me how to design; it taught me how to think critically and lead in the Indian design revolution.'},
    {n:'Rohan Malhotra',role:'Founder, Studio Malhotra',img:'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=900&auto=format&fit=crop',q:'I arrived wanting to draw. I left knowing how to build a business around drawing — and the discipline to ship it, every single week.'},
    {n:'Priya Nair',role:'Animation Director, Global Streaming Studio',img:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=900&auto=format&fit=crop',q:'The screening theatre inside the Athenaeum was my first audience. Everything since has simply been a bigger room.'},
    {n:'Arjun Kapoor',role:'Head of Product Design, FoodTech Platform',img:'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=900&auto=format&fit=crop',q:'Critique culture here is equal parts brutal and kind — exactly what real products, and real careers, demand from you.'}];
  alumni.forEach((a,i)=>{
    const b=document.createElement('button');
    b.className='al-card'+(i===0?' active':''); b.setAttribute('role','tab'); b.setAttribute('aria-selected',String(i===0));
    b.innerHTML=`<img src="${a.img}" alt="Portrait of ${a.n}" loading="lazy" decoding="async"><span class="al-body"><span class="al-role">${a.role}</span><span class="al-name">${a.n}</span><span class="al-quote">"${a.q}"</span><span class="al-more">Read full profile →</span></span>`;
    b.addEventListener('click',()=>{
      $$('.al-card',rail).forEach(c=>{ const on=c===b; c.classList.toggle('active',on); c.setAttribute('aria-selected',String(on)); });
    });
    rail.appendChild(b);
  });
})();

/* ── Gallery: infinite scroller + lightbox ── */
(function initGalleryScroller(){
  const scroller=$('#gScroller'); if(!scroller||scroller.dataset.bound) return; scroller.dataset.bound='true';
  const U='https://images.unsplash.com/photo-';
  const frames=[
    {id:'1562774053-701939374585',alt:'Historic red-brick university building with a green lawn',cap:'The Athenaeum',cat:'campus'},
    {id:'1531403009284-440f080d1e12',alt:'Students working in a design studio',cap:'Design Studios',cat:'studios'},
    {id:'1529156069898-49953e39b3ac',alt:'Students celebrating on the campus lawn',cap:'Spring Fest',cat:'life'},
    {id:'1521587760476-6c12a4b040da',alt:'Grand library reading room',cap:'Central Library',cat:'campus'},
    {id:'1497366216548-37526070297c',alt:'Modern university learning commons interior',cap:'Learning Commons',cat:'studios'},
    {id:'1531058020387-3be344556be6',alt:'Exhibition event crowd',cap:"Grad Show '25",cat:'exhibitions'},
    {id:'1517486808906-6ca8b3f04846',alt:'Students working together at a long table',cap:'Design Konnect',cat:'life'},
    {id:'1541339907198-e08756dedf3f',alt:'Graduates throwing their caps at sunset',cap:'Convocation Day',cat:'exhibitions'},
    {id:'1505664194779-8beaceb93744',alt:'MPDU library interior',cap:'The Reading Hall',cat:'campus'},
    {id:'1523240795612-9a054b0db644',alt:'Students collaborating on a project',cap:'Studio Critique',cat:'studios'},
    {id:'1533174072545-7a4b6ad7a6c3',alt:'Festival crowd at night',cap:'Global Perspectives',cat:'life'},
    {id:'1524178232363-1fb2b075b655',alt:'Animation screening room',cap:'Animation Showcase',cat:'exhibitions'}
  ].map(f=>({...f,src:`${U}${f.id}?q=80&w=900&auto=format&fit=crop`}));
  let current=frames, cur=0;
  const lb=$('#lightbox'), img=$('#lightboxImg'), cap=$('#lightboxCaption');
  const W=[300,230,270,210,250], H=[210,170,195], DUR=[64,78,70];
  function tile(f,idx,i){
    return `<button class="g-tile" style="--w:${W[i%W.length]}px" data-index="${idx}" aria-label="Open ${f.cap}"><img src="${f.src}" alt="${f.alt}" loading="lazy" decoding="async"><span class="g-cap">${f.cap}</span></button>`;
  }
  function build(filter){
    current=frames.filter(f=>filter==='all'||f.cat===filter);
    if(!current.length) current=frames;
    scroller.innerHTML='';
    for(let r=0;r<3;r++){
      const slice=current.filter((_,i)=>i%3===r);
      const base=slice.length?slice:current;
      let items='';
      for(let i=0;i<9;i++){
        const f=base[i%base.length];
        items+=tile(f,current.indexOf(f),i);
      }
      const dup=items.replace(/<button /g,'<button tabindex="-1" aria-hidden="true" ');
      const row=document.createElement('div');
      row.className='g-row'+(r===1?' reverse':'');
      row.style.setProperty('--dur',DUR[r]+'s');
      row.style.setProperty('--h',H[r]+'px');
      row.innerHTML=items+dup;
      scroller.appendChild(row);
    }
  }
  function render(){ const f=current[cur]; img.src=f.src.replace('w=900','w=1600'); img.alt=f.alt; cap.textContent=f.cap; }
  function openLb(i){ cur=i; render(); lb.hidden=false; document.body.style.overflow='hidden'; $('#lightboxClose').focus({preventScroll:true}); }
  function closeLb(){ lb.hidden=true; document.body.style.overflow=''; }
  scroller.addEventListener('click',e=>{
    const t=e.target.closest('.g-tile'); if(!t) return;
    openLb(+t.dataset.index);
  });
  $$('.filter-btn').forEach(btn=>btn.addEventListener('click',()=>{
    $$('.filter-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active');
    build(btn.dataset.filter);
  }));
  $('#lightboxClose').addEventListener('click',closeLb);
  $('#lightboxNext').addEventListener('click',()=>{ cur=(cur+1)%current.length; render(); });
  $('#lightboxPrev').addEventListener('click',()=>{ cur=(cur-1+current.length)%current.length; render(); });
  lb.addEventListener('click',e=>{ if(e.target===lb) closeLb(); });
  document.addEventListener('keydown',e=>{
    if(lb.hidden) return;
    if(e.key==='Escape') closeLb();
    if(e.key==='ArrowRight'){ cur=(cur+1)%current.length; render(); }
    if(e.key==='ArrowLeft'){ cur=(cur-1+current.length)%current.length; render(); }
  });
  build('all');
})();

/* ── Voices: cinematic stage + filmstrip + player ── */
(function initVoicesStage(){
  const films=[
    {title:'The Future of Archival Science:<br>Inside the Athenaeum',plain:'The Future of Archival Science: Inside the Athenaeum',cat:'Research & Innovation',dur:'12:45',img:'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=1600&auto=format&fit=crop',desc:'Discover how MPDU researchers are pioneering new methods in digital preservation, turning centuries of history into interactive, accessible data for scholars worldwide.'},
    {title:'Design Tomorrow:<br>Collaborative Studios',plain:'Design Tomorrow: Collaborative Studios',cat:'Academics',dur:'08:20',img:'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=1600&auto=format&fit=crop',desc:'Six schools, one shared studio floor. See how MPDU students co-create products with partners across tech, fashion and film.'},
    {title:'Global Perspectives:<br>Annual Cultural Festival',plain:'Global Perspectives: Annual Cultural Festival',cat:'Campus Life',dur:'15:10',img:'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1600&auto=format&fit=crop',desc:'Fourteen countries, three days, one courtyard — highlights from the festival that brings the whole campus together.'},
    {title:'Inside the Studios:<br>Animation Showcase',plain:'Inside the Studios: Animation Showcase',cat:'Academics',dur:'10:05',img:'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1600&auto=format&fit=crop',desc:'A screening-room tour of this year\'s thesis films — stop-motion, 2D and 3D work from the Animation & Film department.'}];
  const reel=$('#voiceReel'); if(!reel) return;
  let idx=0;
  function renderReel(){
    reel.innerHTML='';
    films.forEach((f,i)=>{
      const b=document.createElement('button');
      b.className='vr-item'+(i===idx?' active':''); b.setAttribute('role','tab'); b.setAttribute('aria-selected',String(i===idx));
      b.innerHTML=`<img src="${f.img.replace('w=1600','w=320')}" alt="" loading="lazy" decoding="async"><span class="vr-txt"><strong>${f.plain}</strong><span class="vr-cat">${f.cat}</span></span><span class="vr-dur">${f.dur}</span>`;
      b.addEventListener('click',()=>setFilm(i));
      reel.appendChild(b);
    });
  }
  function setFilm(i){
    idx=i; const f=films[i], img=$('#featuredImg');
    img.style.opacity=0;
    setTimeout(()=>{ img.src=f.img; img.alt=f.plain; img.onload=()=>img.style.opacity=1; setTimeout(()=>img.style.opacity=1,300); },reduced?0:150);
    $('#featuredTitle').innerHTML=f.title; $('#featuredDesc').textContent=f.desc;
    $('#voiceIndex').textContent=String(i+1).padStart(2,'0');
    renderReel();
  }
  renderReel(); setFilm(0);
  const modal=$('#videoModal'); let playing=false, sec=0, timer; const total=765;
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
  function ui(){ $('#playerToggle').textContent=playing?'❚❚':'▶'; $('#playerProgress').style.width=(sec/total*100)+'%'; $('#playerTime').textContent=fmt(sec); }
  function toggle(){ playing=!playing; clearInterval(timer);
    if(playing) timer=setInterval(()=>{ sec=(sec+1)%total; ui(); if(sec===0){ playing=false; clearInterval(timer); ui(); } },250);
    ui(); }
  function openPlayer(){ const f=films[idx];
    $('#playerImg').src=f.img; $('#playerTitle').textContent=f.plain; $('#playerDesc').textContent=f.desc;
    sec=0; playing=false; ui(); modal.hidden=false; document.body.style.overflow='hidden'; }
  function closePlayer(){ playing=false; clearInterval(timer); modal.hidden=true; document.body.style.overflow=''; }
  $('#watchBtn')?.addEventListener('click',openPlayer);
  $('#campusTourBtn')?.addEventListener('click',()=>{ setFilm(0); openPlayer(); });
  $('#playerToggle').addEventListener('click',toggle);
  $('#videoClose').addEventListener('click',closePlayer);
  modal.addEventListener('click',e=>{ if(e.target===modal) closePlayer(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!modal.hidden) closePlayer(); });
})();

/* ── News spotlight: featured story + rows ── */
(function initNews(){
  const rowsBox=$('#newsRows'); if(!rowsBox||rowsBox.dataset.bound) return; rowsBox.dataset.bound='true';
  const stories=[
    {cat:'INNOVATION',date:'February 04, 2026',title:'The Future of AI in Education: MPDU\'s New AI Lab',img:'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1200&auto=format&fit=crop',text:'A groundbreaking facility opens its doors, aiming to redefine how design students learn, create and collaborate with intelligent tools — with supervised access for every department from day one.'},
    {cat:'RESEARCH',date:'Jan 28, 2026',title:'Deciphering Ancient Texts with New Imaging Tech',img:'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200&auto=format&fit=crop',text:'New multispectral imaging technology developed by MPDU researchers is revealing lost secrets within ancient manuscripts, opening them to scholars worldwide.'},
    {cat:'CAMPUS LIFE',date:'Jan 20, 2026',title:'Annual Spring Festival Brings Global Cultures Together',img:'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1200&auto=format&fit=crop',text:'Thousands of students and faculty gathered in the main courtyard to celebrate our vibrant diversity through food, music, traditional dress and performance.'},
    {cat:'CAMPUS LIFE',date:'Jan 12, 2026',title:'Grad Show 2026: Student Work Goes Global',img:'https://images.unsplash.com/photo-1531058020387-3be344556be6?q=80&w=1200&auto=format&fit=crop',text:'Final-year collections travel to partner galleries abroad after a record-breaking showcase weekend on campus, with three collections optioned by visiting studios.'},
    {cat:'PLACEMENTS',date:'Jan 09, 2026',title:'Record Season: 214 Offers Before Final Semester',img:'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop',text:'Product and Interaction Design lead placements with a 92% placement rate across leading recruiters — our strongest season on record.'}];
  function select(s,btn){
    $$('.news-row').forEach(b=>b.classList.remove('active')); btn?.classList.add('active');
    const img=$('#newsImg'); img.style.opacity=0;
    setTimeout(()=>{ img.src=s.img; img.alt=s.title; img.onload=()=>img.style.opacity=1; setTimeout(()=>img.style.opacity=1,300); },reduced?0:150);
    $('#newsCat').textContent=s.cat; $('#newsDate').textContent=s.date;
    $('#newsTitle').textContent=s.title; $('#newsText').textContent=s.text;
  }
  stories.forEach((s,i)=>{
    const b=document.createElement('button');
    b.className='news-row'+(i===0?' active':'');
    b.innerHTML=`<img src="${s.img.replace('w=1200','w=320')}" alt="" loading="lazy" decoding="async"><span><span class="n-meta">${s.cat}</span><strong>${s.title}</strong><span class="n-date">${s.date}</span></span>`;
    b.addEventListener('click',()=>select(s,b));
    rowsBox.appendChild(b);
  });
  select(stories[0],$$('.news-row')[0]);
})();

/* ── Copy admissions email ── */
(function initCopy(){
  $$('[data-copy]').forEach(btn=>{
    if(btn.dataset.bound) return; btn.dataset.bound='true';
    btn.addEventListener('click',async()=>{
      const val=btn.dataset.copy;
      try{ await navigator.clipboard.writeText(val); }
      catch{ const ta=document.createElement('textarea'); ta.value=val; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
      toast(`Copied: ${val}`);
    });
  });
})();

/* ── Newsletters + admissions form ── */
(function initForms(){
  $$('.newsletter-form').forEach(f=>{ if(f.dataset.bound) return; f.dataset.bound='true';
    f.addEventListener('submit',e=>{ e.preventDefault(); toast('Subscribed — your weekly scholarly digest is on its way.'); f.reset(); }); });
  const form=$('#admissionForm'); if(!form||form.dataset.bound) return; form.dataset.bound='true';
  form.addEventListener('submit',e=>{
    e.preventDefault(); const err=$('#formError');
    const first=form.first.value.trim(), last=form.last.value.trim(), email=form.email.value.trim(), program=form.program.value;
    if(!first||!last){ err.textContent='Please tell us your name.'; return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ err.textContent='That email looks incomplete — mind checking it?'; return; }
    if(!program){ err.textContent='Please select a program of interest.'; return; }
    err.textContent='';
    const ref='MPDU2026-'+Math.random().toString(36).slice(2,7).toUpperCase();
    $('#successText').textContent=`Thank you, ${first}! Your application for ${program} has been received. Our admissions team will write to ${email} within 48 hours with counselling and portfolio submission steps.`;
    $('#successRef').textContent='Application Reference: '+ref;
    $('#successModal').hidden=false; document.body.style.overflow='hidden'; form.reset();
  });
  const closeSuccess=()=>{ $('#successModal').hidden=true; document.body.style.overflow=''; };
  $('#successClose').addEventListener('click',()=>{ closeSuccess(); toast('Next step: book your Campus Tour from the Admissions tab'); });
  $('#successModal').addEventListener('click',e=>{ if(e.target.id==='successModal') closeSuccess(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('#successModal').hidden) closeSuccess(); });
})();

})();
