#!/usr/bin/env python3
"""Generate the MPDU subpages (one per navbar item).

Each page gets a page hero plus a tab system that renders as pills when it has
1-8 tabs and as a left sidebar when it has 9+, with a switch to flip layouts.

Run from the project root:  python3 tools/build-pages.py
"""
import re
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"

# ── content model ─────────────────────────────────────────────────────────────
@dataclass
class Tab:
    label: str
    slug: str
    kicker: str = ""
    title: str = ""
    lead: str = ""
    cards: list = field(default_factory=list)
    items: list = field(default_factory=list)
    facts: list = field(default_factory=list)
    figure: tuple = None
    gallery: list = field(default_factory=list)
    people: list = field(default_factory=list)
    video: tuple = None
    quote: tuple = None
    table: tuple = None
    ctas: list = field(default_factory=list)
    raw: str = ""


@dataclass
class Page:
    file: str
    name: str
    title: str
    eyebrow: str
    heading: str
    intro: str
    tabs: list
    extra: str = ""


# ── media ────────────────────────────────────────────────────────────────────
U = "https://images.unsplash.com/photo-"
LIB = U + "1521587760476-6c12a4b040da?q=80&w=1200&auto=format&fit=crop"
CAMPUS = U + "1562774053-701939374585?q=80&w=1200&auto=format&fit=crop"
STUDIO = U + "1531403009284-440f080d1e12?q=80&w=1200&auto=format&fit=crop"
COMMONS = U + "1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop"
FEST = U + "1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop"
GRAD = U + "1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop"
EXHIBIT = U + "1531058020387-3be344556be6?q=80&w=1200&auto=format&fit=crop"
COLLAB = U + "1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop"
STUDENTS = U + "1517486808906-6ca8b3f04846?q=80&w=1200&auto=format&fit=crop"

DEPT_IMG = {
    "Visual Communication": U + "1561070791-2526d30994b5?q=80&w=1200&auto=format&fit=crop",
    "Product & Industrial": U + "1503602642458-232111445657?q=80&w=1200&auto=format&fit=crop",
    "Interaction Design": U + "1559028012-481c04fa702d?q=80&w=1200&auto=format&fit=crop",
    "Animation, Film & Motion": U + "1485846234645-a62644f84728?q=80&w=1200&auto=format&fit=crop",
    "Fashion & Textile": U + "1558769132-cb1aea458c5e?q=80&w=1200&auto=format&fit=crop",
    "Interior & Spatial": U + "1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop",
    "Design Foundations": STUDIO,
}

ADDRESS = "Knowledge Park, Design District, Mumbai 400 050"
PHONE = "+91 22-4719 4000"
EMAIL = "info@mpdu.edu"

PORTRAIT_VC = U + "1573496359142-b8d87734a5a2?q=80&w=900&auto=format&fit=crop"
PORTRAIT_DEAN1 = U + "1560250097-0b93528c311a?q=80&w=900&auto=format&fit=crop"
PORTRAIT_DEAN2 = U + "1438761681033-6461ffad8d80?q=80&w=900&auto=format&fit=crop"
PORTRAIT_REG = U + "1494790108377-be9c29b29330?q=80&w=900&auto=format&fit=crop"


# ── renderers ────────────────────────────────────────────────────────────────
def render_cards(cards):
    out = []
    for card in cards:
        if len(card) == 3:
            k, t, d = card
        else:
            k = ""
            t, d = card
        kicker = f'<span class="tp-kicker">{k}</span>' if k else ""
        out.append(f'<div class="tp-card">{kicker}<h3>{t}</h3><p>{d}</p></div>')
    return '<div class="tp-grid">' + "".join(out) + "</div>"


def render_items(items):
    return '<ul class="tp-list">' + "".join(
        f"<li><strong>{a}</strong><span>{b}</span></li>" for a, b in items) + "</ul>"


def render_facts(facts):
    return '<dl class="tp-facts">' + "".join(
        f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in facts) + "</dl>"


def render_table(table):
    head, rows = table
    return ('<div class="tp-table-wrap"><table class="tp-table"><thead><tr>'
            + "".join(f"<th>{h}</th>" for h in head)
            + "</tr></thead><tbody>"
            + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in row) + "</tr>" for row in rows)
            + "</tbody></table></div>")


def render_figure(fig):
    src, alt, cap = fig
    return (f'<figure class="tp-figure"><img src="{src}" alt="{alt}" loading="lazy" decoding="async">'
            f"<figcaption>{cap}</figcaption></figure>")


def render_gallery(items):
    return '<div class="tp-gallery">' + "".join(
        f'<figure><img src="{src}" alt="{alt}" loading="lazy" decoding="async"><figcaption>{cap}</figcaption></figure>'
        for src, alt, cap in items) + "</div>"


def render_quote(q):
    text, who = q
    return f'<blockquote class="tp-quote">{text}<footer>{who}</footer></blockquote>'


def render_people(people):
    slides, thumbs = [], []
    for i, (img, name, role, bio) in enumerate(people, 1):
        active = " active" if i == 1 else ""
        hidden = "false" if i == 1 else "true"
        slides.append(f'''<article class="lead-slide{active}" aria-hidden="{hidden}">
  <figure class="lead-portrait">
    <img src="{img}" alt="Portrait of {name}" loading="lazy" decoding="async">
    <figcaption><span>{i:02d}</span><i></i><span>{len(people):02d}</span></figcaption>
  </figure>
  <div class="lead-info">
    <p class="tp-kicker">{role}</p>
    <h3>{name}</h3>
    <p class="lead-bio">{bio}</p>
    <p class="lead-sig">MPDU Leadership</p>
  </div>
</article>''')
        thumbs.append(f'<button class="lead-thumb{active}" type="button" role="tab" aria-selected="{str(i == 1).lower()}" aria-label="{name}, {role}"><img src="{img}" alt="" loading="lazy" decoding="async"></button>')
    return f'''<div class="lead-slider" data-lead-slider>
  <div class="lead-slides">{"".join(slides)}</div>
  <div class="lead-bar">
    <div class="lead-thumbs" role="tablist" aria-label="Leadership team">{"".join(thumbs)}</div>
    <div class="lead-nav">
      <span class="lead-count"><b data-lead-current>01</b> / {len(people):02d}</span>
      <button class="lead-arrow" type="button" data-lead-prev aria-label="Previous leader">←</button>
      <button class="lead-arrow" type="button" data-lead-next aria-label="Next leader">→</button>
    </div>
  </div>
</div>'''


def render_video(v):
    poster, title, kicker, desc, who, dur, secs = v
    return f'''<div class="vc-video" data-vc-video data-duration="{secs}">
  <div class="vc-stage">
    <img src="{poster}" alt="{who}" loading="lazy" decoding="async">
    <div class="vc-scrim" aria-hidden="true"></div>
    <div class="vc-stage-copy"><p class="vc-kicker">{kicker}</p><h3>{title}</h3><p>{desc}</p></div>
    <button class="vc-play" type="button" aria-label="Play or pause the message" aria-pressed="false">
      <svg class="vc-i-play" viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
      <svg class="vc-i-pause" viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>
    </button>
    <span class="vc-duration">{dur}</span>
    <div class="vc-controls">
      <span class="vc-time" data-vc-time>00:00</span>
      <div class="vc-track" aria-hidden="true"><span class="vc-progress"></span></div>
      <span class="vc-time">{dur}</span>
    </div>
  </div>
  <p class="vc-caption">{who} · Recorded at the Athenaeum, 2026</p>
</div>'''


def render_ctas(ctas):
    return '<div class="tp-ctas">' + "".join(
        f'<a class="btn {cls}" href="{href}">{label}</a>' for label, href, cls in ctas) + "</div>"


def render_panel(tab, i):
    pid = "panel-" + tab.slug
    out = [f'<article class="tab-panel" id="{pid}" role="tabpanel" aria-labelledby="tab-{tab.slug}" data-panel="{tab.slug}">']
    out.append(f'<header class="tp-head"><p class="tp-kicker">{i:02d} · {tab.kicker or tab.label}</p>'
               f"<h2>{tab.title or tab.label}</h2>")
    if tab.lead:
        out.append(f'<p class="tp-lead">{tab.lead}</p>')
    out.append("</header>")
    if tab.figure:
        out.append(render_figure(tab.figure))
    if tab.video:
        out.append(render_video(tab.video))
    if tab.cards:
        out.append(render_cards(tab.cards))
    if tab.people:
        out.append(render_people(tab.people))
    if tab.items:
        out.append(render_items(tab.items))
    if tab.table:
        out.append(render_table(tab.table))
    if tab.facts:
        out.append(render_facts(tab.facts))
    if tab.gallery:
        out.append(render_gallery(tab.gallery))
    if tab.quote:
        out.append(render_quote(tab.quote))
    if tab.ctas:
        out.append(render_ctas(tab.ctas))
    if tab.raw:
        out.append(tab.raw)
    out.append("</article>")
    return "".join(out)


def render_tab_buttons(tabs):
    out = []
    for i, t in enumerate(tabs, 1):
        active = " active" if i == 1 else ""
        sel = "true" if i == 1 else "false"
        ti = "0" if i == 1 else "-1"
        out.append(
            f'<button class="tab-btn{active}" id="tab-{t.slug}" role="tab" aria-selected="{sel}" '
            f'aria-controls="panel-{t.slug}" data-tab="{t.slug}" tabindex="{ti}">'
            f'<span class="tnum">{i:02d}</span>{t.label}</button>')
    return "".join(out)


PILL_ICON = ('<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'
             '<rect x="2" y="8.5" width="9" height="7" rx="3.5"/><rect x="13" y="8.5" width="9" height="7" rx="3.5"/></svg>')
SIDE_ICON = ('<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'
             '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/></svg>')


def render_tabs(page):
    n = len(page.tabs)
    default = "sidebar" if n > 8 else "pill"
    note = "Sidebar by default (9+ tabs)" if n > 8 else "Pills by default (8 or fewer)"
    panels = "".join(render_panel(t, i) for i, t in enumerate(page.tabs, 1))
    return f'''
<section class="page-tabs" aria-label="Explore {page.name}">
  <div class="container">
    <div class="tabs-toolbar">
      <p class="tabs-meta"><span class="dot"></span><strong>{n}</strong> sections
        <span class="tabs-default" data-mode-note>{note}</span></p>
      <div class="layout-switch" role="group" aria-label="Tab navigation layout">
        <button type="button" data-set-mode="pill" aria-pressed="{str(default == "pill").lower()}">{PILL_ICON} Pills</button>
        <button type="button" data-set-mode="sidebar" aria-pressed="{str(default == "sidebar").lower()}">{SIDE_ICON} Sidebar</button>
      </div>
    </div>
    <div class="tab-system" data-tab-system data-mode="{default}">
      <div class="tab-rail">
        <p class="tabnav-label" aria-hidden="true">On this page</p>
        <div class="tab-nav" role="tablist" aria-label="{page.name} sections" aria-orientation="{'vertical' if n > 8 else 'horizontal'}">
          {render_tab_buttons(page.tabs)}
        </div>
      </div>
      <div class="tab-panels">
        {panels}
      </div>
    </div>
  </div>
</section>'''


def render_page_hero(page):
    return f'''
<section class="page-hero">
  <div class="container">
    <nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span class="sep">/</span><span class="now">{page.name}</span></nav>
    <p class="eyebrow on-maroon">{page.eyebrow}</p>
    <h1>{page.heading}</h1>
    <p class="page-hero-sub">{page.intro}</p>
  </div>
</section>'''


def page_head(title, desc, icon):
    return f'''<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title.replace('&', '&amp;')} | MPDU</title>
<meta name="description" content="{re.sub('<[^>]+>', '', desc)}">
<meta name="theme-color" content="#670d27">
{icon}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500;1,600;1,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
<link rel="stylesheet" href="pages.css">
</head>'''


def render_page(page, icon):
    return f'''<!DOCTYPE html>
<html lang="en">
{page_head(page.title, page.intro, icon)}
<body>
<div data-component="preloader"></div>
<a class="skip-link" href="#main">Skip to content</a>
<div data-component="nav"></div>
<main id="main">
{render_page_hero(page)}
{render_tabs(page)}
</main>
<div data-component="awards" data-variant="light"></div>
<div data-component="footer"></div>
{page.extra}
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="components.js"></script>
<script src="animations.js"></script>
<script src="script.js"></script>
<script src="pages.js"></script>
</body>
</html>
'''


# ── pages ───────────────────────────────────────────────────────────────────
PAGES = []

# ABOUT ─────────────────────────────────────────────────────────────────────
PAGES.append(Page(
    file="about.html", name="About Us", title="About Us",
    eyebrow="The MPDU Story",
    heading='About <span class="gold">Us</span>',
    intro="An autonomous design institute in Mumbai's Design District — studio-first, critique-driven, and built on the belief that design is a public good.",
    tabs=[
        Tab("Overview", "overview", lead="Manavportfolio Design University (MPDU) is home to 1,600+ design minds across six schools. Since 2012 we have taught design the way it is practised: in studios, on real briefs, with critics in the room.",
            cards=[("Studio-first", "Learning by making", "Every semester is organised around projects with real clients, real constraints and weekly critique."),
                   ("Six schools", "One campus", "Visual Communication, Product, Interaction, Animation & Film, Fashion & Textile, Interior & Spatial."),
                   ("Global faculty", "45+ cities", "Practising designers, researchers and alumni mentors teach alongside full-time faculty.")],
            ctas=[("Explore departments →", "departments.html", "btn-gold"), ("Apply for 2026–27", "admissions.html", "btn-outline-maroon")]),
        Tab("Vice-Chancellor's Voice", "vc-voice", lead="A short message on where MPDU is going, and what it refuses to give up on the way.",
            video=(PORTRAIT_VC, "Designing a university that listens", "Message from the Vice-Chancellor",
                   "On studio culture, access, and why the next decade belongs to designers who can work with engineers, archives and communities alike.",
                   "Dr. Meera Deshmukh, Vice-Chancellor", "02:46", 166),
            quote=("A design school should be the most generous room in the city. We are trying to build it that way.", "Dr. Meera Deshmukh"),
            ctas=[("Meet the leadership", "#leadership", "btn-outline-maroon"), ("Apply for 2026–27", "admissions.html", "btn-gold")]),
        Tab("Legacy", "legacy", lead="Fourteen years of purposeful education, from a single studio floor to a national design voice.",
            items=[("2012", "MPDU founded in Mumbai's Design District with two programmes and 60 students."),
                   ("2016", "First Grad Show; industry critique week becomes an annual institution."),
                   ("2019", "Training & Placement Cell launches with a board of industry mentors."),
                   ("2022", "The Athenaeum library and screening theatre open on campus."),
                   ("2024", "Autonomous curriculum approved; six design schools consolidated."),
                   ("2026", "AI & Design Lab opens; MPDU receives the Global Design Leadership award.")],
            facts=[("Founded", "2012"), ("Students", "1,600+"), ("Alumni", "25,000+"), ("Cities", "45+")]),
        Tab("Vision & Mission", "vision", lead="Design education should produce thoughtful citizens, not just skilled makers.",
            cards=[("Vision", "The vision", "To be Asia's most generous design school — where rigorous craft meets public purpose, and every graduate leaves able to make a difference in 45+ cities."),
                   ("Mission", "The mission", "Teach through studio practice, critique and partnership; keep the curriculum honest and current; and make a design education possible for talent regardless of background.")],
            items=[("Craft", "We insist on the fundamentals: drawing, material, typography, code, narrative."),
                   ("Critique", "We say what we see, kindly and clearly, and we expect the same in return."),
                   ("Public good", "Every programme includes a community or civic brief."),
                   ("Generosity", "Students, faculty and alumni teach each other.")]),
        Tab("Leadership", "leadership", lead="A small leadership team of designers, researchers and educators.",
            people=[
                (PORTRAIT_VC, "Dr. Meera Deshmukh", "Vice-Chancellor", "Design researcher and former dean; leads academic strategy and the institution's vision."),
                (PORTRAIT_DEAN1, "Prof. Arvind Rao", "Dean, Academic Affairs", "Product designer and educator; oversees the studio cycle, critique and curriculum review."),
                (PORTRAIT_DEAN2, "Dr. Leela Krishnan", "Dean, Student Life", "Psychologist and student advocate; leads wellbeing, clubs and the hostel community."),
                (PORTRAIT_REG, "Sunita Menon", "Registrar", "Administration, admissions operations and institutional partnerships.")],
            ctas=[("Contact the offices", "contact.html", "btn-outline-maroon")]),
        Tab("Campus & Facilities", "campus", figure=(CAMPUS, "Historic red-brick campus building at MPDU", "The Design District campus in Mumbai."),
            lead="A compact, walkable campus built around studios, a library and a courtyard that hosts everything from critiques to festivals.",
            facts=[("Studios & labs", "23+"), ("Library volumes", "38,000"), ("Screening theatre", "180 seats"), ("Hostels", "2 campuses")],
            items=[("The Athenaeum", "Library, archive and reading rooms open until midnight during critique weeks."),
                   ("Making spaces", "Model shop, print studio, textile lab, render farm and a rapid prototyping bay."),
                   ("Student commons", "Cafeteria, courtyard, wellness centre and the Design Collective store.")]),
        Tab("Accreditations", "accreditations", lead="Autonomy with accountability: MPDU is reviewed by national and international bodies.",
            facts=[("Status", "Autonomous institute"), ("Established", "2012"), ("Schools", "6"), ("Programs", "8+")],
            items=[("UGC-recognised", "Degree-granting autonomous design institute, recognised under the applicable national framework."),
                   ("NBA-accredited design programmes", "Accredited for B.Des programmes across all six departments."),
                   ("Member, Indian Design Council", "Signatory to the national design education charter."),
                   ("ISO 21001:2018", "Educational organisations management system certified."),
                   ("Athenaeum & Archive", "Member of the national library and preservation network.")]),
        Tab("Careers", "careers", lead="We hire people who love students, craft and the messy middle of making.",
            items=[("Assistant Professor, Interaction Design", "Full-time · Mumbai · portfolio and teaching demo required."),
                   ("Studio Technician, Textile Lab", "Full-time · Mumbai · garment and weaving equipment."),
                   ("Programme Coordinator, Admissions", "Full-time · Mumbai · counselling and events."),
                   ("Visiting Critic, Animation & Film", "Per-semester · Mumbai or remote · 6 critique sessions.")],
            ctas=[("Write to careers@mpdu.edu", "mailto:careers@mpdu.edu", "btn-gold"), ("Contact the office", "contact.html", "btn-outline-maroon")]),
    ]))

# ACADEMICS ──────────────────────────────────────────────────────────────────
PAGES.append(Page(
    file="academics.html", name="Academics", title="Academics",
    eyebrow="Learning at MPDU",
    heading='<span class="gold">Academics</span>',
    intro="Studio cycles, rigorous critique and an autonomous curriculum built with industry. Six schools, eight programmes, one shared making floor.",
    tabs=[
        Tab("Programs & Departments", "programs", lead="Eight full-time programmes across six schools, each built around four studio years.",
            items=[("B.Des Visual Communication", "Brand, editorial, type, photography and image-making."),
                   ("B.Des Product Design", "Furniture, objects, mobility, packaging and manufacturing."),
                   ("B.Des Interaction Design (UX/UI)", "Human behaviour, interfaces, service design and design systems."),
                   ("B.Des Animation & Film", "Story, stop-motion, 2D/3D animation, motion graphics and direction."),
                   ("B.Des Fashion Design", "Garment construction, textile futures, collections and retail."),
                   ("B.Des Interior & Spatial Design", "Interiors, exhibitions, set design and urban rooms."),
                   ("M.Des Design Innovation", "Two-year research-led master's for working designers."),
                   ("B.Voc Creative Technologies", "Applied digital making, fabrication and creative code.")],
            facts=[("Programs", "8+"), ("Duration", "4 years (B.Des)"), ("Credits", "180"), ("Intake", "270 seats")]),
        Tab("Curriculum", "curriculum", lead="One foundation year, then the studio cycle: each semester pairs a core studio with a technical lab and a critical seminar.",
            cards=[("Year 1", "Foundation", "Drawing, form, colour, material, typography, digital tools and critique fundamentals."),
                   ("Years 2–3", "Studio cycle", "Department studios with escalating briefs, an industry semester and a research methods module."),
                   ("Year 4", "Degree project", "A self-directed thesis, an industry internship and the Grad Show."),
                   ("All years", "Critique culture", "Weekly desk crits, public pin-ups and external jurors from practice.")],
            quote=("The critique here is equal parts brutal and kind — exactly what real products, and real careers, demand.", "Aarav Sharma, Alumni '23")),
        Tab("Faculty", "faculty", lead="Designers who still practise, researchers who publish, and alumni who come back to teach.",
            facts=[("Full-time faculty", "86"), ("Visiting critics", "40+"), ("Student–faculty ratio", "12:1"), ("PhD holders", "34%")],
            cards=[("Studio mentors", "Practice-led", "Every studio has a lead faculty member and a practising designer."),
                   ("Visiting critics", "Industry", "Critics from publishing, tech, fashion houses and film studios join each semester."),
                   ("Research fellows", "Inquiry", "Fellows work across the AI & Design Lab, Material Futures and the Archive.")]),
        Tab("Research", "research", lead="Research at MPDU is small, applied and open — made to be used by studios, archives and communities.",
            cards=[("AI & Design Lab", "Intelligence", "Human–AI collaboration, generative craft and supervised access for every department."),
                   ("Material Futures", "Sustainability", "Bio-materials, textile waste and low-carbon fabrication with local partners."),
                   ("Archive & Preservation", "Heritage", "Multispectral imaging and digital preservation of manuscripts with the Athenaeum."),
                   ("Inclusive Interactions", "Accessibility", "Assistive interfaces and public-space wayfinding co-designed with community groups.")],
            ctas=[("Research partnerships", "contact.html", "btn-outline-maroon")]),
        Tab("Placements", "placements", lead="A Training & Placement Cell mentored by industry leaders keeps the curriculum ahead of the curve.",
            facts=[("Placed", "92%"), ("Offers (2026)", "214"), ("Recruiters", "80+"), ("Highest package", "₹34 LPA")],
            items=[("Design & product studios", "Design leadership, UX and industrial design roles across Mumbai, Bengaluru and Delhi."),
                   ("Technology & finance", "Design systems, research and product design at global technology and finance firms."),
                   ("Fashion, media & film", "Collections, animation, art direction and editorial roles in India and abroad."),
                   ("Entrepreneurship", "12 alumni-founded studios hired from the 2026 graduating class.")],
            ctas=[("Meet the placement cell", "contact.html", "btn-gold")]),
        Tab("Scholarships", "scholarships", lead="We match talent with support: merit, need and practice-based awards are reviewed every cycle.",
            cards=[("Merit", "Design Excellence", "Up to 100% tuition for top portfolio and interview scores."),
                   ("Need", "Access Grant", "Up to 60% tuition, assessed on family income and documents."),
                   ("Practice", "Studio Fellowship", "A stipend plus a paid studio assistantship in years 3–4."),
                   ("Special", "Women in Making", "Mentorship and 40% tuition support for women in product and spatial design.")],
            ctas=[("See important dates", "admissions.html#dates", "btn-outline-maroon"), ("Apply now", "admissions.html#apply", "btn-gold")]),
    ]))

# DEPARTMENTS ───────────────────────────────────────────────────────────────
DEPTS = [
    ("Visual Communication", "42 Courses · B.Des · 4 Years", "420", "Brand Lab · Print Studio",
     "Advancing the frontiers of digital design and visual storytelling through world-class research and hands-on learning experiences.",
     "B.Des Visual Communication", "Brand, editorial, type, photography and image-making."),
    ("Product & Industrial", "28 Courses · B.Des · 4 Years", "260", "Model Shop · Rapid Prototyping",
     "Shaping the built environment with sustainable design principles and visionary product engineering concepts — from first sketch to working prototype.",
     "B.Des Product Design", "Furniture, objects, mobility, packaging and manufacturing."),
    ("Interaction Design", "38 Courses · B.Des · 4 Years", "310", "HCI Lab · Design Systems Studio",
     "Deepening our understanding of human behaviour, interfaces and communication to build a more thoughtful and connected world.",
     "B.Des Interaction Design (UX/UI)", "Human behaviour, interfaces, service design and design systems."),
    ("Animation, Film & Motion", "54 Courses · B.Des · 4 Years", "290", "Render Farm · Screening Theatre",
     "Solving complex global challenges with cutting-edge research, media craft and sustainable creative solutions — stories that move.",
     "B.Des Animation & Film", "Story, stop-motion, 2D/3D animation, motion graphics and direction."),
    ("Fashion & Textile", "31 Courses · B.Des · 4 Years", "190", "Garment Lab · Textile Archive",
     "Collections rooted in craft heritage, finished for global runways, retail and responsible fashion futures.",
     "B.Des Fashion Design", "Garment construction, textile futures, collections and retail."),
    ("Interior & Spatial", "26 Courses · B.Des · 4 Years", "130", "Material Library · Mock-up Bay",
     "Spaces that shape behaviour — homes, workplaces, exhibitions and cities designed around people, not plans.",
     "B.Des Interior & Spatial Design", "Interiors, exhibitions, set design and urban rooms."),
]
DEPT_TABS = []
for i, (name, meta, students, labs, desc, program, short) in enumerate(DEPTS, 1):
    DEPT_TABS.append(Tab(name, f"dept-{i:02d}", lead=desc,
        figure=(DEPT_IMG[name], f"{name} studio at MPDU", f"Department of {name}"),
        facts=[("Courses", meta.split(" · ")[0]), ("Students", students), ("Labs", labs), ("Program", program.replace("B.Des ", ""))],
        items=[("Program offered", program), ("What you'll make", short),
               ("Studio culture", "Weekly desk critiques, public pin-ups and an industry semester in year three."),
               ("Careers", "Design studios, agencies, product teams, film houses, fashion labels and independent practice.")],
        ctas=[("Apply to this department", "admissions.html#apply", "btn-gold"), ("Book a studio visit", "contact.html", "btn-outline-maroon")]))
DEPT_TABS.append(Tab("Design Foundations", "dept-07", lead="All first-year students share one foundation studio before choosing a department.",
    figure=(DEPT_IMG["Design Foundations"], "Foundation studio at MPDU", "Foundation year studio"),
    facts=[("Programs", "8+"), ("Foundation year", "Shared"), ("Next step", "Choose a department")],
    items=[("Form & drawing", "Observation, proportion, abstraction and visual notation."),
           ("Material & making", "Wood, paper, clay, textile and digital fabrication basics."),
           ("Type & image", "Typography fundamentals, photography and composition."),
           ("Code & systems", "Creative code, data literacy and interaction basics.")],
    ctas=[("Explore programs", "academics.html#programs", "btn-outline-maroon")]))
PAGES.append(Page(
    file="departments.html", name="Departments", title="Departments",
    eyebrow="Six Schools, One Making Floor",
    heading='Our <span class="gold">Departments</span>',
    intro="Six design schools plus a shared foundation year. Each department runs its own studios, labs and industry briefs.",
    tabs=DEPT_TABS))

# STUDENTS ──────────────────────────────────────────────────────────────────
PAGES.append(Page(
    file="students.html", name="Students", title="Students",
    eyebrow="Life at MPDU",
    heading='<span class="gold">Students</span>',
    intro="Clubs, gallery, voices and the services that keep 1,600+ students making, resting and showing up for each other.",
    tabs=[
        Tab("Campus Gallery", "gallery", lead="Eight frames from the courtyard, studios and exhibition halls.",
            gallery=[
                (U + "1562774053-701939374585?q=80&w=900&auto=format&fit=crop", "Historic red-brick university building", "The Athenaeum"),
                (STUDIO, "Students working in a design studio", "Design studios"),
                (FEST, "Students celebrating on campus lawn", "Spring fest"),
                (LIB, "Grand library reading room", "Central library"),
                (COMMONS, "Modern university learning commons interior", "Learning commons"),
                (EXHIBIT, "Exhibition event crowd", "Grad show"),
                (STUDENTS, "Students working together at a long table", "Design Konnect"),
                (GRAD, "Graduates throwing their caps at sunset", "Convocation day")],
            ctas=[("See the full gallery", "index.html#gallery", "btn-outline-maroon")]),
        Tab("Voices of MPDU", "voices", lead="Students and alumni on what the studios, the city and the critique culture actually feel like.",
            cards=[("Film · 12:45", "The Future of Archival Science", "Inside the Athenaeum with researchers pioneering digital preservation."),
                   ("Film · 08:20", "Design Tomorrow", "Six schools on one shared studio floor, co-creating with industry partners."),
                   ("Film · 15:10", "Global Perspectives", "Fourteen countries, three days and one courtyard at the cultural festival."),
                   ("Film · 10:05", "Inside the Studios", "The animation showcase: stop-motion, 2D and 3D thesis films.")],
            quote=("The screening theatre inside the Athenaeum was my first audience. Everything since has simply been a bigger room.", "Priya Nair, Animation '20"),
            ctas=[("Watch the films", "index.html#voices", "btn-gold")]),
        Tab("Clubs & Activities", "clubs", lead="Student-run, faculty-supported, and open to every department.",
            cards=[("Design Collective", "The Design Collective", "Runs the student store, open studios and the annual design market."),
                   ("Film Society", "Film Society", "Weekly screenings in the theatre plus an annual short-film challenge."),
                   ("Type Club", "Type Club", "Letterpress nights, walking tours and the campus zine."),
                   ("Material Lab", "Material Lab", "Open making sessions and a shared material library."),
                   ("Fashion Collective", "Fashion Collective", "Collection reviews, thrift swaps and the Grad Show backstage crew."),
                   ("Sports & Wellness", "Sports & Wellness", "Cricket, football, badminton, yoga and the annual inter-school cup.")]),
        Tab("Student Services", "services", lead="A small campus with a serious support system.",
            facts=[("Hostel", "2 campuses"), ("Library", "Open till midnight"), ("Counselling", "Free & confidential"), ("Health centre", "Mon–Sat")],
            items=[("Hostel & housing", "Two campuses, mess, warden support and a roommate-matching form."),
                   ("Counselling & wellbeing", "Free, confidential sessions with the student wellbeing team."),
                   ("Career services", "Portfolio reviews, mock interviews and the placement cell."),
                   ("Library & archive", "Borrowing, inter-library requests and quiet / group study rooms."),
                   ("Health centre", "First aid, doctor visits and partnerships with two city hospitals."),
                   ("Grievance cell", "Anonymous complaints reviewed by a student–faculty committee.")],
            ctas=[("Contact student services", "contact.html#grievances", "btn-outline-maroon")]),
    ]))

# ADMISSIONS ────────────────────────────────────────────────────────────────
APPLY_FORM = '''
      <div class="portal">
        <h3>Admissions Portal</h3>
        <p class="sub">Secure your place in the upcoming cohort.</p>
        <hr>
        <form id="admissionForm" novalidate>
          <div class="form-row">
            <label>First Name<input type="text" name="first" required autocomplete="given-name"></label>
            <label>Last Name<input type="text" name="last" required autocomplete="family-name"></label>
          </div>
          <label>Email Address<input type="email" name="email" required autocomplete="email"></label>
          <label>Program of Interest
            <select name="program" id="programSelect" required>
              <option value="">Select a program</option>
              <option>B.Des Visual Communication</option>
              <option>B.Des Product Design</option>
              <option>B.Des Fashion Design</option>
              <option>B.Des Animation & Film</option>
              <option>B.Des Interaction Design (UX/UI)</option>
              <option>B.Des Interior & Spatial Design</option>
              <option>M.Des Design Innovation</option>
              <option>B.Voc Creative Technologies</option>
            </select>
          </label>
          <label>Additional Information <span class="opt">(Optional)</span>
            <textarea name="message" rows="4" placeholder="Briefly describe your academic goals…"></textarea>
          </label>
          <p class="form-error" id="formError" role="alert"></p>
          <button class="enroll-btn" type="submit" aria-label="Enroll now"><span class="arr">→</span><span class="txt">ENROLL NOW</span></button>
        </form>
      </div>'''

SUCCESS_MODAL = '''
<!-- Success -->
<div class="overlay" id="successModal" role="dialog" aria-modal="true" aria-label="Application submitted" hidden>
  <div class="modal-card">
    <div class="success-icon">✓</div>
    <h3>Application Received</h3>
    <p id="successText"></p>
    <p class="success-ref" id="successRef"></p>
    <button class="btn btn-gold" id="successClose">Wonderful →</button>
  </div>
</div>'''

PAGES.append(Page(
    file="admissions.html", name="Admissions", title="Admissions",
    eyebrow="Join the 2026–27 Cohort",
    heading='<span class="gold">Admissions</span>',
    intro="Applications are open for the 2026–27 academic year. Apply online, review dates and fees, and meet the team on campus.",
    extra=SUCCESS_MODAL,
    tabs=[
        Tab("Apply Online", "apply", lead="Ten minutes, four fields, one honest portfolio later. Start here.",
            raw=APPLY_FORM),
        Tab("Scholarships", "scholarships", lead="Merit, need and practice awards reviewed every admissions cycle.",
            cards=[("Merit", "Design Excellence", "Up to 100% tuition for top portfolio and interview scores."),
                   ("Need", "Access Grant", "Up to 60% tuition, assessed on family income and documents."),
                   ("Practice", "Studio Fellowship", "A stipend plus a paid studio assistantship in years 3–4."),
                   ("Special", "Women in Making", "Mentorship and 40% tuition support for women in product and spatial design.")],
            table=(["Award", "Amount", "Who"],
                   [["Design Excellence", "100% tuition", "Top 5 portfolio scores"],
                    ["Access Grant", "Up to 60%", "Need assessed"],
                    ["Studio Fellowship", "Stipend + paid role", "Years 3–4, by critique"],
                    ["Women in Making", "40%", "Product & spatial cohorts"]])),
        Tab("Important Dates", "dates", lead="The 2026–27 cycle runs September to June. Portfolios are reviewed on a rolling basis.",
            table=(["Milestone", "Date", "Note"],
                   [["Application opens", "01 Sep 2026", "Online portal"],
                    ["Early portfolio deadline", "15 Dec 2026", "Priority scholarships"],
                    ["Regular application deadline", "20 Mar 2027", "All programmes"],
                    ["Interview & portfolio review", "01–15 Apr 2027", "On campus or online"],
                    ["Offers released", "30 Apr 2027", "Email + portal"],
                    ["Cohort begins", "15 Jul 2027", "Orientation week"]])),
        Tab("Fees & Eligibility", "fees", lead="One transparent fee, with scholarships that can bring it down to zero.",
            facts=[("Application fee", "₹1,200"), ("Annual tuition", "₹4.8 lakh"), ("Hostel (optional)", "₹1.6 lakh"), ("Scholarships", "Up to 100%")],
            table=(["Program", "Duration", "Eligibility"],
                   [["B.Des (all departments)", "4 years", "Class XII or equivalent, portfolio"],
                    ["M.Des Design Innovation", "2 years", "Bachelor's degree, 2+ years practice preferred"],
                    ["B.Voc Creative Technologies", "3 years", "Class XII, portfolio or work sample"],
                    ["International applicants", "Varies", "Equivalent qualification, English proficiency"]]),
            items=[("Portfolio", "8–10 works — sketches, photos, code, anything honest. No polish required."),
                   ("Statement", "One page on what you want to make and why."),
                   ("Interview", "A conversation, not an interrogation, for shortlisted applicants.")]),
        Tab("Admissions Steps", "steps", lead="Three steps, one conversation, seven working days to an offer.",
            items=[("01 · Apply online", "Tell us who you are and what you want to design. Takes under 10 minutes."),
                   ("02 · Portfolio review", "Share 8–10 works. We look for curiosity and honest making, not finish."),
                   ("03 · Interview & offer", "A conversation with faculty. Offers follow within seven working days.")],
            quote=("The admissions process was seamless, reflecting the high standards and thoughtful design of the entire university experience.", "Aarav Sharma, Alumni '23"),
            ctas=[("admissions@mpdu.edu", "mailto:admissions@mpdu.edu", "btn-outline-maroon"), ("Plan a campus visit", "contact.html", "btn-gold")]),
    ]))

# ALUMNI ────────────────────────────────────────────────────────────────────
PAGES.append(Page(
    file="alumni.html", name="Alumni", title="Alumni",
    eyebrow="25,000+ Alumni · 45+ Cities",
    heading='Distinguished <span class="gold">Alumni</span>',
    intro="A worldwide network of designers, founders, directors and researchers. Come back, give back, or find your next collaborator.",
    tabs=[
        Tab("Alumni Network", "network", lead="Every graduate is a member for life. Chapters meet across India and abroad.",
            facts=[("Alumni", "25,000+"), ("Cities", "45+"), ("Chapters", "12"), ("Companies", "600+")],
            cards=[("India", "Mumbai · Bengaluru · Delhi NCR", "The largest chapters, with monthly studio meets and portfolio nights."),
                   ("Asia-Pacific", "Singapore · Sydney", "Chapters for design and product leaders working across the region."),
                   ("Europe & UK", "London", "A growing chapter for alumni in brand, fashion and interaction design."),
                   ("Americas", "Washington D.C. · SF Bay", "Research, technology and design leadership across the Americas.")]),
        Tab("Spotlight", "spotlight", lead="Four alumni whose work shows the range of an MPDU education.",
            cards=[("Ananya Iyer", "CTO, Indian Tech Giant", "Class of 2018 · leads product design for millions of users and returns every year to judge the Grad Show."),
                   ("Rohan Malhotra", "Founder, Studio Malhotra", "Class of 2016 · a 60-person brand studio in Bengaluru, listed among India's top independents three years running."),
                   ("Priya Nair", "Animation Director, Global Streaming Studio", "Class of 2020 · directs series animation from Mumbai for a global audience."),
                   ("Arjun Kapoor", "Head of Product Design, FoodTech Platform", "Class of 2019 · designs experiences used by millions daily and mentors the Interaction cohort.")],
            quote=("I arrived wanting to draw. I left knowing how to build a business around drawing.", "Rohan Malhotra, Alumni '16")),
        Tab("Chapters", "chapters", lead="Chapters organise themselves around studios, cities and shared interests.",
            items=[("Mumbai", "The home chapter: quarterly campus events and the annual Alumni Day."),
                   ("Bengaluru", "Product, startup and studio meetups; the largest chapter outside Mumbai."),
                   ("Delhi NCR", "Brand, publishing and fashion alumni."),
                   ("Pune", "Monthly critique club with graduating students."),
                   ("Singapore", "Asia-Pacific product and design leaders."),
                   ("London", "UK and Europe chapter for alumni across studios and fashion houses."),
                   ("Washington D.C.", "Research, policy and technology alumni."),
                   ("Sydney", "Design and film alumni across Australia.")]),
        Tab("Mentorship", "mentorship", lead="One semester, one student, one honest conversation every two weeks.",
            cards=[("Mentor a student", "6 months", "Share portfolio feedback and career perspective with a 3rd- or 4th-year student."),
                   ("Critique guest", "One session", "Join a studio pin-up as an external juror."),
                   ("Hire a graduate", "Placement cell", "Post a role or come to the spring placement fair.")],
            ctas=[("Sign up to mentor", "mailto:alumni@mpdu.edu", "btn-gold")]),
        Tab("Events", "events", lead="Alumni Day, Grad Show openings, chapter meets and the annual design conference.",
            table=(["Event", "When", "Where"],
                   [["Alumni Day", "Every December", "Mumbai campus"],
                    ["Grad Show opening", "May 2027", "Athenaeum + studios"],
                    ["Bengaluru chapter meet", "Quarterly", "Bengaluru"],
                    ["London chapter evening", "Every spring", "London"],
                    ["Design conference", "August 2027", "Mumbai campus"]])),
        Tab("Give Back", "give-back", lead="Gifts fund scholarships, studios and the archive.",
            cards=[("Scholarship fund", "Direct student support", "Every rupee goes to a named scholarship; 140 students have received aid."),
                   ("Studio equipment", "Making", "Sponsor a lab bench, a printer or a plotter."),
                   ("Athenaeum archive", "Preservation", "Support the digitisation of manuscripts and student work.")],
            facts=[("Scholarships funded", "140"), ("Students supported", "1 in 8"), ("Giving years", "9")]),
        Tab("Careers Board", "careers-board", lead="Open roles from alumni studios and partner companies.",
            items=[("Senior Brand Designer", "Studio Malhotra · Bengaluru · 5+ years"),
                   ("Product Designer, Growth", "FoodTech Platform · Mumbai · 3+ years"),
                   ("Animation Director", "Global Streaming Studio · Mumbai · 8+ years"),
                   ("Design Researcher", "AI & Design Lab, MPDU · Mumbai · contract"),
                   ("Faculty, Interaction Design", "MPDU · Mumbai · full-time")],
            ctas=[("Post a role", "mailto:alumni@mpdu.edu", "btn-outline-maroon")]),
        Tab("Statistics", "statistics", lead="Where the network went after graduation.",
            facts=[("Employed in design", "92%"), ("Founders", "180+"), ("In 45+ cities", "Global"), ("Award winners", "15")],
            table=(["Sector", "Share"],
                   [["Design studios & agencies", "34%"],
                    ["Technology & product", "27%"],
                    ["Fashion, media & film", "18%"],
                    ["Entrepreneurship", "12%"],
                    ["Academia & research", "9%"]])),
        Tab("FAQ", "faq", lead="Short answers for alumni coming back to campus.",
            items=[("How do I get an alumni ID?", "Write to alumni@mpdu.edu with your graduation year and programme."),
                   ("Can I use the library?", "Yes — alumni can borrow up to three books and use reading rooms on weekdays."),
                   ("Can I hire students?", "Post a role on the careers board or contact the placement cell."),
                   ("How do I start a chapter?", "A group of five alumni plus a yearly activity plan is enough; the office will help."),
                   ("Where is Alumni Day held?", "On the Design District campus every December.")]),
    ]))

# NEWS ─────────────────────────────────────────────────────────────────────
PAGES.append(Page(
    file="news.html", name="News", title="News & Events",
    eyebrow="What's New",
    heading='Latest at <span class="gold">MPDU</span>',
    intro="Campus events, student achievements, workshops, research and institutional announcements — all in one feed.",
    tabs=[
        Tab("Latest", "latest", lead="The five most recent stories from around campus.",
            cards=[("Innovation · Feb 04, 2026", "The Future of AI in Education: MPDU's New AI Lab", "A groundbreaking facility opens its doors to redefine how design students learn, create and collaborate with intelligent tools."),
                   ("Research · Jan 28, 2026", "Deciphering Ancient Texts with New Imaging Tech", "Multispectral imaging at the Athenaeum is revealing lost secrets inside ancient manuscripts."),
                   ("Campus Life · Jan 20, 2026", "Annual Spring Festival Brings Global Cultures Together", "Thousands gathered in the courtyard for food, music, traditional dress and performance."),
                   ("Campus Life · Jan 12, 2026", "Grad Show 2026: Student Work Goes Global", "Final-year collections travel to partner galleries abroad after a record-breaking showcase."),
                   ("Placements · Jan 09, 2026", "Record Season: 214 Offers Before Final Semester", "Product and Interaction Design lead placements with a 92% placement rate.")]),
        Tab("Campus Events", "events", lead="Open studios, talks, festivals and the Grad Show.",
            table=(["Event", "Date", "Where"],
                   [["Open Studio Weekend", "18 Jan 2026", "All departments"],
                    ["Design Konnect", "07 Feb 2026", "Main courtyard"],
                    ["AI Lab open house", "04 Feb 2026", "AI & Design Lab"],
                    ["Spring Festival", "20 Jan 2026", "Main courtyard"],
                    ["Grad Show 2026", "08–12 May 2026", "Athenaeum + studios"],
                    ["Alumni Day", "12 Dec 2026", "Design District campus"]])),
        Tab("Student Stories", "student-stories", lead="What students are making, showing and winning.",
            cards=[("Winner · Animation", "Thesis film selected for an international student festival", "A stop-motion short by the Animation & Film department will screen abroad this spring."),
                   ("Exhibition", "Type Club publishes the campus zine", "Twelve students, one letterpress night a week, forty pages of letterforms."),
                   ("Placement", "Product design student bags a studio role before finals", "An industry-semester project turned into a full-time offer."),
                   ("Community", "Design Collective raises funds for a city reading room", "The student store donated its spring proceeds to a local library.")]),
        Tab("Research", "research", lead="Applied work from the labs, published openly where possible.",
            cards=[("AI & Design", "Supervised generative tools in the studio", "Guidelines for using AI in critique without flattening student voice."),
                   ("Material Futures", "A low-carbon bio-leather from textile waste", "A two-year collaboration with a local tannery, now in pilot."),
                   ("Archive", "Multispectral imaging of a 12th-century manuscript", "Recovered text and a public digital edition."),
                   ("Inclusive Interactions", "Wayfinding for a Mumbai hospital", "Co-designed with patients and staff over three months.")]),
        Tab("Press & Media", "press", lead="For interviews, visuals and faculty comment, write to press@mpdu.edu.",
            items=[("Press office", "press@mpdu.edu · Mon–Fri, 10 AM – 6 PM"),
                   ("Media kit", "Logos, campus photography and faculty bios available on request."),
                   ("Brand guidelines", "Please use the MPDU wordmark unmodified; a short guide is shared with the kit."),
                   ("Recent mentions", "Design education, placements and the AI Lab in national and design press.")]),
        Tab("Announcements", "announcements", lead="Official notices for students and staff.",
            items=[("Academic calendar 2026–27", "Published · revisions announced on the portal."),
                   ("Examination timetable, summer 2026", "Published · please check the student portal."),
                   ("Fees notice A.Y. 2026–27", "Published · scholarship adjustments appear on the fee page."),
                   ("Staff recruitment", "Open positions listed on the Careers tab of the About page."),
                   ("Hostel application", "The portal is open for the incoming cohort.")]),
        Tab("Exhibitions", "exhibitions", lead="Work on view on campus and in the city.",
            cards=[("Grad Show 2026", "Athenaeum + studios", "Final collections from all six departments, 8–12 May."),
                   ("Material Futures", "Learning Commons", "A year of bio-material experiments, on view through March."),
                   ("Type Club: Letterforms", "Central Library", "Student letterpress prints and a working press demo."),
                   ("City partnership", "Gallery District, Mumbai", "Ten alumni works in a group show curated by the department.")],
            figure=(EXHIBIT, "Exhibition opening at MPDU", "Grad Show opening, 2026")),
        Tab("Awards", "awards", lead="Recognition for the institution and the people in it.",
            facts=[("Best 10", "2026"), ("5★ campus", "Design"), ("Award winners", "15"), ("QS design", "Ranked")],
            items=[("2026 Best 10 University Awards", "A national design education recognition."),
                   ("National Design Excellence", "For the Foundation year's public-good studio."),
                   ("5★ Rated Design Campus", "Campus experience and student support."),
                   ("Global Design Leadership", "For placement and industry partnership.")]),
        Tab("Archive", "archive", lead="Browse by year.",
            table=(["Year", "Highlights"],
                   [["2026", "AI Lab, 214 offers, Grad Show goes global"],
                    ["2025", "Athenaeum digitisation begins; Material Futures pilot"],
                    ["2024", "Autonomous curriculum; six schools consolidated"],
                    ["2023", "Placement cell board founded; AI ethics seminar"],
                    ["2022", "Athenaeum & screening theatre open"]])),
        Tab("Newsletter", "newsletter", lead="One email every Sunday: campus stories, open calls and Grad Show invites.",
            raw='<div data-component="stay-bar"></div>'),
    ]))

# CONTACT ───────────────────────────────────────────────────────────────────
PAGES.append(Page(
    file="contact.html", name="Contact Us", title="Contact Us",
    eyebrow="We're Here to Help",
    heading='Contact <span class="gold">Us</span>',
    intro="Admissions, placements, departments, grievances or a campus visit — the right desk for every question.",
    tabs=[
        Tab("Admissions Office", "admissions-office", lead="Counselling, portfolio questions and application support.",
            facts=[("Phone", "+91 22-4719 4000"), ("Email", "admissions@mpdu.edu"), ("Hours", "Mon–Sat · 9 AM – 6 PM"), ("Portfolio reviews", "Every Saturday, 10 AM – 1 PM")],
            items=[("Book a counselling call", "Phone or email; same-week slots are usually available."),
                   ("Campus tour", "Walk-ins welcome during office hours; Saturdays run a guided tour."),
                   ("International applicants", "Write with your country and qualification for a time-zone-friendly call.")]),
        Tab("Placement Cell", "placement-cell", lead="The Training & Placement Officer, for recruiters and graduating students.",
            facts=[("Phones", "+91 22-4719 4045 / 4020"), ("Email", "tpo@mpdu.edu"), ("Hours", "Mon–Fri · 10 AM – 5 PM"), ("Placement rate", "92%")],
            items=[("Recruiters", "Post a role and the team will arrange portfolio shortlists and interview rooms."),
                   ("Students", "Portfolio reviews, mock interviews and the spring placement fair."),
                   ("Internships", "Industry-semester partnerships across Mumbai, Bengaluru and Delhi.")]),
        Tab("Campus Address", "campus-address", lead="In the heart of Mumbai's Design District.",
            facts=[("Address", ADDRESS), ("Landmark", "Knowledge Park"), ("Library hours", "Till midnight in critique weeks"), ("Open to visitors", "Mon–Sat")],
            figure=(CAMPUS, "MPDU campus building in Mumbai", "The Design District campus"),
            items=[("Getting here", "Suburban rail to the Design District station, then a 10-minute walk."),
                   ("Airport", "Approximately 45–60 minutes by taxi from Mumbai airport."),
                   ("Parking", "Limited on campus; public parking at Knowledge Park.")]),
        Tab("Helpline", "helpline", lead="General questions and the main switchboard.",
            facts=[("Main phone", PHONE), ("Admissions helpline", "+91 98765 43210"), ("General email", EMAIL), ("Emergency security", "+91 22-4719 4111")],
            items=[("Admissions", "admissions@mpdu.edu"),
                   ("Placements", "tpo@mpdu.edu"),
                   ("Press", "press@mpdu.edu"),
                   ("Alumni", "alumni@mpdu.edu")]),
        Tab("Department Directory", "directory", lead="Write directly to a department office.",
            items=[("Visual Communication", "visual@mpdu.edu · Brand Lab"),
                   ("Product & Industrial Design", "product@mpdu.edu · Model Shop"),
                   ("Interaction Design (UX/UI)", "interaction@mpdu.edu · HCI Lab"),
                   ("Animation, Film & Motion", "film@mpdu.edu · Screening Theatre"),
                   ("Fashion & Textile Design", "fashion@mpdu.edu · Garment Lab"),
                   ("Interior & Spatial Design", "spatial@mpdu.edu · Material Library"),
                   ("Design Foundations", "foundation@mpdu.edu · Foundation Studio")]),
        Tab("Grievances", "grievances", lead="Complaints can be anonymous and are reviewed by a student–faculty committee.",
            items=[("Academic grievance", "Grades, studio conduct or curriculum concerns."),
                   ("Harassment & discrimination", "The internal committee can be reached directly at ic@mpdu.edu; reports may be anonymous."),
                   ("Facilities & hostels", "Housing, maintenance, food or safety."),
                   ("Accessibility", "Requests for accommodations during a course or examination.")],
            facts=[("Email", "grievances@mpdu.edu"), ("Anonymous form", "Available on the student portal"), ("Response time", "7 working days"), ("Internal Committee", "ic@mpdu.edu")]),
        Tab("Media & Press", "media", lead="Faculty comment, interviews and high-resolution visuals.",
            facts=[("Press office", "press@mpdu.edu"), ("Phone", PHONE), ("Media kit", "On request"), ("Faculty comment", "Design, AI, fashion, film")],
            items=[("Interviews", "With the Vice-Chancellor, deans or department heads."),
                   ("Visuals", "Campus photography and the MPDU wordmark in the media kit."),
                   ("Visits", "Journalists are welcome for studio days and the Grad Show.")]),
        Tab("Visiting Campus", "visit", lead="Come for a Saturday portfolio review or the open studio weekend.",
            items=[("Book a visit", "Email admissions@mpdu.edu with two preferred dates."),
                   ("What to bring", "Your portfolio, a notebook, and questions."),
                   ("Where to go", "The Admissions Office in the main building, Ground floor."),
                   ("Open Studio Weekend", "18 January 2026 · all departments · free entry.")],
            ctas=[("Email admissions", "mailto:admissions@mpdu.edu", "btn-gold"), ("See important dates", "admissions.html#dates", "btn-outline-maroon")]),
    ]))


# ── build ───────────────────────────────────────────────────────────────────
def main():
    icon = re.search(r'<link rel="icon"[^>]+>', INDEX.read_text()).group(0)
    for page in PAGES:
        html = render_page(page, icon)
        (ROOT / page.file).write_text(html)
        mode = "sidebar" if len(page.tabs) > 8 else "pill"
        print(f"✓ {page.file:<18} {len(page.tabs):>2} tabs  default: {mode}")


if __name__ == "__main__":
    main()
