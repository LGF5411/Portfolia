#!/usr/bin/env python3
"""Liquid: the main site since 2026-12-03, built from the same texts as version 5 (tools/build.py),
so facts never drift between the two. Run from the site root, after tools/build.py:

    python3 tools/build_flow.py                    -> the site root: index, shop, beauty, work/*, about, 404
    python3 tools/build_flow.py --standalone DIR   -> DIR/  (a self-contained copy, e.g. for a preview)

Version 5 stays in v5/ (noindex) for comparison. Since 2026-12-06 the root belongs to version 7 (tools/build7.py)
and Liquid is built into v6/ with:  python3 tools/build_flow.py --into v6"""
import os, re, sys, json, shutil, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B

ico, ext, LINKEDIN, EMAIL = B.ico, B.ext, B.LINKEDIN, B.EMAIL
B.ICONS['doc'] = '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>'
B.ICONS['drop'] = '<path d="M12 3.2c3.6 4.5 6 7.9 6 10.9a6 6 0 0 1-12 0c0-3 2.4-6.4 6-10.9z"/>'

# project colours: (deep, for buttons and text on white; mid, for the pouring liquid; pastel, for the ink behind the page)
INK = {
 'lobby': ('#434ab8', '#93a3fc', '#c3cefe'),
 'bolt': ('#026d40', '#5bc389', '#a3e9bf'),
 'tallink': ('#2c4aa2', '#e9b866', '#f6dcaa'),
 'pilk': ('#882c8c', '#d58dd6', '#f4c2f4'),
 'cosmetics': ('#8a4b00', '#efa257', '#fdd0a2'),
 'manguarvutid': ('#2a4fa6', '#86a4f4', '#c6d6fb'),
 'restart': ('#435d7c', '#97adc8', '#c3d6ee'),
}
OUT, SHARED, STANDALONE, NOINDEX = '', '', False, False

HEAD_JS = ("(function(d){d.classList.add('js','motion-ready');var q=location.search,s=null;try{s=localStorage.getItem('motion-pref')}catch(e){}"
           "var soft=/[?&]motion=reduce/.test(q)||(s==='reduce'&&!/[?&]motion=full/.test(q));if(soft)d.classList.add('motion-soft');"
           "try{var v=sessionStorage.getItem('veil');if(v){sessionStorage.removeItem('veil');if(!soft){d.classList.add('veiled');d.style.setProperty('--veil',v)}}}catch(e){}"
           "})(document.documentElement)")
# links sent before 2026-11-27: ?for=ecommerce|beauty now have pages of their own (only the root index carries this)
OLD_LINKS = ("(function(){var m=/[?&]for=(ecommerce|beauty)(&|$)/.exec(location.search);"
             "if(m)location.replace((m[1]==='beauty'?'beauty/':'shop/')+location.hash)})()")
GOO = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
       '<filter id="fl-goo" x="-20%" y="-20%" width="140%" height="160%" color-interpolation-filters="sRGB">'
       '<feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="b"/>'
       '<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8" result="g"/>'
       '<feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs></svg>')
INKSPAN = '<span class="drip-ink" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span>'
_wave = 'M0 46 Q90 8 180 46' + ''.join(f' T{x} 46' for x in range(360, 2881, 180)) + ' V90 H0Z'
VEIL = f'<div class="fl-veil" aria-hidden="true"><div class="edge"><svg viewBox="0 0 2880 90" preserveAspectRatio="none"><path d="{_wave}"/></svg></div><i></i></div>'

def logo(uid):
    return (f'<svg class="logo" viewBox="0 0 18 22" aria-hidden="true"><defs><linearGradient id="lg{uid}" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="#38bd95"/><stop offset=".55" stop-color="#8797f5"/><stop offset="1" stop-color="#ee8cbc"/></linearGradient></defs>'
            f'<path d="M9 1.5c4 5 7 8.6 7 12.2a7 7 0 0 1-14 0C2 10.1 5 6.5 9 1.5z" fill="url(#lg{uid})"/></svg>')

def drip(href, label, cls='', attrs=''):
    return f'<a class="drip{(" " + cls) if cls else ""}" href="{href}"{attrs}>{INKSPAN}<span class="drip-label">{label}</span></a>'

def to_drip(h):
    """The main site's filled buttons become drip buttons; nothing else in its markup changes."""
    return re.sub(r'<(a|button)([^>]*?)class="go fill"([^>]*)>(.*?)</\1>',
                  lambda m: f'<{m[1]}{m[2]}class="drip"{m[3]}>{INKSPAN}<span class="drip-label">{m[4]}</span></{m[1]}>', h, flags=re.S)

def labelled(h):
    """New-tab links: the hint goes into aria-label instead of a visually hidden span (keeps the text-overlap check honest)."""
    def f(m):
        name = re.sub(r'<[^>]+>', '', m[3]).strip()
        return f'<a{m[1]} aria-label="{name} (opens in a new tab)">{m[3]}{m[4]}</a>'
    return re.sub(r'<a([^>]*?target="_blank"[^>]*?)()>(.*?)<span class="sr"> \(opens in a new tab\)</span>((?:</span>)?)</a>', f, h, flags=re.S)

def shared(h):
    """Point asset, CV and favicon links back to the main site's copies (or keep them local in standalone mode)."""
    return re.sub(r'((?:src|href|poster|content|data-v|data-i)=")((?:\.\./)*)(assets/|cv\.pdf|favicon\.svg)',
                  lambda m: m[1] + m[2] + SHARED + m[3], h)

def drip_letters(text, picks):
    """Wordmark letters; picks = {index: (length in em, x offset as share of the letter, width in em)} get a drip."""
    out = ''
    for k, ch in enumerate(text):
        if k in picks:
            d, dx, w = picks[k]
            out += f'<span data-d="{d}" data-dx="{dx}" data-w="{w}">{ch}<i class="bl"></i></span>'
        else:
            out += ch
    return out

def wordmark():
    a = drip_letters('Andrii', {2: (.34, -.12, .1), 4: (.5, 0, .085)})
    b = drip_letters('Shnayder', {0: (.26, .04, .1), 3: (.44, -.14, .1), 6: (.3, .02, .09)})
    return (f'<p class="fl-word drips" data-fit aria-hidden="true"><span class="wl">{a}</span> <span class="wl">{b}</span>'
            '<svg><defs><linearGradient id="wmg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0">'
            '<stop offset="0" stop-color="#38bd95"/><stop offset=".52" stop-color="#8797f5"/><stop offset="1" stop-color="#ee8cbc"/>'
            '</linearGradient></defs></svg></p>')

def flow_page(R, path, title, desc, body, tone='', current=''):
    m = re.match(r'work/([a-z-]+)/', path); slug = m[1] if m else None
    ink = INK.get(slug)
    attrs = (f' data-ink="{slug}" style="--pcd:{ink[0]};--b3:{ink[2]}"' if ink else '')
    if path in ('index.html', 'shop/index.html', 'beauty/index.html'): attrs += ' class="home"'
    if slug: body = rail_case(body, slug)
    cur = lambda k: ' aria-current="page"' if current == k else ''
    mail = f'mailto:{EMAIL}'
    old = f'<script>{OLD_LINKS}</script>\n' if path == 'index.html' else ''
    doc = f'''<!doctype html>
<html lang="en"{attrs}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{old}<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://lgf5411.github.io/Portfolia/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
{'<meta name="robots" content="noindex">' if NOINDEX else ''}
<meta name="theme-color" content="#f4fcf9">
<link rel="icon" href="{R}favicon.svg" type="image/svg+xml">
<link rel="preload" href="{R}assets/fonts/fraunces-latin-full-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{R}assets/fonts/figtree-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{R}assets/css/site.css">
<link rel="stylesheet" href="{R}assets/css/flow.css">
<script>{HEAD_JS}</script>
<script>window.FLOW_INK={json.dumps(INK, separators=(',', ':'))}</script>
</head>
<body>
{GOO}
<div class="fl-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="bp"></i></div>
<a class="skip" href="#main">Skip to content</a>
<header class="fl-head"><div class="wrap">
  <a class="fl-me" href="{R}index.html">{logo(1)}Andrii Shnayder</a>
  <nav class="fl-nav" aria-label="Main"><a href="{R}index.html#work"{cur('work')}>Work</a><a href="{R}about/index.html"{cur('about')}>About</a><a href="{R}cv.pdf">CV</a>{ext(LINKEDIN, "LinkedIn", "")}</nav>
  {drip(mail, 'Email me', 's')}
  <button class="fl-menu-b" type="button" aria-expanded="false" aria-controls="fl-menu"><i aria-hidden="true"></i>Menu</button>
</div></header>
<div class="fl-menu" id="fl-menu" aria-hidden="true" inert><div class="wrap">
  <div class="fl-menu-top"><a class="fl-me" href="{R}index.html">{logo(2)}Andrii Shnayder</a><button class="fl-menu-x" type="button"><i aria-hidden="true"></i>Close</button></div>
  <nav aria-label="Menu"><a href="{R}index.html#work">Work</a><a href="{R}about/index.html">About</a><a href="{R}cv.pdf">CV</a>{ext(LINKEDIN, "LinkedIn", "")}</nav>
  {drip(mail, 'Email me' + ico('arrow'))}
</div><svg class="fl-menu-edge" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H1440 V18 Q1260 56 1080 28 T720 28 T360 28 T0 24Z"/></svg></div>
<main id="main">
{to_drip(body)}
</main>
<footer class="fl-foot" id="contact"><div class="wrap">
  <div class="fl-cta">
    <p class="fl-kicker">{ico('mail')}Contact</p>
    <h2>Hiring a junior product designer?</h2>
    <p class="fl-sub">Open to a junior role or an internship, in Tallinn or remote. Available now.</p>
    <div class="fl-acts">{drip(mail, 'Email me' + ico('arrow'))}<button class="go fl-copy" type="button" data-copy="{EMAIL}">{ico('mail')}<span>{EMAIL}</span><small>Copy</small></button>{ext(LINKEDIN, ico('in') + 'LinkedIn', 'go')}<a class="go" href="{R}cv.pdf">{ico('doc')}CV (PDF)</a></div>
  </div>
  {wordmark()}
  <div class="fl-legal">
    <p>The Bolt, Tallink, Organic Shop and Mänguarvutid.ee projects are independent concepts, not affiliated with or endorsed by those companies.</p>
    <p><button class="fl-motion" type="button" data-motion>Reduce motion</button></p>
    <p>© 2026 Andrii Shnayder · Tallinn</p>
  </div>
</div></footer>
<div class="fl-dock" role="region" aria-label="Contact"><a class="go" href="{R}cv.pdf">CV</a>{drip(mail, 'Email me', 's')}</div>
{VEIL}
<script src="{R}assets/js/flow.js" defer></script>
</body>
</html>
'''
    dest = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'w', encoding='utf8').write(shared(labelled(doc)))

def name_of(s): return B.TITLE.get(s, B.BY[s]['name'])
def css_ink(s):
    d, m, p = INK[s]; return f'--c:{d};--cm:{m};--cl:{p}'

def key_media(R, s):
    if s == 'bolt':
        inner = '<div class="duo">' + B.vid(R, 'bolt/rides', alt='Bolt Rides page concept: a fare range for the visitor’s own route') + B.vid(R, 'bolt/phone', 'phone', '', 'The same concept on a phone') + '</div>'
    elif s == 'cosmetics':
        inner = '<div class="duo">' + B.img(R, 'cosmetics/os-flavour-card', 'Organic Shop concept: “Pick your flavour”, six scrub scents as the menu', w=1440, h=900) + B.img(R, 'cosmetics/os-pdp-m', 'The product page on a phone', 'phone', w=390, h=844) + '</div>'
    elif s == 'manguarvutid':
        inner = '<div class="duo">' + B.vid(R, 'manguarvutid/picker', alt='Mänguarvutid concept: choosing games, resolution and frame rate changes the recommended PC') + B.img(R, 'manguarvutid/m', 'The picker on a phone', 'phone', w=780, h=1688) + '</div>'
    elif s == 'tallink':
        inner = '<div class="duo">' + B.img(R, 'tallink/landing', 'Campaign landing page: a ferry at night whose lights reflect on the sea as a pause sign', w=1440, h=900) + B.vid(R, 'tallink/paus-916', 'phone', '', 'The 15-second campaign film in vertical format') + '</div>'
    else:
        inner = B.card_media(R, s)
    return inner

def build_home_flow(variant=''):
    """Home: what a recruiter needs stays put on the left (role, headline, contact, an index of the work);
    the projects flow past on the right and pour in as they arrive."""
    R = '../' if variant else ''
    V = B.VARIANTS[variant]; key, rest = V['key'], V['rest']
    def ix(s, n):
        return (f'<li><a href="#{s}" data-ix="{s}" style="--c:{INK[s][0]}"><svg class="drop" viewBox="0 0 24 24" aria-hidden="true">{B.ICONS["drop"]}</svg>'
                f'<i>{n:02d}</i><b>{name_of(s)}</b><span>{B.HOME[s][0]}</span><em class="bar" aria-hidden="true"></em></a></li>')
    index = ('<nav class="hx-index" aria-label="Projects on this page"><p class="hx-group">Start here</p><ol>'
             + ''.join(ix(s, n + 1) for n, s in enumerate(key)) + '</ol><p class="hx-group">More work</p><ol>'
             + ''.join(ix(s, n + 1 + len(key)) for n, s in enumerate(rest)) + '</ol></nav>')
    def facts(s):
        return (f'<dl class="fl-facts"><div>{ico("user")}<dt>My part</dt><dd>{B.ROLE[s][0]}</dd></div>'
                f'<div>{ico("pulse")}<dt>Status</dt><dd>{B.HOME[s][3]}</dd></div></dl>')
    def article(s, n, big, sep=False):
        tag, what, part, status = B.HOME[s]
        href = f'{R}work/{s}/index.html'
        media = key_media(R, s) if big else B.card_media(R, s)
        act = drip(href, 'Open the case' + ico('arrow')) if big else f'<a class="go" href="{href}">Open the case{ico("arrow")}</a>'
        return f'''
    <article class="hx-pj{' hx-key' if big else ''}{' hx-sep' if sep else ''}" id="{s}" data-slug="{s}" style="{css_ink(s)}">
      <a class="hx-media" href="{href}" data-fill data-cursor="Open case" aria-label="Open the {name_of(s)} case">{media}</a>
      <div class="hx-t"><div class="hx-id"><p class="hx-tag"><i>{n:02d}</i>{tag}</p><h2 class="hx-name">{name_of(s)}</h2><p class="hx-what">{what}</p></div>{facts(s)}</div>
      {act}
    </article>'''
    keys = ''.join(article(s, n + 1, True, n > 0) for n, s in enumerate(key))
    more = ''.join(article(s, n + 1 + len(key), False) for n, s in enumerate(rest))
    body = f'''
<div class="wrap hx">
  <aside class="hx-glass"><div class="hx-glass-in">
    <p class="fl-eyebrow"><span>{ico('pin')}Junior product designer (UX/UI) · Tallinn</span><span class="fl-live"><i aria-hidden="true"></i>Available now</span></p>
    <h1 class="hx-h" data-liquid>I don’t stop at the mockup.</h1>
    <p class="fl-sub">I design app and website interfaces, then build them into prototypes you can click.</p>
    <p class="fl-seek">{ico('flag')}<span>Looking for a junior role or an internship, in Tallinn or remote.</span></p>
    <div class="fl-acts">{drip('mailto:' + EMAIL, 'Email me' + ico('arrow'))}<a class="go" href="{R}cv.pdf">{ico('doc')}CV</a>{ext(LINKEDIN, ico('in') + 'LinkedIn', 'go')}</div>
    {index}
  </div></aside>
  <div class="hx-flow" id="work">
    <p class="hx-label">{ico('flag')}Start here: two projects, start to finish</p>{keys}
    <p class="hx-label hx-label-more">{ico('box')}More work, in the same format</p>
    <div class="hx-more">{more}
    </div>
  </div>
</div>
'''
    flow_page(R, (variant + '/' if variant else '') + 'index.html', 'Andrii Shnayder · junior product designer (UX/UI), Tallinn',
              'Junior product designer (UX/UI) in Tallinn. I design app and website interfaces, then build them into prototypes you can click.', body)

def rail_case(body, slug):
    """Case pages: the facts move into a rail that stays in place; the story flows on the right."""
    m = re.search(r'<header class="wrap case-head">(.*?)</header>', body, flags=re.S)
    if not m: return body
    inner = m[1]
    get = lambda pat: (re.search(pat, inner, flags=re.S) or [''])[0]
    back = get(r'<p class="back"[^>]*>.*?</p>')
    k = re.search(r'<p class="kicker"[^>]*><i>(.*?)</i><b>(.*?)</b>(?:<span>(.*?)</span>)?</p>', inner, flags=re.S)
    h1 = get(r'<h1[^>]*>.*?</h1>').replace('<h1', '<h1 data-liquid', 1)
    lead = get(r'<p class="lead"[^>]*>.*?</p>')
    links = get(r'<div class="links"[^>]*>.*?</div>')
    side = get(r'<div class="side"[^>]*>\s*<dl class="facts">.*?</dl>\s*</div>')
    rest = body[m.end():]
    nav = re.search(r'<nav class="next">.*?</nav>', rest, flags=re.S)
    nxt = ''
    if nav:
        rest = rest[:nav.start()] + rest[nav.end():]
        h = re.search(r'href="([^"]*work/([a-z-]+)/[^"]*)"', nav[0])
        if h: nxt = f'<a class="go cx-nx" href="{h[1]}">Next: {name_of(h[2])}{ico("arrow")}</a>'
    num, short, sub = (k[1], k[2], (k[3] or '').lstrip('· ').strip()) if k else ('', '', '')
    rail = (f'<aside class="cx-rail"><div class="cx-rail-in">{back}<p class="cx-n"><i>{num}</i>{short}</p>'
            f'<p class="cx-name">{name_of(slug)}</p><p class="cx-sub">{sub}</p>{links}{side}{nxt}</div></aside>')
    flow = f'<div class="cx-flow"><header class="case-head"><div class="title">{h1}{lead}</div></header>{rest}</div>'
    return f'<div class="wrap cx">{rail}{flow}</div>' + (nav[0] if nav else '')

def build_404_flow():
    R = '' if STANDALONE else '/Portfolia/'   # GitHub Pages serves 404.html at any depth, so its links cannot be relative
    big = drip_letters('404', {0: (.24, .12, .09), 1: (.4, 0, .09), 2: (.3, .12, .09)})
    body = f'''<section class="fl-404"><div class="wrap">
  <p class="big drips" aria-hidden="true">{big}<i class="pool"></i><svg><defs><linearGradient id="g404" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0"><stop offset="0" stop-color="#38bd95"/><stop offset=".55" stop-color="#8797f5"/><stop offset="1" stop-color="#ee8cbc"/></linearGradient></defs></svg></p>
  <div class="say"><h1>This page melted.</h1><p class="fl-sub">The link is old or mistyped. The work is still here.</p>{drip(R + 'index.html', 'Back to the work' + ico('arrow'))}</div>
</div></section>'''
    flow_page(R, '404.html', 'Not found · Andrii Shnayder', 'Page not found.', body)

def main():
    global OUT, SHARED, STANDALONE, NOINDEX
    ap = argparse.ArgumentParser(); ap.add_argument('--standalone'); ap.add_argument('--into'); a = ap.parse_args()
    if a.into:   # since 2026-12-06 Liquid lives in v6/ for comparison; the root belongs to version 7 (tools/build7.py)
        OUT, SHARED, NOINDEX = a.into.rstrip('/'), '../', True
        B.page = flow_page
        build_home_flow(); build_home_flow('shop'); build_home_flow('beauty')
        B.build_cases(); B.build_about()
        print('built', OUT); return
    if a.standalone:
        OUT, SHARED, STANDALONE = a.standalone.rstrip('/'), '', True
        if os.path.abspath(OUT) in (os.getcwd(), os.path.dirname(os.getcwd())): sys.exit('--standalone needs a folder of its own')
        if os.path.isdir(OUT): shutil.rmtree(OUT)
        ign = shutil.ignore_patterns('minu-vahetus', 'site.js', 'og.jpg', 'geologica-*', 'onest-*', 'schibsted-*', 'newsreader-*')
        shutil.copytree('assets', os.path.join(OUT, 'assets'), ignore=ign)
        for f in ('cv.pdf', 'favicon.svg'): shutil.copy(f, os.path.join(OUT, f))
    B.page = flow_page
    build_home_flow(); build_home_flow('shop'); build_home_flow('beauty')
    B.build_cases(); B.build_about(); build_404_flow()
    print('built', OUT or 'the site root')

if __name__ == '__main__':
    main()
