# Refresh apps/saar from LGF5411/Saar/src: the same code, in English, with Windows played by the portfolio desktop.
#   python3 _build/saar-copy.py /path/to/Saar/src
# Order: code patches (PRE) → whole sentences (saar-phrases.json) → words (saar-en.json) → patches for English input (POST).
# Every patch and phrase is checked: if Saar changed in that place, the script says where to look.
import json, os, re, shutil, subprocess, sys
src = os.path.abspath(sys.argv[1]); here = os.path.dirname(os.path.abspath(__file__)); dst = os.path.join(here, '..', 'apps', 'saar')
FILES = ['index.html', 'style.css', 'app.js', 'bug.js', 'icons.js', 'motion.js', 'translate.js', 'qr.js']
for f in FILES: shutil.copy(os.path.join(src, f), os.path.join(dst, f))
version = json.load(open(os.path.join(src, '..', 'package.json'), encoding='utf-8'))['version']
os.chdir(dst)
T = {f: open(f, encoding='utf-8').read() for f in FILES}
bad = []
def rep(f, a, b, n=1):
    if T[f].count(a) != n: bad.append(f'{f}: found {T[f].count(a)}×, expected {n}: {a[:90]}')
    T[f] = T[f].replace(a, b)
def sub(f, rx, b):
    T[f], n = re.subn(rx, lambda m: b, T[f], count=1, flags=re.S)
    if n != 1: bad.append(f'{f}: pattern not found: {rx[:90]}')

# ---------------- PRE: the browser instead of Windows ----------------
A = 'app.js'
# Everything Saar asks Windows for goes to the desktop around it (os/os.js, saarDo): copy, open a link, a mini window…
rep(A, "const invoke = T ? T.core.invoke : async () => null;", """const invoke = T ? T.core.invoke : async (cmd, args) => {      // portfolio: the desktop around the island plays Windows
  if (cmd !== 'note') { try { parent.postMessage({ saar: 'do', cmd, args: args || null }, '*'); } catch {} }
  if (cmd === 'mic_toggle') return !S.mic.muted;
  if (cmd === 'perf_access') return { access: 'ok', tool: true };
  if (cmd === 'quick_hotkey') return true;
  if (cmd === 'update_check') setTimeout(() => emitDemo('update', { state: 'latest' }), 900);
  return null;
};""")
rep(A, "const emitDemo = (name, payload) => (demoHandlers[name] || []).forEach((fn) => fn({ payload }));",
    "const emitDemo = (name, payload) => (demoHandlers[name] || []).forEach((fn) => fn({ payload }));\nwindow.saarEmit = emitDemo;      // portfolio: the desktop sends events the way Windows does (copied text, a closed mini window)\nwindow.saarDrop = (key) => { const n = S.notices.find((x) => x.key === key); if (!n) return; S.notices = S.notices.filter((x) => x !== n); if (S.current === n.id) S.current = null; };")
sub(A, r"    if \(!T\) \{            // просмотр в браузере: пример\n      S\.city = S\.city \|\| \{ name: '[^']+' \};", """    if (!T && !window.__saarSample) {   // portfolio: live weather for Tallinn
      S.city = S.city && S.city.lat ? S.city : { name: 'Tallinn', lat: 59.437, lon: 24.7536 };
    } else if (!T) {            // no connection: the sample
      S.city = S.city || { name: 'Tallinn' };""")
rep(A, """    invoke('note', { text: 'weather error ' + e });
  } finally {""", """    invoke('note', { text: 'weather error ' + e });
    if (!T && !window.__saarSample) { window.__saarSample = true; weatherBusy = false; return loadWeather(); }
  } finally {""")
rep(A, "const send = () => invoke('set_hit_rect', { x: rect[0], y: rect[1], w: rect[2], h: rect[3] });",
    "const send = () => { try { parent.postMessage({ saar: 'hit', mode: S.mode, rect }, '*'); } catch {} };")
rep(A, "  addTimer(25);\n", "  // portfolio: music first, timers are added by the visitor\n")
# The microphone belongs to Lobby: the desktop says when its window opens and closes, and the «Call» scene does the rest.
rep(A, "    S.mic = { app: 'Lobby', apps: ['Lobby'], muted: false }; S.callApp = 'Lobby';\n", "")
rep(A, "S.version = (boot && boot.version) || '';", f"S.version = (boot && boot.version) || '{version}';")
# The sample knows one game, so the Game page and the Game scene have something to show.
rep(A, "    const soon = (h) => Math.ceil((Date.now() + h * 3600e3) / 1800e3) * 1800e3;", """    S.gameExe = 'terraria.exe'; S.gameClose = { 'terraria.exe': ['chrome.exe'] };
    S.audio = { volume: 62, muted: false, device: 'Speakers (Realtek(R) Audio)' };
    const soon = (h) => {      // sample reminders stay in daytime: nobody calls mum at 02:30
      const d = new Date(Math.ceil((Date.now() + h * 3600e3) / 1800e3) * 1800e3), H = d.getHours();
      if (H >= 21) d.setDate(d.getDate() + 1);
      if (H >= 21 || H < 9) d.setHours(9 + h, 30, 0, 0);
      return d.getTime();
    };""")
sub(A, r"const plural = \(n, \[one, few, many\]\) => \{.*?\};", "const plural = (n, [one, few, many]) => (Math.abs(n) === 1 ? one : many);")
T[A] = T[A].replace("toLocaleDateString('ru-RU'", "toLocaleDateString('en-GB'").replace("&count=1&language=ru`", "&count=1&language=en`").replace(".replace('.', ',')", "")
rep(A, "Math.round(w.press * 0.75006) + ' мм'", "Math.round(w.press) + ' hPa'")
# Numbers the English way: 1,234.5
rep(A, "' ') + (f ? ',' + f : ''); };", "',') + (f ? '.' + f : ''); };")
rep(A, "raw.trim().toLowerCase().replace(/,/g, '.')", "raw.trim().toLowerCase().replace(/(\\d),(?=\\d{3}(?!\\d))/g, '$1').replace(/,/g, '.')")
# Reminders in English are inserted after the dictionary (below), so it can't touch them.
sub(A, r"function parseReminder\(raw\) \{.*?\n\}\n", "/*REMIND*/\n")
sub(A, r"const QUICK_HELP = \[.*?\n\];", "/*HELP*/")
sub(A, r"\|\| \(m = t\.match\(/\^\(\\d\+\(\?:\[\.,\]\\d\+\)\?\)\\s\*\(сек\\S\*\|мин\\S\*\|min\|ч\|час\\S\*\)\(\?:\\s\+\(\.\*\)\)\?\$/i\)\)", "|| (m = t.match(/*TIMER*/))")
# «Foreign» text for an English reader: anything that isn't English.
sub(A, r"function foreignText\(t\) \{.*?\n\}\n", "/*FOREIGN*/\n")
sub(A, r"  const tr = letters >= 16 && words >= 4 && latin / letters >= 0\.7\n", "  const tr = letters >= 16 && words >= 4 && foreignText(t)\n")
# The island dances on every PC, even with animation effects off; «Settings → Motion» still switches it.
rep('motion.js', "const windows = window.matchMedia('(prefers-reduced-motion: reduce)');", "const windows = { matches: false, addEventListener() {} };      // portfolio: motion is on by default everywhere")
rep('style.css', "html.demo body { background: linear-gradient(160deg, #6d8fb3, #c9a5b8 60%, #e8c9a0); }", "/* portfolio: transparent over the desktop */")
rep('index.html', '<html lang="ru">', '<html lang="en">')
# Translation: everything → English, English → Estonian.
rep('translate.js', "from = cyr ? (/[іїєґ]/i.test(text) ? 'uk' : 'ru') : 'autodetect', to = cyr ? 'en' : 'ru';", "english = !cyr && !foreignText(text), from = cyr ? (/[іїєґ]/i.test(text) ? 'uk' : 'ru') : english ? 'en' : 'autodetect', to = english ? 'et' : 'en';")
rep('translate.js', "const to = /[а-яёіїєґ]/i.test(text) ? 'en' : 'ru';", "const to = foreignText(text) ? 'en' : 'et';")
rep('translate.js', "const LANG = { ru: 'русский', en: 'английский' };", "const LANG = { en: 'English', et: 'Estonian' };")

# ---------------- sentences, then words ----------------
phrases = json.load(open(os.path.join(here, 'saar-phrases.json'), encoding='utf-8'))
for ru in sorted(phrases, key=len, reverse=True):
    hit = False
    for f in FILES:
        if ru in T[f]: T[f] = T[f].replace(ru, phrases[ru]); hit = True
    if not hit: bad.append('sentence not in Saar any more: ' + ru[:90])
for f in FILES: open(f, 'w', encoding='utf-8').write(T[f])
subprocess.run([sys.executable, os.path.join(here, 'ruruns.py'), 'apply', os.path.join(here, 'saar-en.json'), 'app.js', 'bug.js', 'index.html', 'translate.js', 'qr.js'], check=True, stdout=subprocess.DEVNULL)
for f in os.listdir('.'):
    if f.endswith('.miss.json'): os.remove(f)
T = {f: open(f, encoding='utf-8').read() for f in FILES}

# ---------------- POST: words left alone on purpose, and English input ----------------
rep(A, "`до ${clock(new Date(t.end))}`", "`until ${clock(new Date(t.end))}`")
T[A] = T[A].replace('% из ${', '% of ${').replace('} из ${', '} of ${')
rep(A, '/*REMIND*/', r"""function parseReminder(raw) {      // portfolio: the same reminders in English — «in 20 min», «at 18:00», «at 6 pm», «tomorrow at 9»
  let text = raw.trim().replace(/^remind(\s+me)?[,:]?\s*/i, ''), at = null;
  const now = new Date();
  let m = text.match(/\bin\s+(\d+)\s*(s|sec|m|min|h|hr|hour)[a-z]*\b/i);
  if (m) at = now.getTime() + Number(m[1]) * (/^s/i.test(m[2]) ? 1e3 : /^m/i.test(m[2]) ? 60e3 : 3600e3);
  else if ((m = text.match(/\b(tomorrow\s+)?at\s+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b(\s+tomorrow\b)?/i))) {
    const h = Number(m[2]) % (m[4] ? 12 : 24) + (/pm/i.test(m[4] || '') ? 12 : 0), d = new Date(now); d.setHours(h, Number(m[3] || 0), 0, 0);
    if (m[1] || m[5] || d <= now) d.setDate(d.getDate() + 1);
    if (Number(m[2]) < 24 && Number(m[3] || 0) < 60) at = d.getTime();
  }
  if (!at) return null;
  text = text.replace(m[0], ' ').replace(/\s+/g, ' ').trim().replace(/^(to|that)\s+/i, '');
  return { id: 'r' + Date.now(), at, text: text ? text.charAt(0).toUpperCase() + text.slice(1) : 'Reminder' };
}""")
rep(A, '/*HELP*/', """const QUICK_HELP = [
  ['timer', 'timer 25', 'timer 25'], ['focus', 'focus 50', 'focus 50', 'messages wait'], ['bell', 'remind me at 18:00 to call', 'remind me at 18:00 …'],
  ['gauge', '15% of 2400', '15% of 2400'], ['gauge', '100 usd in eur', '100 usd in eur'], ['translate', 'translate good morning', 'translate good morning'],
  ['crop', 'translate', 'translate', 'from the screen'], ['spark', 'claude ', 'claude …', 'a question for Claude'], ['crop', 'claude screen', 'claude screen'],
  ['sun', 'brightness 40', 'brightness 40'], ['volume', 'volume 30', 'volume 30'], ['clock', 'break', 'break', '5 minutes'], ['open', 'telegram', 'telegram', 'open an app'],
];""")
rep(A, '/*TIMER*/', r"/^(\d+(?:[.,]\d+)?)\s*(s|sec\S*|m|min\S*|h|hr\S*|hour\S*)(?:\s+(.*))?$/i")
rep(A, '/*FOREIGN*/', r"""// portfolio: text in another language = Cyrillic, or Latin letters without the small words English can't do without.
const EN_WORDS = /^(the|a|an|and|or|of|to|in|on|at|is|are|was|were|be|it|its|this|that|these|with|for|from|by|as|not|no|you|your|i|i’m|i'm|my|me|we|our|he|she|they|their|have|has|had|do|does|did|can|will|would|what|how|which|when|who|but|if|so|then|than|there|here|about|into|out|up|down|all|more|one|two|new|open|click|press|copy|work|works|design|designer|good|morning|hello)$/i;
function foreignText(t) {
  const letters = (t.match(/\p{L}/gu) || []).length, cyr = (t.match(/[а-яёіїєґ]/gi) || []).length;
  if (t.length < 12 || letters < 8 || /(https?:\/\/|www\.|@\w+\.\w|[{}<>=;$`|\\_]|--|\s-\w\b|^[a-z]:|^\/|\.(exe|dll|js|py|json|txt|png|jpg)\b)/i.test(t)) return false;
  if (cyr / letters > 0.5) return true;
  const words = t.toLowerCase().split(/[^\p{L}’']+/u).filter(Boolean);
  return words.length >= 4 && words.filter((w) => EN_WORDS.test(w)).length / words.length < 0.12;
}""")
# English quotes in everything a visitor reads (comments change too — harmless).
for f in ['app.js', 'translate.js', 'index.html']: T[f] = T[f].replace('«', '“').replace('»', '”')
for f in FILES: open(f, 'w', encoding='utf-8').write(T[f])

# ---------------- report ----------------
left = json.loads(subprocess.run([sys.executable, os.path.join(here, 'ruleft.py'), 'app.js', 'bug.js', 'translate.js', 'qr.js', 'index.html'], check=True, capture_output=True, text=True).stdout)
print(f'apps/saar = Saar {version}')
for x in bad: print('  ! ' + x)
for x in left: print('  untranslated  ' + x)
if bad or left: print('fix the lines above: sentences → _build/saar-phrases.json, words → _build/saar-en.json'); sys.exit(1)
