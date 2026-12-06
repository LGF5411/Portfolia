/* Version 7 · «From wire to light». Stages go structure → product → live: by time on the first screen and on case
   pages, by scroll in the scenes. Motion is on by default on every computer; the operating system's
   "reduce motion" setting is not read on purpose. Only the visitor's own choice (footer button) softens it. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  var soft = root.classList.contains('motion-soft');
  var fine = !!(W.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var raf = W.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  /* ---------- header: solid after the top, away on the way down */
  var top = $('.top'), menuB = $('.menu-b'), menu = $('#menu'), lastY = W.scrollY, open = false;
  function head() {
    var y = W.scrollY;
    if (!top) return;
    top.classList.toggle('solid', y > 30);
    if (!open && y > lastY + 6 && y > 320) top.classList.add('away');
    else if (y < lastY - 6 || y < 120) top.classList.remove('away');
    lastY = y;
  }
  function setMenu(on) {
    open = on; if (!menu) return;
    menu.hidden = !on; menuB.setAttribute('aria-expanded', on ? 'true' : 'false');
    menuB.querySelector('span').textContent = on ? 'Close' : 'Menu';
    if (on) top.classList.remove('away');
  }
  if (menuB) {
    menuB.addEventListener('click', function () { setMenu(!open); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { setMenu(false); menuB.focus(); } });
  }

  /* ---------- reveal; on touch a fast flick shows things at once instead of queueing animations */
  var velo = 0, lastS = W.scrollY, lastT = 0, burst = 0, burstT = 0;
  function show(el) {
    var now = Date.now();
    if (now - burstT > 120) { burst = 0; burstT = now; }
    burst += 1;
    if (!fine && (velo > 2.2 || burst > 6)) el.classList.add('now');
    el.classList.add('in');
  }
  var reveal = $$('[data-r], .word');
  if (soft || !('IntersectionObserver' in W)) reveal.forEach(function (el) { el.classList.add('in', 'now'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px 12% 0px', threshold: 0 });
    reveal.forEach(function (el) { io.observe(el); });
  }

  /* ---------- stages */
  var stages = $$('[data-stage]');
  function wrapOf(st) { return st.parentNode && st.parentNode.classList.contains('stage-w') ? st.parentNode : null; }
  function setPhase(st, ph) {
    if (st._ph === ph) return;
    st._ph = ph;
    st.classList.toggle('is-wire', ph >= 0);
    st.classList.toggle('is-dev', ph >= 1);
    st.classList.toggle('is-live', ph >= 2);
    var w = wrapOf(st); if (w) w.setAttribute('data-ph', String(Math.max(0, ph)));
    var hero = st.closest('[data-hero]'); if (hero) hero.classList.toggle('dev', ph >= 1);
    if (ph < 1) $$('.dev.lensing', st).forEach(function (x) { x.classList.remove('lensing'); });
    videos(st);
  }
  function videos(st) {
    $$('video.live', st).forEach(function (v) {
      var want = st._ph >= 2 && st._seen && !soft;
      if (want) {
        if (!v.src) { v.src = v.getAttribute('data-src'); v.preload = 'auto'; }
        if (!v._hooked) { v._hooked = 1; v.addEventListener('playing', function () { v.classList.add('on'); }); }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else {
        if (!v.paused) v.pause();
        if (st._ph < 2) v.classList.remove('on');
      }
    });
  }
  // what is on screen at all (videos pause off screen)
  if ('IntersectionObserver' in W) {
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var st = e.target; st._seen = e.isIntersecting; if (st._auto && e.isIntersecting && st._ph === undefined) runAuto(st); videos(st); });
    }, { threshold: 0.2 });
    stages.forEach(function (st) { vis.observe(st); });
  } else stages.forEach(function (st) { st._seen = true; });

  // first screen and case pages: the stage plays by itself, once, when it is seen
  function runAuto(st) {
    var w = wrapOf(st);
    if (soft) { setPhase(st, 2); if (w) w.style.setProperty('--pp', 1); return; }
    setPhase(st, -1);
    raf(function () {
      setTimeout(function () { setPhase(st, 0); if (w) w.style.setProperty('--pp', .33); }, 60);
      setTimeout(function () { setPhase(st, 1); if (w) w.style.setProperty('--pp', .66); }, 900);
      setTimeout(function () { setPhase(st, 2); if (w) w.style.setProperty('--pp', 1); }, 1700);
    });
  }
  stages.forEach(function (st) {
    if (st.hasAttribute('data-auto')) {
      st._auto = 1;
      var w = wrapOf(st); if (w) w.classList.add('auto');
      if (!('IntersectionObserver' in W)) runAuto(st);
    }
  });

  // scenes: the stage holds still while scrolling moves it from structure to product to live
  var scenes = $$('[data-scene]').map(function (sc) {
    return { el: sc, st: $('[data-stage]', sc), w: $('.stage-w', sc), beats: $$('.beat', sc), light: getComputedStyle(sc).getPropertyValue('--cl').trim(), b: -1 };
  });
  var ticking = false, tone = '', heroEl = $('[data-hero]'), heroLight = heroEl ? getComputedStyle(heroEl).getPropertyValue('--cl').trim() : '';
  function tick() {
    ticking = false;
    var vh = W.innerHeight, toneTo = '';
    if (heroEl) { var hr = heroEl.getBoundingClientRect(); if (hr.bottom > vh * 0.45) toneTo = heroLight; }
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i], r = s.el.getBoundingClientRect(), span = r.height - vh;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : (r.top < 0 ? 1 : 0);
      var ph;
      if (r.top >= vh) ph = -1;
      else if (r.top > vh * 0.3) ph = 0;
      else ph = p < 0.28 ? 1 : 2;
      if (soft) ph = r.top < vh ? 2 : -1;
      setPhase(s.st, ph);
      var b = soft ? -1 : Math.max(0, ph);
      if (b !== s.b && b >= 0) { s.b = b; s.beats.forEach(function (x, k) { x.classList.toggle('on', k === b); }); }
      if (s.w) s.w.style.setProperty('--pp', p.toFixed(3));
      if (r.top < vh * 0.5 && r.bottom > vh * 0.5) toneTo = s.light;
    }
    if (toneTo !== tone) { tone = toneTo; if (tone) root.style.setProperty('--tone', tone); else root.style.removeProperty('--tone'); }
  }
  function onScroll() {
    var now = Date.now(), y = W.scrollY;
    if (lastT) velo = Math.abs(y - lastS) / Math.max(1, now - lastT);
    lastS = y; lastT = now;
    head();
    if (!ticking && scenes.length) { ticking = true; raf(tick); }
  }
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', function () { if (scenes.length) raf(tick); }, { passive: true });
  head(); if (scenes.length) tick();

  /* ---------- the lens: hover a product to see its structure underneath */
  if (fine) $$('.dev').forEach(function (dv) {
    var scr = $('.scr', dv), st = dv.closest('[data-stage]');
    if (!scr || !$('.wire', scr)) return;
    var box = $('.vp', dv) || scr;   // on a phone the structure sits under the status bar
    var pend = null;
    scr.addEventListener('pointermove', function (e) {
      if (!st.classList.contains('is-dev')) return;
      pend = e;
      if (dv._f) return;
      dv._f = 1;
      raf(function () {
        dv._f = 0; if (!pend) return;
        var r = box.getBoundingClientRect();
        box.style.setProperty('--lx', (pend.clientX - r.left).toFixed(1) + 'px');
        box.style.setProperty('--ly', (pend.clientY - r.top).toFixed(1) + 'px');
        box.style.setProperty('--lr', Math.round(Math.max(54, Math.min(128, r.width * 0.135))) + 'px');
        dv.classList.add('lensing');
      });
    });
    scr.addEventListener('pointerleave', function () { pend = null; dv.classList.remove('lensing'); });
  });
  // on touch: a button shows the structure over the whole screen
  $$('.xray').forEach(function (b) {
    b.addEventListener('click', function () {
      var st = b.closest('[data-stage]'), on = !st.classList.contains('xray');
      st.classList.toggle('xray', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });

  /* ---------- videos in cards and case sections play while they are on screen */
  var autos = $$('video[data-auto]');
  if (autos.length && 'IntersectionObserver' in W) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !soft) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (!v.paused) v.pause();
      });
    }, { threshold: 0.25 });
    autos.forEach(function (v) { vio.observe(v); });
  }

  /* ---------- before / after slider (Bolt) */
  $$('[data-cmp]').forEach(function (c) {
    var i = $('input', c); if (!i) return;
    i.addEventListener('input', function () { c.style.setProperty('--p', i.value + '%'); });
  });

  /* ---------- a live prototype, opened on this page */
  $$('[data-live]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = b.getAttribute('data-live');
      var ov = d.createElement('div');
      ov.className = 'live-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Live prototype');
      ov.innerHTML = '<div class="live-bar"><b>Live prototype</b><a href="' + url + '" target="_blank" rel="noopener">Open in a new tab</a><button class="btn" type="button">Close</button></div><iframe title="Live prototype"></iframe>';
      $('iframe', ov).src = url;
      d.body.appendChild(ov); root.style.overflow = 'hidden';
      raf(function () { ov.classList.add('on'); });
      var x = $('.live-bar .btn', ov); x.focus();
      function close() { root.style.overflow = ''; ov.remove(); d.removeEventListener('keydown', key); b.focus(); }
      function key(e) { if (e.key === 'Escape') close(); }
      x.addEventListener('click', close); d.addEventListener('keydown', key);
    });
  });


  /* ---------- screens open large: click or tap, Esc or the cross to close, arrows for the next one */
  var SV = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var gal = $$('.sec .frame > img, .sec .phone-f img').filter(function (im) { return !im.closest('a, button, [data-cmp]'); });
  if (gal.length && typeof d.createElement('dialog').showModal === 'function') {
    var lb = d.createElement('dialog'), lbImg, lbCap, at = 0;
    lb.className = 'lb'; lb.setAttribute('aria-label', 'Screen, full size');
    lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>'
      + '<button class="lb-x" type="button" aria-label="Close">' + SV('<path d="M18 6 6 18M6 6l12 12"/>') + '</button>'
      + '<button class="lb-p" type="button" aria-label="Previous screen">' + SV('<path d="m15 18-6-6 6-6"/>') + '</button>'
      + '<button class="lb-n" type="button" aria-label="Next screen">' + SV('<path d="m9 18 6-6-6-6"/>') + '</button>';
    d.body.appendChild(lb);
    lbImg = $('img', lb); lbCap = $('figcaption', lb);
    if (gal.length < 2) lb.setAttribute('data-one', '');
    var put = function (k) {
      at = (k + gal.length) % gal.length;
      var im = gal[at], fc = im.closest('figure') && $('figcaption', im.closest('figure'));
      lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
      lbCap.innerHTML = fc ? fc.innerHTML : '';
    };
    var shut = function () { if (lb.open) lb.close(); };
    lb.addEventListener('close', function () { root.classList.remove('lb-open'); });
    $('.lb-x', lb).addEventListener('click', shut);
    $('.lb-p', lb).addEventListener('click', function () { put(at - 1); });
    $('.lb-n', lb).addEventListener('click', function () { put(at + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') shut(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); put(at - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); put(at + 1); }
    });
    gal.forEach(function (im, k) {
      var box = im.closest('.phone-f') || im.parentNode;
      box.classList.add('zoomable'); box.tabIndex = 0; box.setAttribute('role', 'button');
      box.setAttribute('aria-label', 'Open full size: ' + (im.alt || 'screen'));
      box.insertAdjacentHTML('beforeend', '<span class="zm" aria-hidden="true">' + SV('<path d="M15 3h6v6M21 3l-7 7M3 21l7-7M9 21H3v-6"/>') + '</span>');
      var open = function () { put(k); root.classList.add('lb-open'); lb.showModal(); };
      box.addEventListener('click', open);
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  /* ---------- copy the address */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy'), s = $('span', b), was = s.textContent;
      function done() { b.classList.add('done'); s.textContent = 'Copied'; setTimeout(function () { b.classList.remove('done'); s.textContent = was; }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {});
    });
  });

  /* ---------- the visitor's own motion switch */
  $$('[data-motion]').forEach(function (b) {
    b.textContent = soft ? 'Turn motion on' : 'Reduce motion';
    b.addEventListener('click', function () {
      try { if (soft) localStorage.removeItem('motion-pref'); else localStorage.setItem('motion-pref', 'reduce'); } catch (e) {}
      location.replace(location.pathname + location.search.replace(/([?&])motion=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash);
    });
  });
})();
