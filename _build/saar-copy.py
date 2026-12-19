# Refresh apps/saar from LGF5411/Saar/src: copy, English text, and the portfolio patches.
#   python3 _build/saar-copy.py /path/to/Saar/src
import os, shutil, subprocess, sys
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); dst = os.path.join(here, '..', 'apps', 'saar')
for f in ['index.html', 'style.css', 'app.js', 'bug.js', 'icons.js']: shutil.copy(os.path.join(src, f), os.path.join(dst, f))
os.chdir(dst)
s = open('app.js', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, 'Saar changed here, update the patch: ' + a[:70]
    s = s.replace(a, b)
rep("""    if (!T) {            // просмотр в браузере: пример
      S.city = S.city || { name: 'Таллинн' };""", """    if (!T && !window.__saarSample) {   // portfolio: live weather for Tallinn
      S.city = { name: 'Tallinn', lat: 59.437, lon: 24.7536 };
    } else if (!T) {            // просмотр в браузере: пример
      S.city = S.city || { name: 'Таллинн' };""")
rep("""  } catch (e) {
    invoke('note', { text: 'weather error ' + e });
  } finally {""", """  } catch (e) {
    invoke('note', { text: 'weather error ' + e });
    if (!T && !window.__saarSample) { window.__saarSample = true; weatherBusy = false; return loadWeather(); }
  } finally {""")
rep("const send = () => invoke('set_hit_rect', { x: rect[0], y: rect[1], w: rect[2], h: rect[3] });",
    "const send = () => { invoke('set_hit_rect', { x: rect[0], y: rect[1], w: rect[2], h: rect[3] }); try { parent.postMessage({ saar: 'hit', mode: S.mode, rect }, '*'); } catch {} };")
rep("function openMini(app) {\n  if (!T)", "function openMini(app) {\n  try { parent.postMessage({ saar: 'mini', id: app.id, name: app.name, url: app.url }, '*'); } catch {}\n  if (!T)")
rep("  addTimer(25);\n", "  // portfolio: music first, timers are added by the visitor\n")
rep("const still = window.matchMedia('(prefers-reduced-motion: reduce)');", "const still = { matches: false };   // portfolio: the island dances on every PC, even with animation effects off")
s = s.replace("toLocaleDateString('ru-RU'", "toLocaleDateString('en-GB'").replace("&count=1&language=ru`", "&count=1&language=en`")
import re
s = re.sub(r"const plural = \(n, \[one, few, many\]\) => \{.*?\};", "const plural = (n, [one, few, many]) => (Math.abs(n) === 1 ? one : many);", s, count=1)
open('app.js', 'w', encoding='utf-8').write(s)
c = open('style.css', encoding='utf-8').read().replace('@media (prefers-reduced-motion: reduce)', '@media (prefers-reduced-motion: reduce) and (max-width: 0px)').replace("html.demo body { background: linear-gradient(160deg, #6d8fb3, #c9a5b8 60%, #e8c9a0); }", "/* portfolio: transparent over the desktop */")
open('style.css', 'w', encoding='utf-8').write(c)
h = open('index.html', encoding='utf-8').read().replace('<html lang="ru">', '<html lang="en">')
open('index.html', 'w', encoding='utf-8').write(h)
subprocess.run([sys.executable, os.path.join(here, 'ruruns.py'), 'apply', os.path.join(here, 'saar-en.json'), 'app.js', 'bug.js', 'index.html'], check=True)
# after the dictionary: two words the dictionary leaves alone on purpose (they are also inside parsers)
t = open('app.js', encoding='utf-8').read()
t = t.replace("`до ${clock(new Date(t.end))}`", "`until ${clock(new Date(t.end))}`").replace('% из ${', '% of ${').replace('} из ${', '} of ${')
open('app.js', 'w', encoding='utf-8').write(t)
for f in os.listdir('.'):
    if f.endswith('.miss.json'): print('untranslated (comments are fine):', f); os.remove(f)
print('apps/saar refreshed; new Russian strings need lines in _build/saar-en.json')
