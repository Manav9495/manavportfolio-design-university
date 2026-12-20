/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* MPDU shared chrome — injects the compact nav and the site footer into
   [data-component="nav"] / [data-component="footer"] placeholders. */
(function(){
'use strict';
const here=(location.pathname.split('/').pop()||'index.html');
const isHome=here===''||here==='index.html';
const q=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>[...c.querySelectorAll(s)];

const SHIELD='<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 56 10v22c0 15-10 24-24 29C18 56 8 47 8 32V10Z" fill="none" stroke="#eec25a" stroke-width="2.5"/><path d="M32 13l3.4 8.8L44 18l-6.2 7.2L44 32l-8.6-2.8L32 38l-3.4-8.8L20 32l6.2-6.8L20 18l8.6 3.8Z" fill="#eec25a"/><circle cx="32" cy="26" r="3" fill="#670d27"/></svg>';
const SHIELD_SM='<svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 56 10v22c0 15-10 24-24 29C18 56 8 47 8 32V10Z" fill="#670d27"/><path d="M32 13l3.4 8.8L44 18l-6.2 7.2L44 32l-8.6-2.8L32 38l-3.4-8.8L20 32l6.2-6.8L20 18l8.6 3.8Z" fill="#eec25a"/><circle cx="32" cy="26" r="3" fill="#670d27"/></svg>';
const SEARCH='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
const ICON={
  ig:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
  yt:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg>',
  li:'<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M4.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h3v12H3zM9 9h3v1.7c.6-1 1.7-2 3.6-2 3 0 4.4 1.8 4.4 5.2V21h-3v-6.5c0-1.8-.7-2.8-2.2-2.8-1.6 0-2.8 1.1-2.8 3.2V21H9z"/></svg>',
  fb:'<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z"/></svg>',
  wa:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.2-4.3A8.5 8.5 0 1 1 20.5 11.5z"/><path d="M9 8.2c.3-.6.6-.6.9-.6h.6c.2 0 .4.1.6.5l.7 1.5c.1.3 0 .5-.2.7l-.5.5c-.1.2-.2.4 0 .7.2.4.9 1.4 1.9 1.8.4.2.6.1.8-.1l.6-.6c.2-.2.4-.3.7-.1l1.4.8c.3.2.5.3.5.5 0 .3-.1 1-.6 1.4-.5.5-1.2.8-2 .8-.7 0-2.5-.4-4.2-2-1.4-1.3-2.1-2.7-2.3-3.3-.2-.6-.2-1.2 0-1.7z" fill="currentColor" stroke="none"/></svg>',
  loc:'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  phone:'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h3l1.5 4L7.5 9.5a12 12 0 0 0 7 7L16 14.5l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 6.2 2 2 0 0 1 5 4z"/></svg>',
  mail:'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  clock:'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  copy:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
};
const FOOTER_MARK='<svg class="footer-mark" width="520" height="520" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 56 10v22c0 15-10 24-24 29C18 56 8 47 8 32V10Z" fill="none" stroke="#ffffff" stroke-width="1.2"/><path d="M32 13l3.4 8.8L44 18l-6.2 7.2L44 32l-8.6-2.8L32 38l-3.4-8.8L20 32l6.2-6.8L20 18l8.6 3.8Z" fill="#ffffff"/></svg>';

const DEPTS=[
  ['Visual Communication','departments.html#dept-01','42 Courses · B.Des'],
  ['Product & Industrial','departments.html#dept-02','28 Courses · B.Des'],
  ['Interaction Design (UX/UI)','departments.html#dept-03','38 Courses · B.Des'],
  ['Animation, Film & Motion','departments.html#dept-04','54 Courses · B.Des'],
  ['Fashion & Textile','departments.html#dept-05','31 Courses · B.Des'],
  ['Interior & Spatial','departments.html#dept-06','26 Courses · B.Des']
];

const NAV=[
  ['index.html','Home'],
  ['about.html','About Us'],
  ['academics.html','Academics',[
    ['Programs & Departments','academics.html#programs'],
    ['Legacy & About Us','about.html#legacy'],
    ['Placements','academics.html#placements'],
    ['Alumni Network','alumni.html']]],
  ['departments.html','Departments',null,true],
  ['students.html','Students',[
    ['Campus Gallery','students.html#gallery'],
    ['Voices of MPDU','students.html#voices'],
    ['Events & News','news.html'],
    ['Admissions Steps','admissions.html#steps']]],
  ['admissions.html','Admissions',[
    ['Apply Online','admissions.html#apply'],
    ['Scholarships','admissions.html#scholarships'],
    ['Important Dates','admissions.html#dates'],
    ['Copy Admissions Email','admissions@mpdu.edu']]],
  ['alumni.html','Alumni'],
  ['news.html','News'],
  ['contact.html','Contact Us']
];

function dropPanel(drop){
  return '<div class="drop-panel">'+drop.map(([label,href])=>href.includes('@')
    ? `<button class="drop-action" data-copy="${href}">${label} <span>${ICON.copy}</span></button>`
    : `<a href="${href}">${label} <span>→</span></a>`).join('')+'</div>';
}
function megaPanel(){
  const depts=DEPTS.map(([name,href,meta],i)=>{
    const inner=`<span class="mi-num">${String(i+1).padStart(2,'0')}</span><span class="mi-body"><strong>${name}</strong><span>${meta}</span></span><span class="mi-arrow">→</span>`;
    return `<a class="mega-item" href="${href}">${inner}</a>`;
  }).join('');
  return `
<div class="drop-panel mega" aria-label="Departments menu">
  <div class="mega-grid">
    <div class="mega-col">
      <p class="mega-head">Schools &amp; Departments</p>
      <div class="mega-depts">
        ${depts}
        <a class="mega-item" href="departments.html#dept-07"><span class="mi-num">07</span><span class="mi-body"><strong>Design Foundations</strong><span>Shared first year · All programs</span></span><span class="mi-arrow">→</span></a>
      </div>
    </div>
    <div class="mega-col mega-col-links">
      <p class="mega-head">Academics</p>
      <a href="academics.html#programs">Programs</a>
      <a href="academics.html#curriculum">Curriculum</a>
      <a href="academics.html#faculty">Faculty</a>
      <a href="academics.html#placements">Placements</a>
      <a href="academics.html#scholarships">Scholarships</a>
      <p class="mega-head">Explore</p>
      <a href="students.html#gallery">Campus Gallery</a>
      <a href="students.html#voices">Voices of MPDU</a>
      <a href="news.html">News &amp; Events</a>
    </div>
    <div class="mega-feature">
      <img src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=900&auto=format&fit=crop" alt="Inside the Athenaeum library at MPDU" loading="lazy" decoding="async">
      <div class="mega-feature-body">
        <p class="mega-kicker">Featured</p>
        <h3>Inside the Athenaeum</h3>
        <p>Reading rooms, the archive and a 180-seat screening theatre — open till midnight in critique weeks.</p>
        <a class="mega-cta" href="students.html#gallery">Explore campus <span>→</span></a>
      </div>
    </div>
  </div>
  <div class="mega-bar">
    <span>Six schools · one foundation year · 8+ programs</span>
    <a href="departments.html">View all departments →</a>
  </div>
</div>`;
}
function navLink([file,label,drop,mega]){
  const active=file===here?' active':'';
  if(!drop&&!mega) return `<a href="${file}" class="${active.trim()}">${label}</a>`;
  return `<div class="nav-item has-drop${mega?' has-mega':''}"><a href="${file}" aria-haspopup="true" class="${active.trim()}">${label}<span class="chev">▾</span></a>${mega?megaPanel():dropPanel(drop)}</div>`;
}

function preloaderHTML(){
  return `
<div class="preloader" id="preloader" aria-hidden="true">
  <div class="preloader-inner">
    <div class="preloader-logo">${SHIELD}</div>
    <p class="preloader-name">MPDU</p>
    <p class="preloader-sub">Manavportfolio Design University</p>
    <div class="preloader-bar"><span></span></div>
    <p class="preloader-tag">Design District · Mumbai</p>
  </div>
</div>`;
}

function initPreloader(){
  const host=q('[data-component="preloader"]');
  if(!host) return;
  host.outerHTML=preloaderHTML();
  const pre=q('#preloader');
  if(!pre) return;
  document.body.classList.add('is-loading');
  const started=performance.now(), MIN=650;
  let closed=false;
  const finish=()=>{
    if(closed) return; closed=true;
    const wait=Math.max(0,MIN-(performance.now()-started));
    setTimeout(()=>{
      pre.classList.add('is-done');
      document.body.classList.remove('is-loading');
      setTimeout(()=>pre.remove(),900);
    },wait);
  };
  if(document.readyState==='complete') finish();
  else addEventListener('load',finish,{once:true});
  setTimeout(finish,3200);
}

function navHTML(){
  const brandName=isHome
    ? '<h1>MANAVPORTFOLIO DESIGN<br>UNIVERSITY</h1>'
    : '<strong class="brand-title">MANAVPORTFOLIO DESIGN<br>UNIVERSITY</strong>';
  const mobile=NAV.map(([file,label],i)=>
    `<a href="${file}"><span class="mnum">${String(i+1).padStart(2,'0')}</span>${label}</a>`).join('');
  return `
<div class="topstrip">
  <div class="container topstrip-inner">
    <div class="topstrip-left">Follow Us:
      <a href="#" aria-label="Instagram">${ICON.ig}</a><a href="#" aria-label="YouTube">${ICON.yt}</a><a href="#" aria-label="LinkedIn">${ICON.li}</a>
    </div>
    <div class="topstrip-right">
      <span><i>${ICON.loc}</i> Design District, Mumbai</span>
      <span><i>${ICON.mail}</i> info@mpdu.edu</span>
      <span><i>${ICON.phone}</i> +91 22-4719 4000</span>
      <a class="top-stamp" href="https://manavportfolio.in/" target="_blank" rel="noopener">Manavportfolio <span aria-hidden="true">↗</span></a>
    </div>
  </div>
</div>

<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="index.html">
      ${SHIELD}
      <span class="brand-script">MPDU</span>
      <span class="brand-name">${brandName}<p>Autonomous Design Institute · Est. 2012 · Mumbai</p></span>
    </a>
    <div class="header-right">
      <div class="header-phone">Admissions Helpline<strong>+91 98765 43210</strong></div>
      <a class="btn-apply" href="admissions.html">Apply now</a>
    </div>
  </div>
</header>

<div class="navbar" id="navbar">
  <div class="container nav-inner">
    <a class="nav-brand" href="index.html" aria-label="MPDU Design University home">
      ${SHIELD_SM}
      <span class="nav-brand-text"><strong>MPDU</strong><small>Design University</small></span>
    </a>
    <nav class="main-nav" id="mainNav" aria-label="Primary">${NAV.map(navLink).join('')}</nav>
    <div class="nav-actions">
      <form class="nav-search" id="navSearchForm" role="search">
        <input type="search" id="navSearchInput" placeholder="Search programs…" aria-label="Search programs">
        <button type="submit" aria-label="Submit search">→</button>
      </form>
      <button class="nav-search-btn" id="navSearchBtn" aria-label="Search programs" aria-expanded="false">${SEARCH}</button>
      <a class="btn-apply nav-apply" href="admissions.html">Apply →</a>
      <button class="burger" id="burger" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
  <nav class="mobile-menu" id="mobileMenu" aria-label="Mobile navigation">
    ${mobile}
    <div class="mobile-actions">
      <a class="m-btn gold" href="admissions.html">Apply Now →</a>
      <a class="m-btn outline" href="tel:+919876543210">Helpline</a>
      <button class="m-btn outline" data-copy="admissions@mpdu.edu">Copy email</button>
    </div>
  </nav>
</div>`;
}

function footerHTML(){
  const col=(title,links)=>'<nav aria-label="'+title+'"><h4>'+title+'</h4>'+links.map(([l,h])=>`<a href="${h}">${l}</a>`).join('')+'</nav>';
  return `
<footer id="contact">
  ${FOOTER_MARK}
  <div class="container" style="position:relative">
    <div class="f2-news">
      <div>
        <p class="f2-kicker">Newsletter</p>
        <h3>Stay informed, <span class="gold">stay inspired</span></h3>
      </div>
      <form class="newsletter-form f2-form">
        <input type="email" required placeholder="Your email address" aria-label="Newsletter email">
        <button class="subscribe-btn" type="submit">Subscribe</button>
      </form>
    </div>

    <div class="f2-main">
      <div class="f2-brand">
        <div class="f2-brandline">
          <span class="brand-script">MPDU</span>
          <span class="seal-stamp" aria-hidden="true">
            <svg viewBox="0 0 120 120" role="presentation">
              <defs><path id="sealArc" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs>
              <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="1.4"/>
              <circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 3"/>
              <text font-size="8.6" letter-spacing="1.7" fill="currentColor" font-family="Inter, sans-serif" font-weight="700">
                <textPath href="#sealArc" startOffset="0">PROPERTY OF MANAVPORTFOLIO · MUMBAI ·</textPath>
              </text>
              <path d="M60 44l4.6 11.4L76 60l-11.4 4.6L60 76l-4.6-11.4L44 60l11.4-4.6Z" fill="currentColor"/>
            </svg>
          </span>
        </div>
        <p>Manavportfolio Design University is an autonomous design institute in Mumbai's Design District. Since 2012, MPDU has educated thoughtful makers through studio-based learning, rigorous critique and deep industry partnership.</p>
        <div class="socials">
          <a href="#" aria-label="Facebook">${ICON.fb}</a><a href="#" aria-label="Instagram">${ICON.ig}</a><a href="#" aria-label="YouTube">${ICON.yt}</a><a href="#" aria-label="WhatsApp">${ICON.wa}</a>
        </div>
      </div>
      <div class="f2-cols">
        ${col('Quick Links',[['Home','index.html'],['About Us','about.html'],['Academics','academics.html'],['Departments','departments.html'],['Students','students.html'],['Admissions','admissions.html'],['Accreditation','about.html#accreditations']])}
        ${col('Academics',[['Programs','academics.html#programs'],['Curriculum','academics.html#curriculum'],['Placements','academics.html#placements'],['Scholarships','academics.html#scholarships'],['Research','academics.html#research']])}
        ${col('Departments',[['Visual Communication','departments.html#dept-01'],['Product Design','departments.html#dept-02'],['Interaction Design','departments.html#dept-03'],['Animation & Film','departments.html#dept-04'],['Fashion & Textile','departments.html#dept-05'],['All departments','departments.html']])}
        ${col('Students',[['Campus Gallery','students.html#gallery'],['Voices of MPDU','students.html#voices'],['Clubs & Activities','students.html#clubs'],['Student Services','students.html#services'],['News & Events','news.html'],['Alumni','alumni.html']])}
      </div>
    </div>

    <div class="f2-contact">
      <span><i>${ICON.loc}</i> Knowledge Park, Design District, Mumbai 400 050</span>
      <a href="tel:+912247194000"><i>${ICON.phone}</i> +91 22-4719 4000</a>
      <a href="mailto:info@mpdu.edu"><i>${ICON.mail}</i> info@mpdu.edu</a>
      <span><i>${ICON.clock}</i> Mon–Sat · 9 AM – 6 PM</span>
    </div>

    <div class="f2-bottom">
      <span>© Copyright 2026 <b>MPDU</b>. All rights reserved.</span>
      <div class="f2-legal"><a href="about.html">About</a><a href="contact.html">Contact</a><a href="admissions.html">Admissions</a></div>
      <a class="property-stamp" href="https://manavportfolio.in/" target="_blank" rel="noopener" aria-label="Property of Manavportfolio - open manavportfolio.in">
        <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12l4.6 15.4L52 32l-15.4 4.6L32 52l-4.6-15.4L12 32l15.4-4.6Z" fill="currentColor"/></svg>
        <span class="ps-copy"><small>Property of</small><b>Manavportfolio</b></span>
        <span class="ps-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
  </div>
</footer>`;
}

function stayBarHTML(){
  return `
<div class="stay-bar">
  <div class="stay-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg></div>
  <div class="stay-text"><strong>Stay Informed</strong><span>Subscribe to our weekly scholarly digest.</span></div>
  <form class="stay-form newsletter-form">
    <input type="email" required placeholder="Your email address" aria-label="Email for weekly digest">
    <button class="subscribe-link" type="submit">Subscribe →</button>
  </form>
</div>`;
}

/* Awards marquee — reused across the home page and subpages */
const AWARDS=['University Awards','2026 Best 10 University Awards','National Design Excellence','5-star Rated Design Campus','Global Design Leadership','QS World Design Rankings'];
function awSeal(){
  return '<svg class="aw-icon" viewBox="0 0 48 48" aria-hidden="true">'
    +'<circle cx="24" cy="20" r="15" fill="none" stroke="currentColor" stroke-width=".9" stroke-dasharray="1.6 2.2" opacity=".75"/>'
    +'<circle cx="24" cy="18.5" r="10.5" fill="none" stroke="currentColor" stroke-width="1.5"/>'
    +'<circle cx="24" cy="18.5" r="7" fill="none" stroke="currentColor" stroke-width="1"/>'
    +'<path d="M24 12.6l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="currentColor"/>'
    +'<path d="M17.6 27.5 13 43l11-5.2L35 43l-4.6-15.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
}
function awardsHTML(host){
  const variant=host.dataset.variant||'dark';
  const reverse=host.dataset.direction==='right';
  const group='<div class="awards-group">'+AWARDS.map((t,i)=>
    `<span class="aw-item${i%2?' gold':''}">${awSeal()}<span class="aw-text">${t}</span></span>`).join('')+'</div>';
  const clone=group.replace('<div class="awards-group">','<div class="awards-group" aria-hidden="true">');
  return `<div class="awards-strip ${variant}${reverse?' reverse':''}" role="region" aria-label="MPDU awards and recognitions"><div class="awards-track">${group}${clone}</div></div>`;
}

const navHost=q('[data-component="nav"]');
if(navHost) navHost.outerHTML=navHTML();
initPreloader();
const footHost=q('[data-component="footer"]');
if(footHost){
  footHost.outerHTML=footerHTML();
  document.body.insertAdjacentHTML('beforeend','<div class="toast" id="toast" role="status"></div><button class="to-top" id="toTop" aria-label="Back to top">↑</button>');
}
$$('[data-component="awards"]').forEach(h=>{ h.outerHTML=awardsHTML(h); });
$$('[data-component="stay-bar"]').forEach(h=>{ h.outerHTML=stayBarHTML(); });
})();
