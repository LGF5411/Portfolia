import re
#!/usr/bin/env python3
"""Texts of the portfolio and the build of version 5. Run from the site root:  python3 tools/build.py  -> v5/ (noindex)
The main site at the root is Liquid (tools/build_flow.py), built from these same texts: after a text change run both."""
import os, html, shutil

LINKEDIN = "https://www.linkedin.com/in/andrii-shnayder-a15bb8440/"
EMAIL = "andruve09s@gmail.com"   # put the address here and rebuild; while empty, no e-mail is shown anywhere

ICONS = {
 'arrow':'<path d="M5 12h14M13 6l6 6-6 6"/>', 'back':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 'ext':'<path d="M7 17 17 7M9 7h8v8"/>', 'user':'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',
 'cal':'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
 'tool':'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3L15 12l-3-3z"/>',
 'pulse':'<path d="M3 12h4l2-6 4 12 2-6h6"/>', 'globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.800 0 18M12 3c-3 3.200-3 14.800 0 18"/>',
 'screen':'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', 'check':'<path d="M5 12.5l4.500 4.500L19 7.500"/>',
 'pin':'<path d="M12 21s-6-5.300-6-10a6 6 0 1 1 12 0c0 4.700-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
 'in':'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2 2 0 0 1 4 0v3"/>',
 'mail':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>', 'flag':'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 'box':'<path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>', 'chat':'<path d="M5 5h14v10H9l-4 4z"/>',
 'note':'<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
 'phone':'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', 'print':'<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6"/>',
 'eye':'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.500"/>',
 'bot':'<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
 'radio':'<path d="M4.900 19.100C1 15.200 1 8.800 4.900 4.900M7.800 16.200c-2.300-2.300-2.300-6.100 0-8.500M16.200 7.800c2.300 2.300 2.300 6.100 0 8.500M19.100 4.900C23 8.800 23 15.100 19.100 19"/><circle cx="12" cy="12" r="2"/>',
 'cloud':'<path d="M17.500 19H9a7 7 0 1 1 6.710-9h1.790a4.500 4.500 0 1 1 0 9z"/>',
 'userx':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
 'zoom':'<path d="M15 3h6v6M21 3l-7 7M3 21l7-7M9 21H3v-6"/>',
}
def ico(n): return f'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>'
def ext(href, text, cls="go"):
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener">{text}{ico("ext")}<span class="sr"> (opens in a new tab)</span></a>'

def vid(R, src, cls="wide", extra="", alt=""):
    return (f'<div class="frame {cls}"{extra}><video data-auto muted loop playsinline preload="none" '
            f'poster="{R}assets/work/{src}.jpg" aria-label="{alt}"><source src="{R}assets/work/{src}.mp4" type="video/mp4"></video></div>')
def img(R, src, alt, cls="wide", extra="", w=1920, h=1200):
    return f'<div class="frame {cls}"{extra}><img src="{R}assets/work/{src}.webp" alt="{alt}" width="{w}" height="{h}" loading="lazy" decoding="async"></div>'

OUT = 'v5'   # version 5 is kept for comparison; the root belongs to Liquid since 2026-12-03

def page(R, path, title, desc, body, tone="", current=""):
    t = f' data-tone="{tone}"' if tone else ''
    cur = lambda k: ' aria-current="page"' if current == k else ''
    mail = f'<a class="go" href="mailto:{EMAIL}">{ico("mail")}{EMAIL}</a>' if EMAIL else ''
    doc = f'''<!doctype html>
<html lang="en"{t}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://lgf5411.github.io/Portfolia/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{R}favicon.svg" type="image/svg+xml">
<link rel="preload" href="{R}assets/fonts/schibsted-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{R}assets/fonts/newsreader-latin-wght-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{R}assets/css/site.css">
<script>(function(d){{d.classList.add('js');var m=null;try{{m=localStorage.getItem('motion')}}catch(e){{}}if(m==='off'||(m!=='on'&&matchMedia('(prefers-reduced-motion: reduce)').matches))d.classList.add('calm')}})(document.documentElement)</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="me" href="{R}index.html">Andrii Shnayder</a>
  <nav aria-label="Main"><button class="motion motion--top" type="button" data-motion hidden></button><a href="{R}index.html#work"{cur('work')}>Work</a><a href="{R}about/index.html"{cur('about')}>About</a>{ext(LINKEDIN, "LinkedIn", "")}</nav>
</div></header>
<main id="main">
{body}
</main>
<footer class="foot"><div class="wrap">
  <div class="say">
    <p class="q">Have a question your product should answer better?</p>
    <p class="lead">I am looking for a junior product designer (UX/UI) role or an internship. In Tallinn or remote, available now.</p>
    <div class="links">{ext(LINKEDIN, ico("in") + "Write to me on LinkedIn", "go fill")}{mail}<a class="go" href="{R}cv.pdf">CV (PDF)</a></div>
  </div>
  <div class="legal">
    <p>The Bolt, Tallink, Organic Shop and Mänguarvutid.ee projects are independent concepts, not affiliated with or endorsed by those companies.</p>
    <p><button class="motion" type="button" data-motion></button></p>
    <p>© 2026 Andrii Shnayder · Tallinn</p>
  </div>
</div></footer>
<script src="{R}assets/js/site.js" defer></script>
</body>
</html>
'''
    # links between version 5 pages stay inside v5/; files (assets, CV, icon) come from the site root
    doc = re.sub(r'((?:src|href|poster|content|data-v|data-i)=")((?:\.\./)*)(assets/|cv\.pdf|favicon\.svg)', lambda m: m[1] + '../' + m[2] + m[3], doc)
    dest = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, 'w', encoding='utf8').write(doc)

# ------------------------------------------------------------------ projects
P = [
 dict(slug='lobby', tone='lobby', n='01', name='Lobby', kind='My own product · Windows app, browser and phone',
      q='“Can we talk and still hear the same track?”',
      a='A voice app for playing with friends. Everyone hears the same music, and it steps back the moment someone speaks.',
      meta=[('user','Idea, product decisions, UX and UI'),('pulse','Version 0.20.1, in testing with friends since November 2026'),('globe','7 interface languages')]),
 dict(slug='bolt', tone='bolt', n='02', name='Answers before the app', kind='bolt.eu redesign · unofficial concept',
      q='“What will my airport ride cost?”',
      a='Four public pages of bolt.eu, rebuilt so each one answers the visitor’s question first and then opens the app with the trip already filled in.',
      meta=[('user','Solo: content audit, UX, UI, coded prototype'),('screen','4 product pages and a launch page'),('flag','Independent concept, October 2026')]),
 dict(slug='tallink', tone='tallink', n='03', name='Pane detsember pausile', kind='Tallink Christmas campaign · unofficial concept',
      q='“Can December wait for a day?”',
      a='One idea carried through a landing page, a 15-second film, seven banner formats, print and a newsletter, in Estonian and English.',
      meta=[('user','Solo: idea, copy, design, production'),('print','Web, video, banners, A3 poster, A5 flyer, e-mail'),('flag','Independent concept, November 2026')]),
 dict(slug='pilk', tone='pilk', n='04', name='Pilk', kind='My own banner studio · live site in three languages',
      q='“Will it still read at 320 × 50?”',
      a='A small studio that sells one thing: a banner idea delivered in every size an ad platform asks for. The first screen shows it happening.',
      meta=[('box','26 sizes from one idea'),('chat','English, Estonian, Russian'),('pulse','Live, taking first requests')]),
]
P2 = [
 dict(slug='cosmetics', tone='cosmetics', n='05', name='Organic Shop', kind='Cosmetics store redesign · unofficial concept',
      q='“Which of two hundred jars is mine?”',
      a='A natural-cosmetics brand with ninety-six similar jars: a dessert-menu site where every page does one job, and a working Shopify theme for the real store.',
      meta=[('box','E-commerce · 107-page concept site and a Shopify theme')]),
 dict(slug='manguarvutid', tone='mangu', n='06', name='Tähekaart', kind='Mänguarvutid.ee redesign · unofficial concept',
      q='“Which PC will run my game?”',
      a='A gaming-PC shop where you pick a game, a screen and a frame rate, and the cheapest computer that manages it steps forward.',
      meta=[('screen','E-commerce · picker, catalogue as a map, configurator')]),
 dict(slug='restart', tone='restart', n='07', name='Restart', kind='Laptop repair service · study project',
      q='“My laptop is broken. What now?”',
      a='A repair service that names the one price it can honestly promise, and tells you what happens after you press the button.',
      meta=[('tool','Service booking · Figma to a working site')]),
]
# Minu vahetus is parked until it is ready (owner, 2026-11-27). To bring it back: add VAHETUS to P and set SHOW_VAHETUS = True.
VAHETUS = dict(slug='minu-vahetus', tone='vahetus', n='04', name='Minu vahetus', kind='Shift schedule for shop staff · concept',
      q='“When do I work tomorrow, and what will I be doing?”',
      a='The paper schedule and the task card on the back-room wall, moved to the phone. It comes from my own job in a supermarket.',
      meta=[('user','Solo: problem from my own workplace, UX, UI, prototype'),('phone','Clickable prototype, Estonian and Russian'),('flag','Concept with sample data, November 2026')])
SHOW_VAHETUS = False
ALL = P + P2 + ([VAHETUS] if SHOW_VAHETUS else [])
BY = {p['slug']: p for p in ALL}

def home_media(R, p):
    s = p['slug']
    if s == 'lobby':
        inner = img(R, 'lobby/day', 'Lobby call screen by day: friends in a pixel forest, a track playing in the header', w=1920, h=1200)
    elif s == 'bolt':
        inner = '<div class="duo">' + vid(R, 'bolt/rides', alt='Bolt Rides page concept: a fare range for the visitor’s own route') + vid(R, 'bolt/phone', 'phone', ' data-par="46"', 'The same concept on a phone') + '</div>'
    elif s == 'tallink':
        inner = '<div class="duo">' + img(R, 'tallink/landing', 'Campaign landing page: a ferry at night whose lights reflect on the sea as a pause sign', w=1440, h=900) + vid(R, 'tallink/paus-916', 'phone', ' data-par="46"', 'The 15-second campaign film in vertical format') + '</div>'
    elif s == 'cosmetics':
        inner = '<div class="duo">' + img(R, 'cosmetics/os-flavour-card', 'Organic Shop concept: “Pick your flavour”, six scrub scents as the menu', w=1440, h=900) + img(R, 'cosmetics/os-pdp-m', 'The product page on a phone', 'phone', ' data-par="46"', w=390, h=844) + '</div>'
    elif s == 'manguarvutid':
        inner = '<div class="duo">' + vid(R, 'manguarvutid/picker', alt='Mänguarvutid concept: choosing games, resolution and frame rate changes the recommended PC') + img(R, 'manguarvutid/m', 'The picker on a phone', 'phone', ' data-par="46"', w=780, h=1688) + '</div>'
    elif s == 'restart':
        inner = img(R, 'restart/hero', 'Restart: “If your laptop is broken, we can help you”, with one button to book diagnostics', w=1440, h=900)
    elif s == 'pilk':
        inner = '<div class="duo">' + vid(R, 'pilk/morph', alt='Pilk home page: one banner changes shape through six formats as the page scrolls, then spreads into all 26 sizes') + img(R, 'pilk/m', 'The same page on a phone', 'phone', ' data-par="46"', w=780, h=1688) + '</div>'
    else:
        inner = '<div class="duo left">' + img(R, 'minu-vahetus/manager-d', 'Manager view: who has seen the schedule, pending requests, sick notes') + vid(R, 'minu-vahetus/flow', 'phone', ' data-par="46"', 'Worker view on a phone: confirming the week and asking for a day off') + '</div>'
    return f'<a class="media" href="{R}work/{s}/index.html" data-cursor="Open case" data-r="media" aria-label="Open the {p["name"]} case">{inner}</a>'

HOME = {
 'lobby': ('voice app', 'Voice chat where friends hear the same music', 'The idea, the call and music scenarios, the UI canvases, every product decision. Code written with Claude.', 'Version 0.20.1 on Windows, in the browser and on a phone. In testing with friends.'),
 'bolt': ('website concept', 'Website concept: see the price of a ride before installing the app', 'The audit of eight pages, the concept, direction and sign-off of the prototype. Code written with Claude.', 'Independent concept. Not tested with users.'),
 'tallink': ('campaign', 'Christmas campaign concept: landing page, film, banners, print', 'The idea, the choices, final copy in Estonian and English. Production with Claude.', 'Independent concept. Prices and dates are samples.'),
 'pilk': ('banner studio', 'My own banner studio: one idea delivered in 26 sizes', 'The business, the offer, the prices, sign-off on every page. Design and code with Claude.', 'Live, taking first requests.'),
 'cosmetics': ('online store', 'Cosmetics store redesign: a dessert menu of scrubs, one page per job', 'The review of the live store, the concept, sign-off on every page. Site and theme code with Claude.', 'Concept site online and a working Shopify theme. Not tested with shoppers.'),
 'manguarvutid': ('gaming-PC store', 'Gaming-PC store redesign: pick a game, get a PC', 'The first-screen sketch and the decisions. Theme code with Claude.', 'Working theme with sample data. Not tested.'),
 'restart': ('repair service', 'Laptop repair service: booking built around one price', 'The flow and the Figma design, by hand. Built as a site with Claude.', 'Study project.'),
}
CARD = {
 'lobby': ('v', 'lobby/call', 'Lobby call screen: four friends in a pixel forest at night'),
 'bolt': ('v', 'bolt/rides', 'Bolt Rides page concept: a fare range for the visitor’s own route'),
 'tallink': ('i', 'tallink/landing', 'Campaign landing page: a ferry at night whose lights read as a pause sign'),
 'pilk': ('v', 'pilk/morph', 'Pilk home page: one banner changes shape through six formats'),
 'cosmetics': ('i', 'cosmetics/os-flavour-card', 'Organic Shop concept: “Pick your flavour”, six scrub scents as the menu, with Add to bag'),
 'manguarvutid': ('v', 'manguarvutid/picker', 'Gaming-PC store concept: choosing a game changes the recommended PC'),
 'restart': ('i', 'restart/hero', 'Restart: one button to book diagnostics'),
}
TITLE = {'bolt': 'Bolt', 'tallink': 'Tallink', 'manguarvutid': 'Mänguarvutid.ee'}
VARIANTS = {
 '': dict(key=['lobby', 'bolt'], rest=['tallink', 'pilk', 'cosmetics', 'manguarvutid', 'restart'], cap='On screen: Lobby, a voice app (video), and the bolt.eu concept (phone).'),
 'shop': dict(key=['manguarvutid', 'cosmetics'], rest=['lobby', 'bolt', 'pilk', 'tallink', 'restart'], cap='On screen: a gaming-PC store concept (video) and an Organic Shop product page (phone).'),
 'beauty': dict(key=['cosmetics', 'tallink'], rest=['manguarvutid', 'pilk', 'lobby', 'bolt', 'restart'], cap='On screen: the Organic Shop concept, choosing a scrub by scent, and the product page.'),
}

def card_media(R, slug):
    k, src, alt = CARD[slug]
    return vid(R, src, alt=alt) if k == 'v' else img(R, src, alt, w=1440, h=900)

GLOW = {'lobby': '#6C7BFF', 'bolt': '#2FCB80', 'tallink': '#3D63C9', 'pilk': '#C552C9', 'cosmetics': '#FFB25A', 'manguarvutid': '#8090FF', 'restart': '#9DB3CE'}

def reel(R, order):
    out = ''
    for n, s in enumerate(order):
        k, src, alt = CARD[s]; tag, what, part, status = HOME[s]; name = TITLE.get(s, BY[s]['name'])
        if k == 'v':
            m = f'<video muted loop playsinline preload="{"auto" if n == 0 else "none"}" poster="{R}assets/work/{src}.jpg" aria-label="{alt}"><source src="{R}assets/work/{src}.mp4" type="video/mp4"></video>'
        else:
            m = f'<img src="{R}assets/work/{src}.webp" alt="{alt}" width="1440" height="900"{"" if n == 0 else " loading=\"lazy\""}>'
        out += f'<a class="slide{" on" if n == 0 else ""}" href="{R}work/{s}/index.html" data-glow="{GLOW[s]}" data-name="{name}" data-what="{what}" data-cursor="{name}" aria-label="Open the {name} case"{"" if n == 0 else " tabindex=\"-1\""}><div class="frame wide">{m}</div></a>'
    s0 = order[0]
    return (f'<div class="rel reelbox" data-reel style="--glow:{GLOW[s0]}"><i class="glow" aria-hidden="true"></i><div class="slides">{out}</div></div>'
            f'<p class="reelcap"><b>{TITLE.get(s0, BY[s0]["name"])}</b><span>{HOME[s0][1]}</span><a href="{R}work/{s0}/index.html">Open the case{ico("arrow")}</a></p>')

def hero_stage(R, variant):
    a = lambda slug, inner: f'<a href="{R}work/{slug}/index.html" data-cursor="{BY[slug]["name"]}" aria-label="Open the {BY[slug]["name"]} case">{inner}</a>'
    if variant == 'shop':
        return a('manguarvutid', card_media(R, 'manguarvutid')) + a('cosmetics', img(R, 'cosmetics/os-pdp-m', 'Organic Shop product page on a phone', 'phone', w=390, h=844))
    if variant == 'beauty':
        return a('cosmetics', card_media(R, 'cosmetics')) + a('cosmetics', img(R, 'cosmetics/os-pdp-m', 'The product page on a phone', 'phone', w=390, h=844))
    return a('lobby', card_media(R, 'lobby')) + a('bolt', vid(R, 'bolt/phone', 'phone', '', 'The bolt.eu concept on a phone'))

def build_home(variant=''):
    R = '../' if variant else ''
    V = VARIANTS[variant]
    order = V['key'] + V['rest']
    idx = ''.join(f'<li><a href="{R}work/{s}/index.html" data-reel-tab{" class=\"on\"" if n == 0 else ""}><b>{TITLE.get(s, BY[s]["name"])}</b><span>{HOME[s][0]}</span></a></li>' for n, s in enumerate(order))
    rows = ''
    for n, s in enumerate(V['key']):
        p = BY[s]; tag, what, part, status = HOME[s]; part = ROLE[s][0]
        rows += f'''
<section class="proj" id="{s}" data-tone-zone="{p['tone']}"><div class="wrap">
  <div class="txt">
    <p class="kicker" data-r><i>Start here</i><b>{n + 1} of 2</b></p>
    <h2 class="pname" data-r style="--i:1">{TITLE.get(s, p['name'])}</h2>
    <p class="pwhat" data-r style="--i:1">{what}</p>
    <dl class="pfacts" data-r style="--i:2"><div>{ico('user')}<dt>My part</dt><dd>{part}</dd></div><div>{ico('pulse')}<dt>Status</dt><dd>{status}</dd></div></dl>
    <a class="go fill" data-r style="--i:3" href="{R}work/{s}/index.html">Open the case{ico('arrow')}</a>
  </div>
  {home_media(R, p)}
</div></section>'''
    more = ''
    for i, s in enumerate(V['rest']):
        p = BY[s]; tag, what, part, status = HOME[s]; part = ROLE[s][0]
        more += f'''<a class="mcard" id="{s}" href="{R}work/{s}/index.html" data-cursor="Open case" data-r style="--i:{i % 3}">
  {card_media(R, s)}
  <span class="pn"><b>{TITLE.get(s, p['name'])}</b></span>
  <span class="a">{what}</span>
  <span class="m">{ico('user')}<span>{part}</span></span>
  <span class="m">{ico('pulse')}<span>{status}</span></span>
</a>'''
    body = f'''
<section class="wrap hero">
  <div class="say">
    <p class="kicker" data-r>{ico('pin')}Junior Product Designer (UX/UI) · Tallinn</p>
    <h1 data-r style="--i:1">I designed Lobby, a voice app my friends and I talk in. I design interfaces for apps and websites and test them as working prototypes.</h1>
    <p class="lead" data-r style="--i:2">Looking for a junior position or an internship, in Tallinn or remote. Seven projects play on the screen; two to start with are right below.</p>
    <div class="links" data-r style="--i:3"><a class="go fill" href="#work">See the two projects{ico('arrow')}</a>{ext(LINKEDIN, "LinkedIn", "go")}<a class="go" href="mailto:{EMAIL}">Email</a><a class="go" href="{R}cv.pdf">CV{ico('arrow')}</a></div>
    <p class="facts-line" data-r style="--i:4"><span><i class="dot"></i>Available now</span><span>{ico('globe')}Estonian, English, Ukrainian, Russian</span></p>
  </div>
  <div class="stage" data-r="media" style="--i:2">
    {reel(R, order)}
  </div>
  <nav class="index" aria-label="Projects, shown one after another on the screen above"><ol>{idx}</ol></nav>
</section>
<span id="work"></span>
{rows}
<section class="more" data-tone-zone="base"><div class="wrap">
  <div class="head">
    <p class="kicker" data-r>{ico('box')}More work</p>
    <h2 data-r style="--i:1">Five more projects, in the same format: what it is, my part, where it stands.</h2>
  </div>
  <div class="mgrid">{more}</div>
</div></section>
'''
    page(R, (variant + '/' if variant else '') + 'index.html', 'Andrii Shnayder · junior product designer (UX/UI), Tallinn',
         'Junior product designer (UX/UI) in Tallinn. I design app and website interfaces and build clickable prototypes with AI. Start with two projects: Lobby, a voice app, and a bolt.eu concept.', body, current='work')

# ------------------------------------------------------------------ case pages
def sec(n, label, inner):
    return f'<section class="sec"><div class="wrap"><p class="label" data-r><i>{n}</i>{label}</p>{inner}</div></section>'
def body_(h, *ps):
    return '<div class="body" data-r>' + f'<h2>{h}</h2>' + ''.join(f'<p>{p}</p>' if not p.startswith('<p') else p for p in ps) + '</div>'
def steps(items):
    return '<ol class="steps">' + ''.join(f'<li data-r style="--i:{i%2}"><span class="n">{i+1}</span><h3>{h}</h3><p>{t}</p></li>' for i, (h, t) in enumerate(items)) + '</ol>'
def nums(items):
    return '<ul class="nums">' + ''.join(f'<li data-r style="--i:{i}"><b>{ico(ic)}{v}</b><span>{t}</span></li>' for i, (ic, v, t) in enumerate(items)) + '</ul>'
def nos(items):
    return '<ul class="nos">' + ''.join(f'<li data-r style="--i:{i%2}">{ico(ic)}<h3>{h}</h3><p>{t}</p></li>' for i, (ic, h, t) in enumerate(items)) + '</ul>'
def zoom_hint():
    return f'<p class="zh">{ico("zoom")}<span class="f">Click a screen to open it full size.</span><span class="c">Tap a screen to open it full size.</span></p>'
def fig(inner, cap, cls="full"):
    return f'<figure class="{cls}" data-r="media">{inner}<figcaption>{cap}</figcaption></figure>' if cls else f'<figure data-r="media">{inner}<figcaption>{cap}</figcaption></figure>'

ROLE = {
 'lobby': ('Product concept, call and music scenarios, UI design, testing with friends.', 'Built with AI-assisted coding using Claude.'),
 'bolt': ('UX audit of eight pages, page structure and content, visual direction in Bolt’s style, prototype review.', 'Prototype built with AI-assisted coding using Claude.'),
 'tallink': ('Campaign idea, offer structure, copy in Estonian and English, art direction across formats.', 'Landing page, film and print files produced with AI-assisted tools (Claude).'),
 'pilk': ('Business model, service offer and pricing, page briefs, review of every page.', 'Brand, design and code developed with Claude.'),
 'cosmetics': ('UX review of the live store, the dessert-menu concept, page structure, sign-off on every page.', 'Concept site and Shopify theme built with AI-assisted coding using Claude.'),
 'manguarvutid': ('First-screen sketch, picker logic, catalogue and product-page structure, success metrics.', 'Shopify theme built with AI-assisted coding using Claude.'),
 'restart': ('User flow, interface copy and UI design in Figma.', 'Built as a working site with AI-assisted coding using Claude.'),
}
LEADS = {
 'lobby': 'A voice app for playing with friends: everyone hears the same music, and it steps back the moment someone speaks.',
 'bolt': 'Every question a first-time visitor brings to bolt.eu ends in the same QR code. I redesigned four pages in Bolt’s own style so that each one answers first.',
 'tallink': 'A Christmas campaign concept for Tallink. December is noise, and a ferry is the one place where it cannot reach you for a day.',
 'pilk': 'A small banner studio I am starting in Tallinn. Its site has to prove in one scroll that one idea survives every ad size.',
 'cosmetics': 'A redesign concept for Organic Shop, natural cosmetics from Tallinn: a dessert-menu site where every page does one job, and a working Shopify theme for the real store.',
 'manguarvutid': 'A redesign concept for a gaming-PC shop in Tallinn: say what you play, and the shop does the comparing.',
 'restart': 'A laptop repair service designed for a UX course. The real task was removing the fear of an open-ended bill.',
}
def compare(R, a, b, la, lb, alt_a, alt_b):
    return (f'<div class="cmp" data-cmp style="--p:50%"><div class="frame wide">'
            f'<img src="{R}assets/work/{b}.webp" alt="{alt_b}" width="1600" height="1000" loading="lazy">'
            f'<div class="cmp-a"><img src="{R}assets/work/{a}.webp" alt="{alt_a}" width="1600" height="1000" loading="lazy"></div>'
            f'<i class="bar" aria-hidden="true"></i><span class="lbl l">{la}</span><span class="lbl r">{lb}</span>'
            f'<input type="range" min="0" max="100" value="50" aria-label="Drag to compare {la} and {lb}"></div></div>')

def proof(R, slug):
    if slug != 'bolt': return ''
    return sec('→', 'Proof: one decision, start to finish', f'''<div class="body" data-r><h2>I built version 1, saw what was wrong with it, and rebuilt it.</h2>
  <ul class="rows why">
    <li>{ico('eye')}<span><b>What I saw.</b> Version 1 answered the visitor’s question, but it looked like the app, not like bolt.eu.</span></li>
    <li>{ico('tool')}<span><b>What I changed.</b> Bolt’s own header, page order and photography came back. The map moved lower, to where a visitor is ready to compare.</span></li>
    <li>{ico('flag')}<span><b>What I kept.</b> The answer first: a price range for your own route before the QR code.</span></li>
  </ul></div>
  {compare(R, 'bolt/v1-home', 'bolt/v3-home', 'Version 1', 'Version 3', 'Version 1: a dark night-city map as the homepage', 'Version 3: white pages, Bolt header and photography')}''').replace('class="sec"', 'class="sec proof"')

LIVE = {'bolt': 'https://lgf5411.github.io/bolt-web-concept/prototype/', 'pilk': 'https://lgf5411.github.io/pilk/', 'tallink': 'https://lgf5411.github.io/Talink/07-maandumisleht/'}

BRIEF = {
 'lobby': ('Voice lived in one app and music in another.', 'One room for both: music steps back under speech, and one key silences everything. Now on a phone too.', 'Version 0.20.1 on Windows, in the browser and on a phone. In testing with friends.'),
 'bolt': ('On eight pages, every rider button opens one QR dialog that knows nothing about you.', 'A fare range for your own route and a map of what is near, in Bolt’s own style.', 'Audit and coded prototype. Not tested with visitors.'),
 'tallink': ('A Christmas offer has to be noticed in the loudest month of the year.', 'One image, the pause sign on the water, carried across web, film, banners and print.', 'Unofficial concept. Prices and dates are samples.'),
 'pilk': ('One banner is never one: every platform asks for its own size.', 'The first screen shows one idea turning into 26 sizes, with your own headline in it.', 'Live and taking first requests. No paying clients yet.'),
 'cosmetics': ('Ninety-six similar jars, and pages that try to sell all of them at once.', 'A dessert menu: wash, scrub, melt. One page, one job, and a whole ritual is one button.', 'A 107-page concept site online and a working Shopify theme. Not tested with shoppers.'),
 'manguarvutid': ('Buyers know their game. The catalogue answers in part numbers.', 'Four choices, then the cheapest PC that manages it comes first.', 'Working theme with sample data. Not tested with buyers.'),
 'restart': ('Nobody can price a repair before seeing the laptop.', 'Promise the one honest number: diagnostics cost 20 €.', 'Study project. The service is invented.'),
}

def case(slug, title_extra, facts, links, hero, sections, desc):
    R = '../../'; p = BY[slug]
    title_extra = LEADS.get(slug, title_extra)
    facts = [(i, k, re.sub(r'[.;]? AI: [A-Za-z, ]+$', '', v)) for i, k, v in facts if k not in ('Role', 'Who did what')]
    facts = [('user', 'Role', ROLE[slug][0])] + facts + [('tool', 'Development', ROLE[slug][1])]
    if slug in LIVE:
        links = f'<button class="go fill" type="button" data-live="{LIVE[slug]}">Try it on this page{ico("arrow")}</button>' + links.replace('go fill', 'go')

    b = BRIEF.get(slug)
    brief = '' if not b else ('<div class="wrap"><dl class="brief" data-r>'
        + f'<div>{ico("chat")}<dt>Problem</dt><dd>{b[0]}</dd></div>'
        + f'<div>{ico("check")}<dt>What I did</dt><dd>{b[1]}</dd></div>'
        + f'<div>{ico("pulse")}<dt>Where it stands</dt><dd>{b[2]}</dd></div></dl></div>')
    f = ''.join(f'<div>{ico(i)}<dt>{k}</dt><dd>{v}</dd></div>' for i, k, v in facts)
    order = [x['slug'] for x in ALL]; nx = BY[order[(order.index(slug) + 1) % len(order)]]
    body = f'''
<header class="wrap case-head">
  <p class="back" data-r><a href="{R}index.html#{slug}">{ico('back')}All work</a></p>
  <div class="title">
    <p class="kicker" data-r><i>{p['n']}</i><b>{p['name']}</b><span>· {p['kind']}</span></p>
    <h1 data-r style="--i:1">{p['q']}</h1>
    <p class="lead" data-r style="--i:2">{title_extra}</p>
    <div class="links" data-r style="--i:3">{links}</div>
  </div>
  <div class="side" data-r style="--i:2"><dl class="facts">{f}</dl></div>
</header>
<div class="wrap case-hero" data-r="media">{hero}</div>
{brief}
{proof(R, slug)}
{''.join(sections)}
<nav class="next" aria-label="Next project"><div class="wrap"><a href="{R}work/{nx['slug']}/index.html" data-r>
  <span class="kicker">Next · {nx['n']} {nx['name']}{ico('arrow')}</span><span class="q">{nx['q']}</span></a></div></nav>
'''
    page(R, f'work/{slug}/index.html', f"{p['name']} · Andrii Shnayder", desc, body, tone=p['tone'], current='work')

def build_cases():
    R = '../../'
    # ---------------- Lobby
    case('lobby',
      'Lobby is a voice app for playing with friends: a Windows program and a browser version for calls by link. Everyone hears the same music, and it steps back the moment someone speaks.',
      [('user','Role','Idea, product decisions, UX, UI canvases, testing. Code written with Claude under my direction.'),
       ('cal','When','November 2026, ongoing'),
       ('tool','Built with','Design canvases, Svelte, Tauri, Rust voice engine, Supabase'),
       ('pulse','Status','Version 0.20.1, in testing with friends'),
       ('chat','Who did what','Me: the idea, every product decision, the design canvases, testing with friends. Claude: the code')],
      ext('https://lobby-voice.online', 'Visit lobby-voice.online', 'go fill'),
      vid(R, 'lobby/x-call', alt='Lobby call screen: four friends as pixel beetles in an evening forest, a track playing in the header, call chat below'),
      [
       sec('01','The question', body_('Voice in one app, music in another.',
         'My friends and I play in the evenings from Ukraine, the Baltics and Finland. We talked in one program and each of us kept music in a different one. Nobody heard the same track, and when the music was loud, it fought with the voices.',
         'So the aim is narrow on purpose: the best place for a group of 5 to 30 friends to play together, not a copy of Discord.',)),
       sec('02','What I decided', steps([
         ('Music is synced, not streamed', 'Each person’s app plays the track itself. Lobby only sends “which track, which second, playing or paused”. No extra lag, nothing is rebroadcast, and when someone speaks, the music fades down by itself.'),
         ('Clutch: one key, fifteen seconds of silence', 'In the decisive moment of a round one press mutes the music for everybody. It comes back on its own, so nobody has to remember to turn it on again.'),
         ('Familiar, but ours', 'Early versions looked too much like Discord. I kept the layout people already know (friends on the left, conversation on the right) and made the call itself a pixel forest that follows your local time of day.'),
         ('A link never switches your microphone on', 'A security review showed that a link from outside could drop a person into a room with the mic already live. Now any outside link stops at a Join button first.'),
         ('The game gets the key press first', 'Hotkeys listen without intercepting, so a key bound in Lobby still works in the game. Side mouse buttons are supported.'),
         ('Unfinished things stay visible', 'What is not ready keeps its place in the interface with a “Soon” label. I would rather show the plan than hide half the product.'),
       ]) ),
       sec('03','What I said no to', body_('Four things Lobby will not do.',
         'What gets built first follows one question: what still makes my friends keep Discord open “just in case”? So replies to messages and the phone version came first.')
         + nos([
           ('bot', 'Bots, threads and a big shop', 'Discord has these at a scale a small app can’t match. The effort goes into the call itself.'),
           ('radio', 'Internet radio', 'Anyone can add a station to the open catalogue, and every listener would connect to it directly, showing it their IP address.'),
           ('cloud', 'SoundCloud', 'Its terms don’t allow its tracks in one shared queue with other services.'),
           ('userx', 'Guests on servers', 'Servers are invite-only and need an account. A call by link still works without one.'),
         ])),
       sec('04','The screens',
         zoom_hint() +
         fig(img(R,'lobby/server','A server: rooms in categories, role badges in messages, slow mode and pinned messages in the header, members grouped by role'), '<b>Servers.</b> Rooms in categories, roles with colours, pinned messages and slow mode for busy rooms.') +
         fig(img(R,'lobby/chat','A chat with a photo, a zip archive with a Download button and a reply to an earlier message'), '<b>Chats.</b> Photos, files and replies, the same on every computer you sign in on.') +
         fig(img(R,'lobby/hybrid','A call inside a one-to-one chat: the forest scene on top, the conversation with a photo below'), '<b>A call inside a chat.</b> The call sits on top of the conversation, so messages and photos stay in reach.') +
         fig(img(R,'lobby/levels','Server levels: level 4 of 10, progress from voice, messages and new members, and what each level unlocks'), '<b>Levels.</b> A server levels up from voice talks, messages and new members. Each of ten levels unlocks something for everyone.') +
         '<div class="pair">' +
         fig(img(R,'lobby/day','The same call in daylight: five friends, light theme'), '<b>Day.</b> The forest follows the local time, so the same call looks different at noon and at midnight.', '') +
         fig(img(R,'lobby/terrarium','Terrarium: a collection of pixel beetles with rarity levels'), '<b>Terrarium.</b> Minutes spent in calls with friends earn beetles. Everything can be earned for free.', '') +
         '</div>'),
       sec('05','On a phone', body_('The same app, rebuilt for one hand.',
         'In December Lobby got a phone version in the browser. Nothing was simply shrunk: there are no bottom tabs, servers sit in a strip of circles on the home screen, a long press opens the actions on a message, and the red Leave button keeps its distance from the microphone.',
         '<p class="small">The phone layout was drafted with AI from my desktop canvases. I went through it screen by screen and decided what stays.</p>')
         + '<div class="trio">' +
         fig(img(R,'lobby/x-pmain','Phone home screen: servers as a strip of circles, friends, Terrarium, chats, and the running call in a bar at the bottom', 'phone', w=786, h=1528), '<b>Home.</b> Servers as circles, then friends and chats. A running call waits in a bar at the bottom.', '') +
         fig(img(R,'lobby/x-pcall','Phone call screen: four friends in the evening forest, the track on top, controls at thumb height', 'phone', w=786, h=1528), '<b>Call.</b> The forest, the shared track on top, controls at thumb height.', '') +
         fig(img(R,'lobby/x-pclutch','Clutch on a phone: the scene dims, a card counts down fifteen seconds of silence for everyone', 'phone', w=786, h=1528), '<b>Clutch.</b> One press: fifteen seconds of silence for everyone, counted down on the stage.', '') +
         '</div>'),
       sec('06','The website', body_('A website that turns into evening as you scroll.',
         'Game nights start when the sun goes down, so the first screen of lobby-voice.online does too: scroll, and the sky over the call goes from afternoon to night while a friend joins by link and someone presses Clutch. The main button knows your system: Windows gets Download, everything else gets Open in browser.',
         '<p class="small">I chose the evening concept and approved the pages in English and Russian. Built with AI-assisted coding.</p>')
         + fig(vid(R, 'lobby/x-site', alt='lobby-voice.online: while the page scrolls, the sky over a Lobby call goes from afternoon to sunset to night'), '<b>lobby-voice.online.</b> Afternoon to night in one scroll.')),
       sec('07','In numbers', nums([
         ('cal','29 days','from the first call by link to version 0.20.1 with a phone version (7 November to 6 December 2026)'),
         ('phone','3','ways in: a Windows app, the browser and a phone'),
         ('globe','7','interface languages: English, Estonian, Ukrainian, Russian, Polish, Latvian, Lithuanian'),
       ]) + '<p class="note" data-r>These are facts about the build, not about users. Lobby is tested by a small group of friends, and I have no usage statistics worth showing yet.</p>'),
       sec('08','What I learned', body_('A product is mostly decisions nobody sees.',
         'When voice over WebRTC started to stutter, I had the delay measured and moved to our own engine and relay. When the build drifted from my drawings, I sent it back until it matched. Most of my time went into choices like these, not into screens.',)),
      ],
      'Lobby: a voice app for playing with friends, with shared music that steps back when someone speaks. Product and UX case by Andrii Shnayder.')

    # ---------------- Bolt
    case('bolt',
      'bolt.eu explains Bolt well, but every question a first-time visitor brings (how much, how long, is there one near me) ends in the same QR code. I redesigned four public pages inside Bolt’s own style so that each one answers first.',
      [('user','Role','Solo and self-initiated: content audit, UX, UI, coded prototype'),
       ('cal','When','October 2026'),
       ('tool','Built with','Figma (tokens, components, handoff), HTML, CSS, JavaScript, OpenStreetMap data. AI: Claude, Higgsfield'),
       ('flag','Status','Independent concept, not affiliated with Bolt'),
       ('chat','Who did what','Me: the audit, the decisions, direction and sign-off on every page. Claude: the prototype code')],
      ext('https://lgf5411.github.io/bolt-web-concept/prototype/', 'Open the prototype', 'go fill'),
      '<div class="duo">' + vid(R, 'bolt/rides', alt='Rides page concept: a fare range for each ride type on the visitor’s own route') + vid(R, 'bolt/phone', 'phone', ' data-par="46"', 'The Car-sharing page on a phone') + '</div>',
      [
       sec('01','The question', body_('A brochure that sends you away to act.',
         'I reviewed eight English pages of bolt.eu on desktop and mobile, plus the header, menu and footer. Every rider button opens one dialog that does not know the product, the city or the price.',
         '<p class="small">This is a content and UX audit of the live site, not research with real visitors. Each finding is a hypothesis I would check against Bolt’s own data first.</p>')
         + nums([('chat','6','different main button labels across 8 product pages'),
                 ('screen','2 of 8','pages let a visitor do anything without the app'),
                 ('eye','0','pages estimate the visitor’s own trip')])),
       sec('02','Three answers',
         '<div class="trio">' +
         fig(vid(R,'bolt/price','wide',alt='Fare range for the visitor’s route'), '<b>Rides: “What will it cost?”</b> A fare range for each ride type on the visitor’s own route, before any install.', '') +
         fig(vid(R,'bolt/race','wide',alt='Ride, scooter and car race on real routes'), '<b>Home: “Which is fastest?”</b> Pick a place and ride, scooter and car race on real streets. Fastest and cheapest are labelled.', '') +
         fig(vid(R,'bolt/unlock','wide',alt='Hold to unlock a car'), '<b>Car-sharing: “Is there a car near me?”</b> Hold to unlock: the car wakes up and the card shows it one minute away on the map.', '') +
         '</div>'),
       sec('03','The turn', body_('My first version solved the problem and lost the brand.',
         'Version 1 answered every question on a dark, app-like city map. It worked, but next to bolt.eu it no longer looked like Bolt. A public page has to be recognised in a second, so I audited Bolt’s house style and rebuilt every page inside it.')
         + ''),
       sec('04','Why it is like this', body_('Most of what looks like a problem has a reason.',
         'Before changing anything I wrote down why bolt.eu probably works the way it does. No fare on the page: prices move with demand, and a wrong number is a legal risk. So the concept shows a labelled range, and markets that cannot show estimates get a static “from” table in the same component.',
         'The full case walks through every finding, the handoff file in Figma and what I cut.',
         '<p class="small">' + ext('https://lgf5411.github.io/bolt-web-concept/', 'The long version, for those who want every finding') + '</p>')),
      ],
      'Answers before the app: an unofficial redesign concept for bolt.eu where each public page answers the visitor’s question first. Case by Andrii Shnayder.')

    # ---------------- Tallink
    case('tallink',
      '“Pane detsember pausile” (Put December on pause) is a Christmas campaign concept for Tallink. December is gifts, deadlines, parties and traffic. A ferry is the one place where none of it can reach you for a day.',
      [('user','Role','Self-initiated: the idea, the direction, final copy in Estonian and English'),
       ('cal','When','November 2026'),
       ('tool','Built with','HTML, CSS, JavaScript; video, print files and sound generated in code. AI: Claude'),
       ('flag','Status','Independent concept, made as an application piece. Prices and dates are samples'),
       ('chat','Who did what','Me: the idea, the choices, sign-off on every format. Claude: code, production files, copy drafts')],
      ext('https://lgf5411.github.io/Talink/', 'Open the campaign site', 'go fill'),
      '<div class="duo">' + img(R, 'tallink/landing', 'Landing page: a ferry at night, its lights reflected on the water as two bars, and one button below the headline: choose your pause', w=1440, h=900) + '<div class="frame phone" data-par="46"><video controls playsinline preload="none" poster="' + R + 'assets/work/tallink/paus-916.jpg" aria-label="The 15-second campaign film, with sound"><source src="' + R + 'assets/work/tallink/paus-916.mp4" type="video/mp4"></video></div></div>',
      [
       sec('01','The idea', body_('The pause sign was already on the water.',
         'A ferry at night throws two tall reflections of light onto the sea. Side by side they read as a pause sign. That one image carries the campaign: the headline, the button (“Vali oma paus”, choose your pause) and the cut in the film all use it.',)),
       sec('02','One idea, every format',
         '<div class="trio">' +
         fig(img(R,'tallink/banner-45','Banner 4:5 in Estonian', 'p45', w=1080, h=1350), '<b>Social 4:5.</b> One of seven banner formats, each in Estonian and English.', '') +
         fig(img(R,'tallink/poster','A3 poster', 'a3', w=1031, h=1450), '<b>A3 poster.</b> CMYK, FOGRA39 output intent, 3 mm bleed, fonts embedded.', '') +
         fig(img(R,'tallink/email','Newsletter on a phone', 'auto', w=750, h=1620), '<b>Newsletter.</b> 600 px HTML e-mail built from the same parts.', '') +
         '</div>' +
         fig(img(R,'tallink/banner-wide','Wide banner 1200 by 628 in Estonian', 'b', w=1200, h=628), '<b>1200 × 628.</b> The layout holds from a 728 × 90 strip to a vertical story.')),
       sec('03','What is in the package', nums([
         ('screen','1','landing page, checked against the real tallink.com page: one choice on the first screen instead of a booking form'),
         ('eye','3','film cuts: 15 s vertical, 15 s square, 6 s vertical, with original sound'),
         ('box','14','banners: 7 formats in 2 languages'),
         ('print','2','print files: A3 poster and A5 flyer'),
       ]) + '<p class="note" data-r>“TALLINK” is set as plain text in place of the logo, and all prices and dates are samples. Facts about the current Christmas page were taken from tallink.com on 3 November 2026.</p>'),
      ],
      'Pane detsember pausile: an unofficial Christmas campaign concept for Tallink across web, film, banners and print. Case by Andrii Shnayder.')


    # ---------------- Pilk
    case('pilk',
      'Pilk is a small banner studio I am starting in Tallinn. A business orders one banner, and then the ad platform asks for twelve sizes. Pilk sells the whole set, and its site has to prove in one scroll that an idea can survive all of them.',
      [('user','Role','Founder. I decide what the studio sells and refuses, the prices, the brief for every page, and what goes live'),
       ('cal','When','November 2026, ongoing'),
       ('tool','Built with','Static HTML, CSS and JavaScript, its own banner engine. AI: Claude'),
       ('pulse','Status','Live and taking first requests. No paying clients yet; the examples on the site are invented businesses and say so'),
       ('chat','Who did what','Me: the business, the offer, the prices, the brief and sign-off for every page. Claude: design proposals, the brand, the code')],
      ext('https://lgf5411.github.io/pilk/', 'Open the live site', 'go fill'),
      '<div class="duo">' + vid(R, 'pilk/morph', alt='Pilk home page: while the page scrolls, one banner changes shape from a medium rectangle to a leaderboard, a square post, a story and a billboard, then spreads into all 26 sizes') + img(R, 'pilk/m7', 'The same page on a phone', 'phone', ' data-par="46"', w=786, h=1528) + '</div>',
      [
       sec('01','The question', body_('One banner is never one banner.',
         'A café makes a nice square post. Then Google wants a 728 × 90 strip, Instagram wants a story, and the printer wants a poster. The same picture gets squeezed, the headline stops fitting, the button disappears.',)),
       sec('02','What I decided', steps([
         ('The first screen is the product working', 'Scroll, and one banner turns into a leaderboard, a square, a story, a billboard, and then lays out all 26 sizes. No claim about quality, just the thing happening.'),
         ('Your words, immediately', 'A field under the banner says “Your headline”. Type your own offer and every size on the page shows it.'),
         ('Sell only what can be promised', 'Six services with a price and a date each, and a section called “What we don’t take on”. A new studio earns trust faster by refusing than by listing everything.'),
         ('Prices and dates on the page', '“48 h to the first sketch”, “12 sizes for €390”. Nobody has to write an e-mail to learn whether they can afford it.'),
         ('A free test instead of a client list', 'A new studio has no cases to show. So the offer is: send one banner, get three sizes back, free. The work is the reference.'),
         ('A brief that answers back', 'Five short questions, and the price and the date appear while you fill them in, before you send anything.'),
       ])),
       sec('03','The screens',
         fig(img(R,'pilk/sizes','Banner size guide: all 26 sizes, where each one runs and the one rule that matters for it'), '<b>Size guide.</b> All 26 sizes, where each runs, and one rule per size. Free to use without ordering, which is also how people find the studio.') +
         '<div class="pair">' +
         fig(img(R,'pilk/brief','Start a brief: step 1 of 5 with services and prices, and a running summary on the right'), '<b>Brief.</b> The summary and the estimate build on the right as you answer.', '') +
         fig(img(R,'pilk/demo','An example site for a lunch café, marked as an example design by Pilk'), '<b>Example site.</b> A full sample for an invented café, labelled as an example at the bottom of every page.', '') +
         '</div>'),
       sec('04','What is real and what is not', body_('It is a business on day one, and the page says so.',
         'The site is live in English, Estonian and Russian. The offer, the prices and the free test are real. There are no client cases yet, the example businesses are made up and labelled, and the Estonian text is still waiting for a careful read.',)),
      ],
      'Pilk: a small banner studio in Tallinn whose home page shows one idea surviving 26 sizes. Case by Andrii Shnayder.')

    # ---------------- Minu vahetus (parked)
    (case if SHOW_VAHETUS else (lambda *a, **k: None))('minu-vahetus',
      'Minu vahetus (“My shift”) is a schedule for shop-floor staff. I work in a supermarket, and this is the tool I wanted on my own first day.',
      [('user','Role','Solo: the problem comes from my own job. UX, UI, clickable prototype'),
       ('cal','When','November 2026'),
       ('tool','Built with','HTML, CSS, JavaScript. AI: Claude'),
       ('flag','Status','Concept with sample data. Next step: show it to the store manager'),
       ('chat','Who did what','Me: the problem, the flow, both rebuilds. Claude: the prototype code')],
      f'<a class="go fill" href="prototype/index.html">Try the prototype{ico("arrow")}</a><a class="go" href="prototype/index.html?lang=ru">In Russian</a>',
      '<div class="duo left">' + img(R, 'minu-vahetus/worker-d', 'Worker view on desktop: the week as a list, today’s tasks on a timeline, a confirm button') + vid(R, 'minu-vahetus/flow', 'phone', ' data-par="46"', 'Worker view on a phone: confirming the week, asking for a day off, the manager approving it') + '</div>',
      [
       sec('01','The question', body_('The schedule is on paper. The tasks are on a wall.',
         'The weekly schedule is handed out on paper for a signature. What exactly you will do today is written on a card in a back room, so you learn it only after you arrive. To report sick you need the manager’s phone number.',
         'None of this is anyone’s fault; it is how shops have always worked. But each of the three is a small daily question that a phone can answer before you leave home.')),
       sec('02','What I decided', steps([
         ('One screen: the week', 'The worker sees seven rows. Today is open and shows the tasks on a timeline, with the department for each one.'),
         ('A change happens on the day itself', 'Tap a day, choose “I want this day off” or “another time”. Several days go to the manager as one request, with one optional note.'),
         ('A tap replaces the signature', '“I have seen the schedule” is one button. If the manager changes the week afterwards, the app asks to confirm again.'),
         ('Sick note in three fields', 'From which day, for how long, anything to add. It goes to the manager without anyone needing a phone number.'),
         ('The manager sees what needs an answer', 'How many people have seen the schedule, which requests are waiting, who is sick today. Nothing else on the first screen.'),
         ('Estonian and Russian', 'The team speaks both, so the switch is in the header and every label exists in both languages.'),
       ])),
       sec('03','The screens',
         '<div class="trio">' +
         fig(img(R,'minu-vahetus/worker','Worker view: the week and today’s tasks', 'phone', w=780, h=1688), '<b>Worker.</b> The week, and today’s tasks by the hour.', '') +
         fig(img(R,'minu-vahetus/request','Asking for a day off on Thursday', 'phone', w=780, h=1688), '<b>Request.</b> The change is made on the day; Send appears at the bottom.', '') +
         fig(img(R,'minu-vahetus/manager-m','Manager view with pending requests', 'phone', w=780, h=1688), '<b>Manager.</b> Requests wait with Approve and Decline.', '') +
         '</div>'),
       sec('04','The turn', body_('The first version had four tabs. I could not explain it.',
         'Schedule, Tasks, Requests and Profile looked complete, but a request lived in a different place from the day it changed. I rebuilt it around two roles with one screen each, and moved the request onto the day.',
         'It is still a concept: the data is invented and nobody but me has used it. The honest next step is to put it in front of my store manager and see which part would actually get opened.')),
      ],
      'Minu vahetus: a shift schedule concept for shop-floor staff, in Estonian and Russian, with a clickable prototype. Case by Andrii Shnayder.')

    # ---------------- Organic Shop
    case('cosmetics',
      '',
      [('cal','When','October to December 2026'),
       ('tool','Built with','Static site (HTML, CSS, JavaScript), Shopify theme (Liquid), Figma'),
       ('flag','Status','Independent concept, not affiliated with Organic Shop. The concept site is online; the theme runs in a test store')],
      ext('https://lgf5411.github.io/Organic-shop/', 'Open the concept site', 'go fill'),
      '<div class="duo">' + vid(R, 'cosmetics/sc-home', alt='Organic Shop concept, first screen: one dessert scrub at a time with a ritual set of three products beside it; the page changes colour with each flavour') + img(R, 'cosmetics/sc-pdp-m', 'A product page on a phone', 'phone', ' data-par="46"', w=786, h=1528) + '</div>',
      [
       sec('01','The question', body_('The store is sorted by product line. People arrive with a wish.',
         'My assumption: few people come looking for “the Fig &amp; Rosehip line”. They want a scrub that smells of mango, something for dry skin, a gift. The range is large and its pages try to show all of it at once, so the visitor has to do the sorting.',
         '<p class="small">This is a view from outside. The brand knows what I cannot: what sells, what is returned, what its buyers search for. I would begin with that data.</p>')),
       sec('02','The dessert menu', body_('Wash, scrub, melt: a ritual instead of a catalogue.',
         'The brand’s best-known scrubs smell like desserts, so the site reads like a dessert menu. The first screen serves one dessert at a time with a ritual set beside it: the scrub, a wash and a cream that go with it, and one button for all three. Further down, three courses take one screen each.',
         'Every page has one job: a shelf helps you choose, a product page helps you decide, a guide answers one question. 107 pages in all: the home, the whole shop, six shelves, 96 product pages, guides and help.')
         + fig(vid(R,'cosmetics/sc-home', alt='The first screen changes from Gingerbread to Matcha Mojito to Raspberry; the colour, the jar and the ritual set change together'), '<b>First screen.</b> One dessert at a time. The ritual set on the right adds three products with one button.') +
         '<div class="pair">' +
         fig(img(R,'cosmetics/sc-menu','The scrub course of the dessert menu: a pineapple scrub, three scrubs with prices and Add, and a link to all scrubs', w=1600, h=1000), '<b>Three courses.</b> Wash, scrub, melt: one screen each, a handful of products each.', '') +
         fig(img(R,'cosmetics/sc-shelf','Body scrubs shelf: “Your skin feels” filters — dry, rough, dull, firmness, seasonal — above 27 products', w=1600, h=1000), '<b>Shelf by skin need.</b> “Your skin feels: dry, rough, dull…” sorts the shelf in the buyer’s words.', '') +
         '</div>' +
         '<div class="duo">' + img(R,'cosmetics/sc-pdp','Product page for the blackberry scrub: price, quantity, Add to bag, where it is made, delivery and the 14-day return under the button', w=1600, h=1000) + img(R,'cosmetics/sc-home-m','The first screen on a phone', 'phone', ' data-par="46"', w=786, h=1528) + '</div>'),
       sec('03','The Shopify theme', body_('The same thinking, as a theme for the real store.',
         'Alongside the concept site I worked on a Shopify theme with the store’s real products: scrubs chosen by scent, hair care by hair type, a routine bought with one button, and stock, delivery and returns next to Add to bag.')
         + fig(img(R,'cosmetics/os-flavour','“Pick your flavour”: mango, matcha mojito, raspberry, coconut, bellini, coffee, with the chosen jar and Add to bag', 'fl', w=1440, h=790), '<b>Pick your flavour.</b> Six scents as the menu; the jar, the name, the price and the button change with the choice.') +
         '<div class="pair">' +
         fig(img(R,'cosmetics/os-pdp','Theme product page for the mango scrub: size, price, Add to bag, delivery and returns, then what it does, who it is for and why this one', 'pd', w=1440, h=1340), '<b>Product page.</b> What it does, who it is for, why this one.', '') +
         fig(img(R,'cosmetics/organic-hair','Hair: the hero reads “My hair is oily”, with hair types to choose from', w=1440, h=900), '<b>Hair.</b> The sentence is the menu: oily, damaged, thinning, normal, coloured.', '') +
         '</div>'),
       sec('04','What I decided', steps([
         ('One page, one job', 'A shelf helps you choose, a product page helps you decide, a guide answers one question. Nothing tries to do all three.'),
         ('The menu speaks the buyer’s language', 'Desserts and scents for scrubs, skin needs for shelves, hair types for hair care. Product lines stay, one level down.'),
         ('A ritual is one purchase', 'Wash, scrub and melt come as a set with one button, on the first screen and on the product page.'),
         ('The button is on the first screen', 'The jar comes with its size, its price and Add to bag, so choosing and buying are one step.'),
         ('Doubts are answered next to the button', 'Where it is made, delivery, the 14-day return: under Add to bag, not in the footer.'),
         ('Text that helps search and people at once', 'Short guides and real questions with answers instead of a block of keywords.'),
       ])),
       sec('05','What is real and what is not', body_('A concept should say what is a sample.',
         'The products, their names and packshots are the brand’s own. Prices come from a test copy of the store, and product descriptions are written from a template by product type; both would have to come from the company before anything went live.',
         'Neither the site nor the theme has been tested with shoppers or shown to the company. The next honest step would be five people and one task: “find a scrub you would buy as a gift”.')),
      ],
      'Organic Shop: an unofficial redesign concept, a dessert-menu site where every page does one job, and a working Shopify theme. Case by Andrii Shnayder.')

    # ---------------- Mänguarvutid
    case('manguarvutid',
      'Mänguarvutid.ee sells gaming PCs in Tallinn. A catalogue of graphics-card names only helps people who already know the answer. “Tähekaart” (star map) is my redesign concept: say what you play, and the shop does the comparing.',
      [('user','Role','Solo and self-initiated: UX review, concept, UI. Theme code written with Claude under my direction'),
       ('cal','When','October 2026'),
       ('tool','Built with','Shopify theme (Liquid, CSS, JavaScript), my own first-screen sketch. AI: Claude'),
       ('flag','Status','Independent concept, not affiliated with the shop. Part of the prices and builds are samples; frame rates are modelled'),
       ('chat','Who did what','Me: the first-screen sketch, the decisions, sign-off on every page. Claude: the theme code, the sample data')],
      '',
      '<div class="duo">' + vid(R, 'manguarvutid/picker', alt='Choosing games, resolution and frame rate: the recommended PC, its frame rates and its price change with every choice') + img(R, 'manguarvutid/m', 'The picker on a phone', 'phone', ' data-par="46"', w=780, h=1688) + '</div>',
      [
       sec('01','The question', body_('The buyer knows the game. The shop answers in part numbers.',
         'Someone buying a first gaming PC knows three things: what they play, what monitor they have and how smooth they want it. A product list answers in RTX 5070, Ryzen 5 7600X and DDR5. Between the two sits a comparison most people cannot make.',
         '<p class="small">This is my reading of the public site, not the shop’s sales data. I would check it against their analytics before changing a live store.</p>')),
       sec('02','What I decided', steps([
         ('Four choices instead of a spec sheet', 'Device, kind of games, resolution, target frame rate. Each choice explains itself in one line (“1080p is the most common monitor”).'),
         ('The cheapest PC that manages it comes first', 'Not the most expensive one. The card shows frames per second in four named games and marks which of them reach the target.'),
         ('The catalogue is a sky', 'Every PC is a star: further right costs more, higher gives more frames in your game. A horizon line sits at your target, and everything above it will do.'),
         ('Specifications stay, in second place', 'Name, key parts with their real numbers, a large price, Add to cart. When the button scrolls away, a buy bar follows.'),
         ('A configurator for those who know', 'Eight steps from processor to case. At each one the shop says what fits, what is at the limit and what will not work together.'),
         ('The shop’s own trust signals, up front', 'Built in Tallinn, tested before shipping, two physical stores, instalments. They sit directly under the recommendation, where the doubt is.'),
       ])),
       sec('03','The screens',
         fig(img(R,'manguarvutid/sky','The catalogue as a star map: PCs plotted by price and frame rate, with a horizon line at 144 FPS'), '<b>Kogu taevas ühe pilguga</b> (the whole sky at a glance). Switch the game, the resolution or the target and the stars move.') +
         fig(img(R,'manguarvutid/pdp','Product page: name, key specifications, price and Add to cart'), '<b>Product page.</b> Parts with concrete numbers, then the price and one button.') +
         fig(img(R,'manguarvutid/conf','Configurator: step 1 of 8, choosing a processor'), '<b>Configurator.</b> Eight steps, with a recommendation and a reason at each.')),
       sec('04','Where the map stops', body_('A sky works for a few dozen PCs. It would not work for hundreds of monitors.',
         'The map needs one axis everybody understands, and gaming PCs have it: frames per second. Accessories do not. So that part of the store is an ordinary list with filters by the properties people actually compare, a sort order and a count, and each row says which PC it suits.',)
         + fig(img(R,'manguarvutid/filters','Monitors as a filtered list: size, resolution, refresh rate, panel, brand, price; each row names the PC it suits'), '<b>Monitors.</b> Six filters, sorting, and a “suits” line under each product instead of a second comparison.') +
         fig(img(R,'manguarvutid/cart','Cart with one PC, the total with VAT, and delivery, payment and returns beside the checkout button'), '<b>Cart.</b> Total with VAT, the monthly instalment, then delivery, payment and returns in three lines.')),
       sec('05','How I would know it works', steps([
         ('Hypothesis', 'People who state what they play reach a product page more often than people who start from the catalogue.'),
         ('What I would measure', 'Share of visits that reach a product page, add-to-cart rate from the picker against the list, and how often the first recommendation is the one bought.'),
         ('How', 'Picker against the current home page as an A/B test on the shop’s real traffic; before that, five people and one task: “find a PC for your game under your budget”.'),
         ('What would make me drop it', 'If people skip the picker and scroll straight to the list, the list becomes the first screen and the picker a filter on top of it.'),
       ])),
       sec('06','What is real and what is not', body_('A concept with sample data should say so on every page.',
         'A strip at the top of the store reads “Disainikontseptsioon”: some prices and builds are samples and frame rates come from a model, not from benchmarks I ran. Product photos are marked as illustrative. Before this could go live, every number would have to come from the shop.',)),
      ],
      'Tähekaart: an unofficial redesign concept for Mänguarvutid.ee where the buyer picks a game and a frame rate instead of a graphics card. Case by Andrii Shnayder.')

    # ---------------- Restart
    case('restart',
      'Restart is a laptop repair service I designed for a UX course. The brief was a booking site. The real task turned out to be removing the fear of an open-ended bill.',
      [('user','Role','Solo: research questions, flow, UI in Figma. Built as a working site with Claude from my Figma design'),
       ('cal','When','October 2026'),
       ('tool','Built with','Figma, Shopify theme. AI: Claude'),
       ('flag','Status','Study project. The service is invented'),
       ('chat','Who did what','Me: the flow and the Figma design, by hand. Claude: turning it into a working site')],
      '',
      '<div class="duo">' + img(R, 'restart/hero', 'Restart home page: “If your laptop is broken, we can help you”, one button to book diagnostics, and a line with the price below it', w=1440, h=900) + img(R, 'restart/m', 'The same page on a phone', 'phone', ' data-par="46"', w=390, h=844) + '</div>',
      [
       sec('01','The question', body_('You do not know what is broken, so nobody can tell you the price.',
         'A person with a dead laptop cannot describe the fault and expects to be overcharged. Most repair sites answer with a price list of thirty services, which only helps if you already know which one you need.',)),
       sec('02','What I decided', steps([
         ('One number on the page', 'Diagnostics cost 20 €. If you go ahead with the repair, it is included. If you decline, that is all you pay.'),
         ('“Describe what you noticed” is enough to start', 'The second sentence on the page says it: you do not have to know what is wrong. Say what you see, in your own words.'),
         ('No repair without your yes', 'The line sits under the main button and again in the price table, because it is the sentence people look for.'),
         ('What happens next, as four steps', 'We call you, you bring the laptop, we find the cause, you decide. Each step has a time attached.'),
         ('No account, no online payment', 'You pay at the workshop. Asking for a card before anyone has seen the laptop would bring the fear straight back.'),
         ('Quiet on purpose', 'One typeface, almost no colour, a lot of white. Someone whose computer just died does not need a lively website.'),
       ])),
       sec('03','The screens',
         fig(img(R,'restart/price','“What you pay for”: 20 € for diagnostics, and what happens if you repair or decline', w=1440, h=900), '<b>What you pay for.</b> The only fixed price, and both outcomes spelled out.') +
         fig(img(R,'restart/steps','What happens after you send a request: four numbered steps', 'st', w=1440, h=500), '<b>After you send a request.</b> Four steps, each with its own deadline.')),
       sec('04','What I learned', body_('The smallest project taught me the most about copy.',
         'There is almost nothing to draw here. The whole design is the order of six sentences and which of them gets to be large. It is the project I would show to explain how I think about words in an interface.',
         'It was not tested with people outside the course.')),
      ],
      'Restart: a study UX project for a laptop repair service built around one honest price. Case by Andrii Shnayder.')

def build_about():
    R = '../'
    body = f'''
<section class="about"><div class="wrap">
  <h1 data-r>I am a junior product designer with an app my friends and I talk in, and a habit of building what I draw.</h1>
  <div class="bio">
    <p class="lead" data-r>Everything on this site I can open, explain and change in front of you.</p>
    <p data-r>I am Andrii, Ukrainian, living in Tallinn. I speak Estonian fluently. By day I work in a supermarket and study software development; design is what I do every evening.</p>
    <p data-r>I have no commercial design experience yet. What I have instead is finished work: a voice app that my friends and I use, a bolt.eu concept with a full audit and a coded prototype, a campaign carried across web, film, banners and print, a small banner studio I am starting, and working store concepts for cosmetics, gaming PCs and a repair service.</p>
    
    <div class="links" data-r>{ext(LINKEDIN, ico("in") + "LinkedIn", "go fill")}<a class="go" href="mailto:{EMAIL}">{ico("mail")}{EMAIL}</a><a class="go" href="{R}cv.pdf">CV (PDF)</a></div>
  </div>
  <div class="card">
    <div data-r><h2>How I work</h2><ul class="rows">
      <li>{ico('chat')}<span>Start from a question a real person asks, in their words.</span></li>
      <li>{ico('eye')}<span>Look at what exists and write down why it is that way before changing it.</span></li>
      <li>{ico('tool')}<span>Build the thing, not a picture of it: Figma for the system, code for the behaviour.</span></li>
      <li>{ico('flag')}<span>Say plainly what is a fact, what is a guess and what I have not tested.</span></li>
    </ul></div>
    <div data-r><h2>What I can take on</h2><ul class="rows">
      <li>{ico('phone')}<span>Product and app UX: flows, screens, prototypes that click</span></li>
      <li>{ico('box')}<span>E-commerce: store structure, product pages, cart, Shopify themes</span></li>
      <li>{ico('print')}<span>Campaign pages and banners for a product</span></li>
      <li>{ico('chat')}<span>Interface copy in English and Estonian</span></li>
    </ul></div>
    <div data-r><h2>Tools</h2><ul class="rows">
      <li>{ico('screen')}<span>Figma</span></li>
      <li>{ico('box')}<span>Shopify themes, WordPress and WooCommerce</span></li>
      <li>{ico('tool')}<span>HTML, CSS, JavaScript</span></li>
      <li>{ico('pulse')}<span>AI-assisted coding with Claude</span></li>
    </ul></div>
    <div data-r><h2>Details</h2><ul class="rows">
      <li>{ico('pin')}<span>Tallinn, or remote</span></li>
      <li>{ico('globe')}<span>Estonian, English, Ukrainian, Russian</span></li>
      <li>{ico('check')}<span>Available now</span></li>
    </ul></div>
  </div>
</div></section>
'''
    page(R, 'about/index.html', 'About · Andrii Shnayder', 'Andrii Shnayder, junior product designer (UX/UI) in Tallinn: how I work, tools and contact.', body, current='about')

def build_404():
    body = f'''<section class="about"><div class="wrap"><h1>“Where did that page go?”</h1>
<div class="bio"><p class="lead">It is not here. The work is one click away.</p><div class="links"><a class="go fill" href="/Portfolia/index.html">Back to the work{ico('arrow')}</a></div></div></div></section>'''
    page('/Portfolia/', '404.html', 'Not found · Andrii Shnayder', 'Page not found.', body)

if __name__ == '__main__':
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    build_home(); build_home('shop'); build_home('beauty'); build_cases(); build_about()   # the site's 404 is Liquid's
    print('built', OUT + '/')
