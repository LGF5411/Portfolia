#!/usr/bin/env python3
"""Version 7, «From wire to light» (since 2026-12-06): every project is shown twice, as its structure and as the product
that works, and scrolling goes from one to the other. The structure is traced from the live screen (tools/wires.py),
so the grey lines are the real layout, not a drawing. Texts come from tools/build.py, shared with the older versions.

    python3 tools/build7.py                  -> the site root: index, shop, beauty, work/*, about, 404
    python3 tools/build7.py --out DIR        -> the same pages into DIR (assets are linked from the root, for checks)
"""
import os, re, sys, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B
import wires as WR

ico, ext, LINKEDIN, EMAIL = B.ico, B.ext, B.LINKEDIN, B.EMAIL
B.ICONS.update({
 'doc': '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
 'layers': '<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/>',
 'image': '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 15.5-5-5-9 9"/>',
 'play': '<path d="M8 5.5v13l10-6.5z"/>',
 'pointer': '<path d="M6 3.5 18 10l-5.2 1.6L10.5 17z"/><path d="m13 12 4.5 5"/>',
 'down': '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
 'scan': '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M7.5 12h9"/>',
 'replay': '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
 'copy': '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15"/>',
 'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>', 'x': '<path d="M6 6l12 12M18 6 6 18"/>',
})

OUT = ''
ORDER = ['lobby', 'cosmetics', 'bolt', 'tallink', 'pilk', 'manguarvutid', 'restart']
NUM = {s: f'{i + 1:02d}' for i, s in enumerate(ORDER)}
NAME = {'cosmetics': 'Organic Shop', 'manguarvutid': 'Mänguarvutid.ee', 'bolt': 'Bolt', 'tallink': 'Tallink'}
def name(s): return NAME.get(s, B.BY[s]['name'])

# project colour: ink (buttons, numbers on light), light (the page tone while the project is on screen), glow (the light that comes on)
COL = {
 'lobby': ('#5146C8', '#ECEAF8', '#8F7FF2'),
 'cosmetics': ('#B0432A', '#FAEDE6', '#F49A6B'),
 'bolt': ('#147A4B', '#E7F3EB', '#43C985'),
 'tallink': ('#2B4699', '#E8ECF7', '#F0B95A'),
 'pilk': ('#8A2E8E', '#F6EAF5', '#D990DA'),
 'manguarvutid': ('#3452B5', '#EAEEFA', '#8AA6F5'),
 'restart': ('#41597A', '#EBEFF4', '#9BB0CA'),
}
def css_c(s): c = COL[s]; return f'--c:{c[0]};--cl:{c[1]};--cg:{c[2]}'

# frames: image (with extension), traced structure (or None), capture size, video (or None), alt text
FR = {
 'lobby-call': ('lobby/x-call.webp', 'lobby-call', 1280, 800, 'lobby/x-call', 'Lobby on Windows: a call with four friends as pixel beetles in an evening forest, the shared track in the header, the call chat below'),
 'lobby-pcall': ('lobby/x-pcall.webp', 'lobby-pcall', 393, 764, 'lobby/x-pcall', 'The same call on a phone, with the controls at thumb height'),
 'lobby-site': ('lobby/x-site.webp', 'lobby-site', 1440, 900, 'lobby/x-site', 'lobby-voice.online: the first screen, where the sky over a call turns from afternoon to night as the page scrolls'),
 'lobby-pmain': ('lobby/x-pmain.webp', 'lobby-pmain', 393, 764, None, 'Lobby on a phone: servers as a strip of circles, friends, chats, the running call in a bar at the bottom'),
 'os-home': ('cosmetics/sc-home.webp', 'os-home', 1440, 900, 'cosmetics/sc-home', 'Organic Shop concept: one dessert scrub per screen, with a ritual set of three products and one button beside it'),
 'os-pdp-m': ('cosmetics/sc-pdp-m.webp', 'os-pdp-m', 393, 764, None, 'A product page of the concept on a phone'),
 'os-shop': ('cosmetics/sc-shop.webp', 'os-shop', 1440, 900, None, 'The whole shop: six shelves with product counts, a sort, products with Add'),
 'os-home-m': ('cosmetics/sc-home-m.webp', 'os-home-m', 393, 764, None, 'The first screen of the concept on a phone'),
 'bolt-rides': ('bolt/x-rides.webp', 'bolt-rides', 1280, 800, 'bolt/rides', 'Bolt Rides concept: the page answers with a fare range for the visitor’s own route before any app'),
 'bolt-phone': ('bolt/x-drive.webp', 'bolt-drive-m', 393, 764, 'bolt/x-drive', 'The car-sharing page of the concept on a phone: hold to unlock, then the car on the map'),
 'tl-land': ('tallink/x-landing.webp', 'tl-land', 1440, 900, None, 'Tallink campaign landing page: a ferry at night whose lights on the water read as a pause sign'),
 'tl-film': ('tallink/paus-916.jpg', None, 720, 1280, 'tallink/paus-916', 'The 15-second campaign film, vertical'),
}
ST = {'hero': ('lobby-call', 'lobby-pcall'), 'lobby': ('lobby-site', 'lobby-pmain'),
      'cosmetics': ('os-home', 'os-pdp-m'), 'cosmetics-b': ('os-shop', 'os-home-m'),
      'bolt': ('bolt-rides', 'bolt-phone'), 'tallink': ('tl-land', 'tl-film')}
# redlines: real decisions from each project, pinned where they live on the screen (x %, y %, text, side of the label)
NOTES = {
 'lobby-call': [(66.6, 39.5, 'Speaking: one green ring, everywhere', 'l rl-d'), (77, 7.5, 'Music lives in the header', 'l rl-d')],
 'lobby-site': [(50, 56, 'Scrolling turns afternoon into night', 'r')],
 'os-home': [(81, 12, 'The ritual: three products, one button', 'l rl-d'), (8, 93, 'One dessert per screen', 'r')],
 'os-shop': [(30, 15.5, 'Shelves in the buyer’s words', 'r')],
 'bolt-rides': [(55.5, 61, 'Your own price before the QR code', 'r')],
 'tl-land': [(16, 92, 'One choice instead of a booking form', 'r'), (58.5, 62, 'Two reflections read as a pause sign', 'r')],
}

def frame(key, R, cls, eager=False):
    src, wire, w, h, video, alt = FR[key]
    late = wire is None
    lazy = '' if eager else ' loading="lazy"'
    v = (f'<video class="live" muted loop playsinline preload="none" data-src="{R}assets/work/{video}.mp4" '
         f'poster="{R}assets/work/{video}.jpg" aria-hidden="true"></video>') if video else ''
    wl = f'<div class="wire">{WR.svg(wire, 0.7)}</div><i class="ring" aria-hidden="true"></i>' if wire else ''
    notes = ''.join(f'<span class="rl rl-{side}" style="--x:{x}%;--y:{y}%" aria-hidden="true"><i></i><b>{t}</b></span>'
                    for x, y, t, side in NOTES.get(key, []))
    prod = f'<div class="prod"><img class="shot" src="{R}assets/work/{src}" alt="{alt}" width="{w}" height="{h}"{lazy} decoding="async">{v}</div>'
    if cls == 'phone':
        film = w / h > .52
        t = tones(os.path.join('assets/work', src), film)
        return (f'<figure class="dev phone{" late" if late else ""}" style="{tone_css(t)}">'
                + iph(f'<div class="vp{" film" if film else ""}">{wl}{prod}{notes}</div>') + '</figure>')
    return (f'<figure class="dev {cls}{" late" if late else ""}" style="--ar:{w}/{h}">'
            f'<div class="scr">{wl}{prod}{notes}</div></figure>')

# ---------------- an iPhone around every phone screen (15/16 Pro proportions, 393 × 852 pt screen)
SB = ('<i class="sb" aria-hidden="true"><svg class="sbs" viewBox="0 0 393 54" focusable="false"><text x="56" y="33.5" text-anchor="middle">9:41</text>'
      '<rect x="133.5" y="11" width="126" height="37" rx="18.5" fill="#000"/>'
      '<rect x="289" y="29.6" width="3.3" height="4.4" rx=".9"/><rect x="294.1" y="27.4" width="3.3" height="6.6" rx=".9"/>'
      '<rect x="299.2" y="25" width="3.3" height="9" rx=".9"/><rect x="304.3" y="22.6" width="3.3" height="11.4" rx=".9"/>'
      '<path d="M314.2 26.4A11 11 0 0 1 329.8 26.4M317.4 29.6A6.5 6.5 0 0 1 326.6 29.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>'
      '<circle cx="322" cy="33" r="1.7"/><rect x="335" y="22.5" width="24.5" height="12" rx="3.6" fill="none" stroke="currentColor" stroke-opacity=".38"/>'
      '<rect x="337" y="24.5" width="20.5" height="8" rx="2"/><rect x="360.6" y="26.6" width="1.6" height="3.8" rx=".8" fill-opacity=".4"/></svg></i>')
HI = '<i class="hi" aria-hidden="true"><svg class="his" viewBox="0 0 393 34" focusable="false"><rect x="129.5" y="21" width="134" height="5" rx="2.5"/></svg></i>'
def iph(screen):
    return ('<div class="iph"><i class="iph-b" aria-hidden="true"></i><div class="scr">' + screen + SB + HI + '</div>'
            '<i class="bt b1"></i><i class="bt b2"></i><i class="bt b3"></i><i class="bt b4"></i></div>')

_TONES = {}
def tones(path, film=False):
    """Status bar colour = the top of the screen it sits on; icons and the home bar dark or light to match."""
    if film: return '#000', '#fff', 'rgba(255,255,255,.92)', '#000', '720/1280'
    if path not in _TONES:
        from PIL import Image
        im = Image.open(path).convert('RGB'); w, h = im.size
        fits = abs(h / w - 764 / 393) < .03          # captured at the iPhone's real viewport: the page ends above the home bar
        top = im.crop((0, 0, w, max(2, int(h * .012)))).resize((1, 1), Image.BOX).getpixel((0, 0))
        bot = im.crop((0, int(h * (.975 if fits else .87)), w, int(h * (.995 if fits else .93)))).resize((1, 1), Image.BOX).getpixel((0, 0))
        lum = lambda c: (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255
        _TONES[path] = ('#%02x%02x%02x' % top, '#0b0b0d' if lum(top) > .55 else '#ffffff',
                        'rgba(11,11,13,.82)' if lum(bot) > .5 else 'rgba(255,255,255,.92)',
                        ('#%02x%02x%02x' % bot) if fits else 'transparent', f'{w}/{h}')
    return _TONES[path]
def tone_css(t): return f'--sbg:{t[0]};--sbc:{t[1]};--hic:{t[2]};--hbg:{t[3]};--ar:{t[4]}'

PHASE = (f'<ol class="phase" aria-hidden="true"><li>{ico("layers")}Structure</li><li>{ico("image")}Product</li>'
         f'<li>{ico("play")}Live</li><i class="bar"></i></ol>')

def stage(key, R, auto=False, eager=False, cap=''):
    d, p = ST[key]
    return (f'<div class="stage-w"><div class="stage" data-stage{" data-auto" if auto else ""}>'
            f'<i class="glow" aria-hidden="true"></i>{frame(d, R, "desk", eager)}{frame(p, R, "phone", eager)}'
            f'<button class="xray" type="button" aria-pressed="false">{ico("scan")}<span>Structure</span></button></div>'
            f'{PHASE}{cap}</div>')

def kicker(s, n=None):
    return f'<p class="kicker"><i>{n or NUM[s]}</i><b>{name(s)}</b><span>{B.HOME[s][0]}</span></p>'

HINT = f'<p class="hint">{ico("pointer")}<span>Hover a screen to see its structure. The grey layer is traced from the live page.</span></p>'

def hero(R, variant):
    lobby = variant == ''
    key = 'hero' if lobby else 'cosmetics'
    cap = ('<p class="cap"><b>On screen:</b> Lobby, my voice app, in one call on Windows and on a phone.</p>' if lobby else
           '<p class="cap"><b>On screen:</b> the Organic Shop concept, its first screen and a product page on a phone.</p>')
    mail = f'mailto:{EMAIL}'
    return f'''
<section class="hero" data-hero style="{css_c('lobby' if lobby else 'cosmetics')}">
  <div class="wrap hero-in">
    <div class="hero-t">
      <p class="eyebrow">{ico('pin')}<span>Junior product designer (UX/UI) · Tallinn</span><span class="avail"><i aria-hidden="true"></i>Available now</span></p>
      <h1>I don’t stop at the <em>mockup.</em></h1>
      <p class="sub">Each project here is shown twice: as its structure and as the working result. Scroll from one to the other.</p>
      <div class="acts"><a class="btn" href="#work">See the work{ico('down')}</a><a class="btn ghost" href="{mail}">{ico('mail')}Email me</a></div>
      <p class="seek">{ico('flag')}<span>Open to a junior role or an internship, in Tallinn or remote. <a href="{R}cv.pdf">CV (PDF)</a> · {ext(LINKEDIN, 'LinkedIn', 'tl')}</span></p>
    </div>
    <div class="hero-s">{stage(key, R, auto=True, eager=True, cap=cap + HINT)}</div>
  </div>
</section>'''

def index(R, scenes, more):
    def li(s, n, href):
        return (f'<li style="{css_c(s)}"><a href="{href}"><i>{n:02d}</i><span class="q">{B.BY[s]["q"]}</span>'
                f'<b>{name(s)}</b><em>{B.HOME[s][0]}</em>{ico("arrow")}</a></li>')
    a = ''.join(li(s, k + 1, f'#{s}') for k, (s, _) in enumerate(scenes))
    b = ''.join(li(s, k + 1 + len(scenes), f'{R}work/{s}/index.html') for k, s in enumerate(more))
    return f'''
<section class="index" id="work"><div class="wrap">
  <h2 class="label" data-r>{ico('flag')}Start here: four projects, start to finish</h2>
  <ol class="ix" data-r>{a}</ol>
  <h2 class="label" data-r>{ico('box')}More work, in the same format</h2>
  <ol class="ix ix-more" data-r>{b}</ol>
</div></section>'''

def scene(R, s, n, key):
    b, role = B.BRIEF[s], B.ROLE[s]
    return f'''
<article class="scene" id="{s}" data-scene style="{css_c(s)}">
  <div class="pin"><div class="wrap scene-in">
    <div class="scene-t">
      {kicker(s, f'{n:02d}')}
      <h2 class="q">{B.BY[s]['q']}</h2>
      <div class="beats">
        <div class="beat on"><p class="bl">{ico('layers')}The problem</p><p>{b[0]}</p></div>
        <div class="beat"><p class="bl">{ico('image')}What I did</p><p>{b[1]}</p></div>
        <div class="beat"><p class="bl">{ico('play')}Where it stands</p><p>{b[2]}</p></div>
      </div>
      <p class="part">{ico('user')}<span><b>My part.</b> {role[0]} {role[1]}</span></p>
      <a class="btn" href="{R}work/{s}/index.html">Open the case{ico('arrow')}</a>
    </div>
    <div class="scene-s">{stage(key, R)}</div>
  </div></div>
</article>'''

def card(R, s, n):
    href = f'{R}work/{s}/index.html'
    return f'''
    <article class="card" id="{s}" style="{css_c(s)}" data-r>
      <a class="card-m" href="{href}" tabindex="-1" aria-hidden="true">{B.card_media(R, s)}</a>
      {kicker(s, f'{n:02d}')}
      <h3 class="q"><a href="{href}">{B.BY[s]['q']}</a></h3>
      <p>{B.HOME[s][1]}.</p>
      <p class="st">{ico('pulse')}{B.HOME[s][3]}</p>
    </article>'''

VARIANTS = {
 '': dict(hero='', scenes=[('lobby', 'lobby'), ('cosmetics', 'cosmetics'), ('bolt', 'bolt'), ('tallink', 'tallink')],
          more=['pilk', 'manguarvutid', 'restart']),
 'shop': dict(hero='shop', scenes=[('cosmetics', 'cosmetics-b'), ('lobby', 'lobby'), ('bolt', 'bolt'), ('tallink', 'tallink')],
              more=['manguarvutid', 'pilk', 'restart']),
 'beauty': dict(hero='shop', scenes=[('cosmetics', 'cosmetics-b'), ('tallink', 'tallink'), ('lobby', 'lobby'), ('bolt', 'bolt')],
                more=['pilk', 'manguarvutid', 'restart']),
}

def build_home(variant=''):
    R = '../' if variant else ''
    V = VARIANTS[variant]
    scenes = ''.join(scene(R, s, k + 1, key) for k, (s, key) in enumerate(V['scenes']))
    more = ''.join(card(R, s, k + 1 + len(V['scenes'])) for k, s in enumerate(V['more']))
    body = f'''{hero(R, V['hero'])}
{index(R, V['scenes'], V['more'])}
{scenes}
<section class="more" id="more"><div class="wrap">
  <h2 class="label" data-r>{ico('box')}More work</h2>
  <div class="cards">{more}
  </div>
</div></section>
<section class="me"><div class="wrap me-in">
  <h2 class="label" data-r>{ico('user')}About me</h2>
  <p class="me-t" data-r>I’m Andrii, a Ukrainian living in Tallinn. I speak Estonian, English, Ukrainian and Russian. I have no commercial design experience yet. What I have is finished work, and a habit of building what I draw.</p>
  <a class="btn ghost" href="{R}about/index.html" data-r>More about me{ico('arrow')}</a>
</div></section>'''
    page(R, (variant + '/' if variant else '') + 'index.html', 'Andrii Shnayder · junior product designer (UX/UI), Tallinn',
         'Junior product designer (UX/UI) in Tallinn. Each project is shown twice: as its structure and as the working result.', body,
         tone='lobby' if V['hero'] == '' else 'cosmetics', home=True)

# ---------------- case pages (B.build_cases calls this through B.case)
CASE_STAGE = {'lobby': 'hero', 'cosmetics': 'cosmetics', 'bolt': 'bolt', 'tallink': 'tallink'}

def case7(slug, title_extra, facts, links, hero_media, sections, desc):
    R = '../../'; p = B.BY[slug]
    lead = B.LEADS.get(slug, title_extra)
    facts = [(i, k, re.sub(r'[.;]? AI: [A-Za-z, ]+$', '', v)) for i, k, v in facts if k not in ('Role', 'Who did what')]
    facts = [('user', 'Role', B.ROLE[slug][0])] + facts + [('tool', 'Development', B.ROLE[slug][1])]
    if slug in B.LIVE:
        links = f'<button class="btn" type="button" data-live="{B.LIVE[slug]}">Try it on this page{ico("arrow")}</button>' + links.replace('go fill', 'go')
    fl = ''.join(f'<div>{ico(i)}<dt>{k}</dt><dd>{v}</dd></div>' for i, k, v in facts)
    b = B.BRIEF.get(slug)
    brief = '' if not b else (f'<div class="wrap"><dl class="brief" data-r><div>{ico("layers")}<dt>The problem</dt><dd>{b[0]}</dd></div>'
                              f'<div>{ico("image")}<dt>What I did</dt><dd>{b[1]}</dd></div>'
                              f'<div>{ico("play")}<dt>Where it stands</dt><dd>{b[2]}</dd></div></dl></div>')
    if slug in CASE_STAGE:
        media = f'<div class="wrap case-stage"><div class="cs-in">{stage(CASE_STAGE[slug], R, auto=True, eager=True, cap=HINT)}</div></div>'
    else:
        media = f'<div class="wrap case-media"><div class="cs-in" data-r>{hero_media}</div></div>'
    nx = ORDER[(ORDER.index(slug) + 1) % len(ORDER)]
    body = f'''
<div class="case" style="{css_c(slug)}">
<header class="wrap case-head">
  <p class="back"><a href="{R}index.html#{slug}">{ico('back')}All work</a></p>
  <p class="kicker"><i>{NUM[slug]}</i><b>{name(slug)}</b><span>{p['kind']}</span></p>
  <h1 class="q">{p['q']}</h1>
  <p class="lead">{lead}</p>
  <div class="acts">{links}</div>
</header>
{media}
<div class="wrap"><dl class="facts" data-r>{fl}</dl></div>
{brief}
{B.proof(R, slug)}
{''.join(sections)}
<nav class="next" aria-label="Next project" style="{css_c(nx)}"><div class="wrap"><a href="{R}work/{nx}/index.html" data-r>
  <span class="kicker"><i>{NUM[nx]}</i>Next: {name(nx)}{ico('arrow')}</span><span class="q">{B.BY[nx]['q']}</span></a></div></nav>
</div>'''
    page(R, f'work/{slug}/index.html', f"{name(slug)} · Andrii Shnayder", desc, body, tone=slug)

def build_404():
    R = '/Portfolia/'   # GitHub Pages serves 404.html at any depth, so its links cannot be relative
    bars = ''.join(f'<path d="M{x} {y}H{x + w}" pathLength="1" style="--o:{o}"/>' for x, y, w, o in
                   [(40, 46, 120, .05), (40, 96, 228, .15), (40, 122, 196, .2), (40, 148, 214, .25), (64, 211, 92, .35)])
    body = f'''<section class="nf"><div class="wrap nf-in">
  <div class="stage" data-stage data-auto><figure class="dev desk" style="--ar:480/300"><div class="scr"><div class="wire">
    <svg class="wf" viewBox="0 0 480 300" aria-hidden="true" style="--sw:2"><g class="wb"><path d="M24 24H456V276H24Z" pathLength="1" style="--o:0"/><path d="M40 190H180V232H40Z" pathLength="1" style="--o:.3"/></g>
    <g class="wm"><path d="M300 70H440V230H300ZM300 70L440 230M440 70L300 230" pathLength="1" style="--o:.4"/></g><g class="wt" style="stroke-width:9">{bars}</g></svg>
  </div></div></figure></div>
  <div class="nf-t"><p class="kicker"><i>404</i><b>Not found</b></p><h1>This page never left the <em>mockup.</em></h1>
  <p class="sub">The link is old or mistyped. The work is still here, past the mockup.</p><a class="btn" href="{R}index.html">Back to the work{ico('arrow')}</a></div>
</div></section>'''
    page(R, '404.html', 'Not found · Andrii Shnayder', 'Page not found.', body)

# ---------------- the page shell
HEAD_JS = ("(function(d){d.classList.add('js','motion-ready');var q=location.search,s=null;try{s=localStorage.getItem('motion-pref')}catch(e){}"
           "if(/[?&]motion=reduce/.test(q)||(s==='reduce'&&!/[?&]motion=full/.test(q)))d.classList.add('motion-soft')})(document.documentElement)")
OLD_LINKS = ("(function(){var m=/[?&]for=(ecommerce|beauty)(&|$)/.exec(location.search);"
             "if(m)location.replace((m[1]==='beauty'?'beauty/':'shop/')+location.hash)})()")

def buttons(h):
    """Older markup in the shared texts uses go / go fill; here they are one button system."""
    h = h.replace('class="go fill"', 'class="btn"').replace('class="go"', 'class="btn ghost"')
    return h

PH_RE = re.compile(r'<div class="frame phone"([^>]*)>(<img[^>]*>|<video.*?</video>)</div>', re.S)
def phones(h, path):
    def f(m):
        extra, inner = m[1], m[2]
        src = re.search(r'(?:poster|src)="([^"]+)"', inner)[1]
        t = tones(os.path.normpath(os.path.join(os.path.dirname(path), src)))
        return f'<div class="phone-f"{extra} style="{tone_css(t)}">' + iph(f'<div class="vp">{inner}</div>') + '</div>'
    return PH_RE.sub(f, h)

def labelled(h):
    def f(m):
        nm = re.sub(r'<[^>]+>', '', m[3]).strip()
        return f'<a{m[1]} aria-label="{nm} (opens in a new tab)">{m[3]}</a>'
    return re.sub(r'<a([^>]*?target="_blank"[^>]*?)()>(.*?)<span class="sr"> \(opens in a new tab\)</span></a>', f, h, flags=re.S)

def page(R, path, title, desc, body, tone='', current='', home=False):
    mail = f'mailto:{EMAIL}'
    cur = lambda k: ' aria-current="page"' if current == k else ''
    old = f'<script>{OLD_LINKS}</script>\n' if path == 'index.html' else ''
    cls = 'home' if home else ('case-page' if path.startswith('work/') else '')
    tone_css = f' style="--tone:{COL[tone][1]}"' if tone in COL else ''
    doc = f'''<!doctype html>
<html lang="en" class="{cls}"{tone_css}>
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
<meta name="theme-color" content="#f5f3ee">
<link rel="icon" href="{R}favicon.svg" type="image/svg+xml">
<link rel="preload" href="{R}assets/fonts/schibsted-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{R}assets/fonts/newsreader-latin-wght-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{R}assets/css/v7.css?v=72">
<script>{HEAD_JS}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap top-in">
  <a class="me-l" href="{R}index.html"><b>Andrii Shnayder</b><span>Product designer, junior</span></a>
  <nav class="nav" aria-label="Main"><a href="{R}index.html#work"{cur('work')}>Work</a><a href="{R}about/index.html"{cur('about')}>About</a><a href="{R}cv.pdf">CV</a>{ext(LINKEDIN, 'LinkedIn', '')}</nav>
  <a class="btn s" href="{mail}">Email me</a>
  <button class="menu-b" type="button" aria-expanded="false" aria-controls="menu">{ico('menu')}<span>Menu</span></button>
</div></header>
<div class="menu" id="menu" hidden><nav aria-label="Menu"><a href="{R}index.html#work">Work</a><a href="{R}about/index.html">About</a><a href="{R}cv.pdf">CV (PDF)</a>{ext(LINKEDIN, 'LinkedIn', '')}<a href="{mail}">Email me</a></nav></div>
<main id="main">
{phones(buttons(body), path)}
</main>
<footer class="foot" id="contact"><div class="wrap">
  <div class="cta">
    <h2>Hiring a junior product designer?</h2>
    <p class="sub">Open to a junior role or an internship, in Tallinn or remote. Available now.</p>
    <div class="acts"><a class="btn" href="{mail}">{ico('mail')}Email me</a><button class="btn ghost copy" type="button" data-copy="{EMAIL}">{ico('copy')}<span>{EMAIL}</span></button>{ext(LINKEDIN, ico('in') + 'LinkedIn', 'btn ghost')}<a class="btn ghost" href="{R}cv.pdf">{ico('doc')}CV (PDF)</a></div>
  </div>
  <p class="word" aria-hidden="true">Andrii Shnayder</p>
  <div class="legal">
    <p>The Bolt, Tallink, Organic Shop and Mänguarvutid.ee projects are independent concepts, not affiliated with or endorsed by those companies.</p>
    <p><button class="motion" type="button" data-motion>Reduce motion</button></p>
    <p>© 2026 Andrii Shnayder · Tallinn</p>
  </div>
</div></footer>
<script src="{R}assets/js/v7.js?v=72" defer></script>
</body>
</html>
'''
    dest = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'w', encoding='utf8').write(labelled(doc))

def main():
    global OUT
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default=''); a = ap.parse_args()
    OUT = a.out
    B.page = page; B.case = case7
    for v in VARIANTS: build_home(v)
    B.build_cases(); B.build_about(); build_404()
    print('built', OUT or 'the site root')

if __name__ == '__main__':
    main()
