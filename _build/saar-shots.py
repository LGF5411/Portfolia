# Retake the Saar pictures (media/shots/saar-*.webp) and the link preview (media/og.jpg) from the live copy.
#   python3 -m http.server 8123 &   (in the repo root)
#   python3 _build/saar-shots.py http://127.0.0.1:8123/
# Needs: pip install playwright pillow fonttools brotli, and Chrome (CHROME=/path/to/chrome).
# saar-tabs.webp («twelve tabs, then five») is a one-off made from versions 0.21 and 0.31; it is not retaken here.
import datetime, io, os, sys
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
base = sys.argv[1]; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); out = os.path.join(root, 'media', 'shots')
utc = datetime.timezone.utc
img = lambda b: Image.open(io.BytesIO(b))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    ctx = lambda w, h, k: b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=k, timezone_id='Europe/Tallinn', locale='en-GB').new_page()
    def desk(w, h, k, at, sky):
        pg = ctx(w, h, k); pg.clock.install(time=at); pg.goto(base + 'index.html?sky=' + sky); pg.clock.run_for(7000); pg.wait_for_timeout(600)
        fr = [f for f in pg.frames if 'apps/saar' in f.url][0]; fr.evaluate("saarDrop('intro'); render()"); pg.clock.run_for(3000); pg.wait_for_timeout(500)
        return pg, fr
    # the card on the night sky
    pg, fr = desk(1920, 1080, 2, datetime.datetime(2026, 12, 21, 17, 40, tzinfo=utc), 'night')
    pg.add_style_tag(content='#desk, #top { visibility: hidden }')
    for name, js in [('home', "go('home'); setMode('open')"), ('scenes', "go('scenes')"), ('today', "go('day')"), ('music', "S.page = null; S.current = 'media'; render(); layout()")]:
        fr.evaluate(js); pg.clock.run_for(2600); pg.wait_for_timeout(400)
        x, h = fr.evaluate("(() => { const r = document.querySelector('#island').getBoundingClientRect(); return [r.x, r.height]; })()")
        img(pg.screenshot(clip={'x': 580 + x - 15, 'y': 0, 'width': 712, 'height': h + 22})).convert('RGB').save(os.path.join(out, f'saar-{name}.webp'), quality=86, method=6); print('saar-' + name)
    # the link preview
    pg, fr = desk(1920, 1008, 1, datetime.datetime(2026, 12, 21, 15, 50, tzinfo=utc), 'dusk')
    img(pg.screenshot()).convert('RGB').resize((1200, 630), Image.LANCZOS).save(os.path.join(root, 'media', 'og.jpg'), quality=88, optimize=True, progressive=True); print('og')
    # what I copied decides the buttons
    pg = ctx(760, 740, 2); pg.goto(base + 'apps/saar/index.html'); pg.wait_for_timeout(1500); pg.add_style_tag(content='html, body { background: transparent !important }')
    pg.evaluate('S.media = null; render()'); caps = []
    for label, text in [('A text', 'Product designer in Tallinn'), ('A link', 'https://lgf5411.github.io/Portfolia/'), ('A colour', '#FFB340'), ('A sum', '15% of 2400')]:
        pg.evaluate("t => { dropOff(); S.clips = []; saarEmit('clip', { text: t }); }", text); pg.wait_for_timeout(1300)
        caps.append((label, img(pg.screenshot(clip={'x': 0, 'y': 0, 'width': 760, 'height': 56}, omit_background=True))))
    b.close()
f = TTFont(os.path.join(root, 'os', 'fonts', 'onest-latin-wght-normal.woff2')); f.flavor = None; mem = io.BytesIO(); f.save(mem); mem.seek(0)
font = ImageFont.truetype(mem, 27); font.set_variation_by_axes([520])
wall = Image.open(os.path.join(root, 'assets', 'twilight.webp')).convert('RGB'); W, H = 1424, 892; k = W / wall.width * 1.25
pic = wall.resize((round(wall.width * k), round(wall.height * k)), Image.LANCZOS); x = (pic.width - W) // 2; pic = pic.crop((x, 0, x + W, H)); d = ImageDraw.Draw(pic)
for i, (label, cap) in enumerate(caps):
    y = 70 + i * 206; d.text((W / 2, y), label, font=font, fill=(196, 192, 226), anchor='mm'); pic.paste(cap, ((W - cap.width) // 2, y + 22), cap)
pic.save(os.path.join(out, 'saar-drop.webp'), quality=88, method=6); print('saar-drop')
