# Films and pictures of the real apps, taken from this site's own copies. Every picture exists for each sky: dawn, day, dusk, night.
#   python3 -m http.server 8123 &                       (in the repo root)
#   python3 _build/film.py lobby|saar|solby|og [sky …]   → media/film/*.mp4, media/shots/*.webp, media/og.jpg
#   python3 _build/film.py lobby day --draft             → /tmp/film-*.png: the key moments, to look at before filming
# Needs: pip install playwright pillow opencv-python-headless, ffmpeg and Chrome (CHROME=/path/to/chrome).
# How it films: the page clock is stopped and stepped 1/30 s at a time, CSS animations are moved by hand, each frame is a screenshot.
# The last frames fade into the ones before the first frame, so a film loops without a jump and starts exactly like its poster.
import datetime, io, os, subprocess, sys
from PIL import Image
from playwright.sync_api import sync_playwright
BASE = os.environ.get('SITE', 'http://127.0.0.1:8123/'); ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); MEDIA = os.path.join(ROOT, 'media')
STEP = """(ms)=>{const w=window; w.__vt=(w.__vt||0)+ms; const docs=[document]; document.querySelectorAll('iframe').forEach(f=>{try{f.contentDocument&&docs.push(f.contentDocument)}catch(e){}});
 for(const d of docs) for(const a of d.getAnimations()){ if(a.__t0===undefined){ a.__t0=w.__vt-ms; try{a.pause()}catch(e){} a.__c0=a.currentTime||0; if(a.__c0>60) a.__c0=0; }
   const t=a.effect&&a.effect.getComputedTiming(), c=a.__c0+(w.__vt-a.__t0); if(t&&t.endTime!==Infinity&&c>=t.endTime){ try{a.finish()}catch(e){a.currentTime=t.endTime} } else a.currentTime=c; } }"""

def webp(png, name, width, q=82):
    im = Image.open(io.BytesIO(png)).convert('RGB'); im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(os.path.join(MEDIA, 'shots', name), quality=q, method=6); print(name)

class Cam:
    def __init__(s, url, at, mode, out=None, crf=21):
        s.p = sync_playwright().start(); s.b = s.p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        c = s.b.new_context(viewport={'width': 1280, 'height': 800}, device_scale_factor=1.5 if mode == 'poster' else 1, timezone_id='Europe/Tallinn', locale='en-GB')
        c.route('**/s2/favicons**', lambda r: r.fulfill(path=os.path.join(MEDIA, 'icons', ('solby' if 'solby' in r.request.url else 'lobby') + '-64.png')))
        s.mode, s.out, s.crf, s.ff, s.pre, s.tail, s.acc, s.marks = mode, out, crf, None, [], [], 0, 0
        s.pg = c.new_page(); t = datetime.datetime.fromisoformat(at); s.pg.clock.install(time=t); s.pg.goto(BASE + url); s.pg.wait_for_timeout(500); s.pg.clock.pause_at(t + datetime.timedelta(seconds=2))
    def step(s): s.acc += 1000 / 30; k = int(s.acc); s.acc -= k; s.pg.clock.run_for(k); s.pg.evaluate(STEP, k)
    def run(s, ms): [s.step() for _ in range(round(ms * 30 / 1000))]
    def grab(s): s.step(); return s.pg.screenshot(type='jpeg', quality=92)
    def preroll(s, n): s.pre = [s.grab() for _ in range(n)] if s.mode == 'film' else []
    def put(s, j):
        if not s.ff:
            s.ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(s.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', s.out + '.part.mp4'], stdin=subprocess.PIPE)
        s.ff.stdin.write(j)
    def frame(s):
        if s.mode != 'film': return s.step()
        s.tail.append(s.grab())
        if len(s.tail) > len(s.pre): s.put(s.tail.pop(0))
    def mark(s):
        if s.mode == 'draft': s.marks += 1; s.pg.screenshot(path=f'/tmp/film-{s.marks}.png')
    def end(s):
        if s.ff:
            import cv2, numpy as np
            D = lambda j: cv2.imdecode(np.frombuffer(j, np.uint8), 1)
            for i, j in enumerate(s.tail): k = (i + 1) / len(s.pre); k = k * k * (3 - 2 * k); s.put(cv2.imencode('.jpg', cv2.addWeighted(D(j), 1 - k, D(s.pre[i]), k, 0), [1, 94])[1].tobytes())
            s.ff.stdin.close(); assert s.ff.wait() == 0; os.replace(s.out + '.part.mp4', s.out); print(os.path.basename(s.out))
        s.b.close(); s.p.stop()

# ---------------- Lobby: a call in 8 seconds. Someone talks, a message, Den's clutch (silence for everyone), reactions, talk again.
LIGHT = {'dawn': ('04:15', '2026-07-06', 'light'), 'day': ('13:01', '2026-07-06', 'light'), 'dusk': ('22:45', '2026-07-06', 'light'), 'night': ('00:30', '2026-08-20', 'dark')}
def lobby(sky, mode):
    t, d, th = LIGHT[sky]
    c = Cam(f'apps/lobby/preview.html?lang=en&live=1&friends=1&n=4&terra=ready&roofdate={d}&rooftime={t}&theme={th}', f'2026-12-20T{t}:00+02:00', mode, os.path.join(MEDIA, 'film', f'lobby-{sky}.mp4'))
    js = c.pg.evaluate; js("() => { __ui.terra = false; __room.code = 'w4n8c2vqkzhtmprx'; window.say = (i) => __room.peers.forEach((p, k) => p.speaking = k === i); }"); c.run(4500)
    if mode == 'poster': webp(c.pg.screenshot(), f'lobby-{sky}.webp', 1680); return c.end()
    c.preroll(10)
    def go(sec):
        for _ in range(round(sec * 30)): js("() => { const m = __room.music, k = __room.clutch; if (!m.hold) m.position += 1 / 30; if (k) __room.clutch = { ...k, remaining: k.remaining - 1 / 30 }; }"); c.frame()
    go(1); c.mark(); js('() => say(1)'); go(1.1)
    js("() => { say(-1); __room.chat = [...__room.chat, { id: 'mk1', from: 'k', name: 'Kristjan', text: 'last round. Den, it’s you against two', at: new Date().toISOString(), mine: false }]; }"); go(.7); c.mark()
    js("() => { say(2); __room.music.hold = true; __room.clutch = { byName: 'Den', mine: false, remaining: 15 }; }"); go(.5); js('() => say(-1)'); go(1.9); c.mark()
    js("() => { __room.clutch = null; __room.music.hold = false; __room.reactions = { k: { id: 'trophy', at: 1 } }; }"); go(.3)
    js("() => { __room.reactions = { ...__room.reactions, m: { id: 'gg', at: 2 }, me: { id: 'fire', at: 3 } }; say(1); }"); go(1.3); c.mark(); js('() => say(2)'); go(1.2); c.mark(); c.end()

# ---------------- Saar: 13 seconds. Music, a copied text, a timer, the card. Filmed from the desktop itself, so the sky is the same.
HOUR = {'dawn': '08:40', 'day': '13:20', 'dusk': '15:50', 'night': '19:40'}
SAAR_CSS = '''#desk,#top,#dock,.win,#tour,#note{visibility:hidden!important} #saar{transform-origin:50% 0!important;pointer-events:none}
#cap{position:fixed;left:0;right:0;text-align:center;font:600 60px/1.16 Onest;letter-spacing:-.024em;color:var(--ink);z-index:99999;opacity:0;padding:0 150px;text-shadow:0 0 34px var(--halo),0 0 12px var(--halo)}
#cur{position:fixed;width:44px;height:44px;z-index:99999;opacity:0;filter:drop-shadow(0 4px 6px #0006)}'''
SAAR_JS = '''() => { document.body.insertAdjacentHTML('beforeend', '<div id="cap"></div><svg id="cur" viewBox="0 0 24 24"><path d="M4 2.5v17l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.3z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg>');
const c = document.querySelector('#cap'), s = document.querySelector('#saar'), cur = document.querySelector('#cur'), E = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10), M = (a, b, k) => a + (b - a) * k;
const CAPS = [[0, 2.55, 'What’s on right now'], [2.75, 5.35, 'Buttons for what I just copied'], [5.7, 7.9, 'A timer I can’t miss']];
window.film = (t) => { const a = E((t - 5.42) / .8) - E((t - 7.78) / .9), k = E((t - 7.78) / .9) - E((t - 11.5) / .95); s.style.transform = 'scale(' + (2.42 * (1 - a - k) + 1.5 * a + 1.34 * k).toFixed(4) + ')';
  let on = null; for (const q of CAPS) if (t >= q[0] - .001 && t < q[1]) on = q; if (t >= 12.45) on = CAPS[0];
  if (on) { if (c.textContent !== on[2]) c.textContent = on[2]; const v = on === CAPS[0] ? (t >= 12.45 ? E((t - 12.45) / .45) : 1 - E((t - 2.2) / .35)) : Math.min(E((t - on[0]) / .4), 1 - E((t - on[1] + .35) / .35)); c.style.opacity = v; c.style.top = (on === CAPS[2] ? 512 : 338) + 'px'; c.style.transform = 'translateY(' + ((1 - v) * (on === CAPS[0] && t < 12 ? -1 : 1) * 10).toFixed(2) + 'px)'; } else c.style.opacity = 0;
  const m = E((t - 6.75) / .8), out = E((t - 8.15) / .35), p = Math.max(0, 1 - Math.abs(t - 7.7) / .12); cur.style.opacity = Math.min(E((t - 6.75) / .25), 1 - out); cur.style.left = M(900, 560, m) + 'px'; cur.style.top = M(640, 238, m) + 'px'; cur.style.transform = 'scale(' + (1 - .14 * p) + ')'; }; film(0); }'''
def saar(sky, mode):
    c = Cam(f'index.html?sky={sky}&view=desktop', f'2026-12-21T{HOUR[sky]}:00+02:00', mode, os.path.join(MEDIA, 'film', f'saar-{sky}.mp4'), crf=25)
    f = [x for x in c.pg.frames if 'apps/saar' in x.url][0]; js = f.evaluate
    js("S.dock = [{ type: 'web', id: 'lobby', name: 'Lobby', url: 'https://lobby-voice.online' }, { type: 'web', id: 'solby', name: 'Solby', url: 'https://solby.app' }]")
    c.pg.add_style_tag(content=SAAR_CSS); c.pg.evaluate(SAAR_JS); c.run(3800); js("saarDrop('intro'); S.notices = []; S.clips = []; render()"); c.run(2600)
    if mode == 'poster': webp(c.pg.screenshot(), f'saar-film-{sky}.webp', 1280, 80); return c.end()
    c.preroll(8); t = [0.]
    def to(x):
        while t[0] < x - 1e-6: t[0] += 1 / 30; c.pg.evaluate('(t) => film(t)', round(t[0], 4)); c.frame()
    to(1.6); c.mark(); to(2.6); js("saarEmit('clip', { text: 'Product designer in Tallinn' })"); to(4.4); c.mark(); to(5.3); js("dropOff(); S.clips = []; addTimer(.004, 'Tea'); render()"); to(6.8); c.mark()
    to(7.72); js("S.timers = []; S.current = null; S.notices = []; go('home'); setMode('open')"); to(9.4); c.mark(); to(9.75); js("go('day')"); to(11.1); c.mark(); to(11.45); js("S.notices = []; setMode('compact')"); to(12.4); c.mark(); to(13.2); c.end()
    if mode == 'film':      # a light copy for the small window on the desktop and the phone widget
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', c.out, '-vf', 'scale=640:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', c.out.replace('.mp4', '-small.mp4')], check=True)

# ---------------- Solby: a new tab under each sky, two menus that hang from the frame, Guard
def solby(sky, mode):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        def shot(open_, at, ph, menus=()):
            c = b.new_context(viewport={'width': 1500, 'height': 943}, device_scale_factor=1.5, timezone_id='Europe/Tallinn', locale='en-GB'); pg = c.new_page(); c.route('**/s2/favicons**', lambda r: r.abort())
            pg.clock.install(time=datetime.datetime.fromisoformat(at)); pg.goto(BASE + 'index.html?sky=' + ph); pg.wait_for_timeout(1500); pg.evaluate('(w) => OS.open(w)', open_); pg.wait_for_timeout(2800)
            pg.evaluate("document.querySelector('.win').style.borderRadius = '0'; document.querySelector('#saar').style.visibility = 'hidden'"); r = pg.locator('.win').bounding_box(); yield pg.screenshot(clip=r)
            sh = [f for f in pg.frames if 'solby/shell' in f.url][0]
            for m in menus: sh.evaluate('(s) => document.querySelector(s).click()', m); pg.wait_for_timeout(1100); yield pg.screenshot(clip=r); pg.keyboard.press('Escape'); pg.mouse.click(r['x'] + r['width'] / 2, r['y'] + r['height'] - 60); pg.wait_for_timeout(500)
            c.close()
        at = {'dawn': '08:52', 'day': '12:30', 'dusk': '15:10', 'night': '21:40'}[sky]
        for png, name in zip(shot('solby', f'2026-12-21T{at}:00+02:00', sky, ('#skybtn', '#ybtn') if sky == 'dusk' else ()), (f'solby-{sky}.webp', 'solby-menu.webp', 'solby-rested.webp')): webp(png, name, 1680, 84)
        if sky == 'day':
            for png in shot('solby:https%3A%2F%2Fsteamcommunlty.com%2Ftradeoffer%2Fnew%2F', '2026-12-21T12:30:00+02:00', 'day'): webp(png, 'solby-guard.webp', 1680, 84)
        b.close()

def og():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox']); pg = b.new_context(viewport={'width': 1600, 'height': 840}, device_scale_factor=1.5, timezone_id='Europe/Tallinn', locale='en-GB').new_page()
        pg.clock.install(time=datetime.datetime.fromisoformat('2026-12-21T15:50:00+02:00')); pg.goto(BASE + 'index.html?sky=dusk'); pg.wait_for_timeout(3000); f = [x for x in pg.frames if 'apps/saar' in x.url][0]; f.evaluate("saarDrop('intro'); render()"); pg.wait_for_timeout(1500)
        Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((1200, 630), Image.LANCZOS).save(os.path.join(MEDIA, 'og.jpg'), quality=88, optimize=True, progressive=True); print('og.jpg'); b.close()

if __name__ == '__main__':
    what = sys.argv[1]; draft = '--draft' in sys.argv; skies = [a for a in sys.argv[2:] if not a.startswith('--')] or list(LIGHT)
    if what == 'og': og()
    for sky in skies if what != 'og' else []:
        for mode in ['draft'] if draft else ['once'] if what == 'solby' else ['poster', 'film']: globals()[what](sky, mode)
