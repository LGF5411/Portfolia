/* Runs in <head> before the page paints, so nothing jumps after it shows:
   - "js": scripts work; - "os-win" / "os-other": the first button is the one that suits the visitor's system
     (Windows: download; others: open in browser); ?os=win|mac|other in the address shows another one for previews;
   - "motion-soft": the visitor paused animations (button in the footer, kept in localStorage) or ?motion=reduce.
     The system "reduce motion" setting is not used on purpose: on many PCs it is off by default and the site looked dead. */
(function () {
  var r = document.documentElement, q = location.search, soft = false, ua = navigator.userAgent || '', m;
  r.classList.add('js');
  try { soft = localStorage.getItem('motion-pref') === 'reduce' || localStorage.getItem('lobby-anim') === 'off'; } catch (e) {}
  if (/[?&]motion=reduce\b/.test(q)) soft = true; else if (/[?&]motion=full\b/.test(q)) soft = false;
  if (soft) r.classList.add('motion-soft');
  m = /[?&]os=(win|mac|other)\b/.exec(q);
  r.classList.add('os-' + ((m ? m[1] : (/Windows NT/.test(ua) && !/Windows Phone/.test(ua) ? 'win' : 'other')) === 'win' ? 'win' : 'other'));
})();
