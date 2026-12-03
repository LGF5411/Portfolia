/* Liquid: behaviour of the motion variant. Classic script, no modules, no fetch: it also works over file://.
   Full motion is the default on every device. Only the visitor's own "Reduce motion" choice softens it,
   never the system setting (on many Windows PCs that setting is off by default and would make the page dead). */
(function () {
  var root = document.documentElement, soft = root.classList.contains('motion-soft');
  var fine = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  var INK = window.FLOW_INK || {}, NS = 'http://www.w3.org/2000/svg';
  var raf = function (f) { return window.requestAnimationFrame(f); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function play(v) { if (!v) return; v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function slugOf(h) { var m = /work\/([a-z-]+)\//.exec(h || ''); return m ? m[1] : null; }
  function inkOf(s) { return INK[s] || ['#084f3f', '#86dcc1', '#bfeedd']; }

  /* 1. Reduce motion: the visitor's switch in the footer. */
  $$('[data-motion]').forEach(function (b) {
    b.textContent = soft ? 'Turn full motion on' : 'Reduce motion';
    b.setAttribute('aria-pressed', soft ? 'true' : 'false');
    b.addEventListener('click', function () {
      try { localStorage.setItem('motion-pref', soft ? 'full' : 'reduce'); } catch (e) {}
      location.href = location.pathname + location.hash;
    });
  });

  /* 2. Media fade in once (threshold 0 plus a sweep, so nothing can stay hidden on a tall screen). Text never waits. */
  var items = $$('[data-r]');
  function show(el) { el.classList.add('in'); }
  if (!('IntersectionObserver' in window)) items.forEach(show);
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }
  function sweep() {
    var vh = innerHeight;
    items.forEach(function (el) { if (!el.classList.contains('in') && el.getBoundingClientRect().top < vh) show(el); });
    fills.forEach(function (f) { if (!f.done && f.el.getBoundingClientRect().top < vh * .86) f.go(); });
  }

  /* 3. Videos play only while they are on screen. With reduced motion nothing plays by itself. */
  var vids = $$('video[data-auto]');
  if (soft) vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = !v.closest('a'); });
  else if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
    }, { threshold: .2 });
    vids.forEach(function (v) { v.muted = true; vio.observe(v); });
  }

  /* 4. Pour: a screen fills from the bottom like a glass, the surface waving while it rises. */
  function surface(W, k, n, level, amp, ph, fq) {
    var x = W * k / n;
    return [x, level + amp * Math.sin(k / n * Math.PI * 2 * fq + ph) * (.55 + .45 * Math.sin(Math.PI * k / n))];
  }
  function pourIn(el, front, color, dur, done) {
    dur *= window.FLOW_SLOW || 1;                                        /* preview hook: FLOW_SLOW = 6 to study a pour */
    var W = el.offsetWidth, H = el.offsetHeight, A = Math.min(26, H * .065), fq = 1.1 + Math.random() * .5,
        ph0 = Math.random() * 6, t0 = null, stop = false, n = 30;
    if (front) { front.style.setProperty('--fc', color); front.style.opacity = '1'; }
    el.style.clipPath = 'path("M0 0Z")';
    function end() {
      stop = true; el.style.clipPath = '';
      if (front) { front.style.opacity = '0'; front.style.clipPath = ''; }
      if (done) { var d = done; done = null; d(); }
    }
    function step(now) {
      if (stop) return;
      if (t0 === null) t0 = now;
      try {
        var e = clamp((now - t0) / dur, 0, 1), k = ease(e), level = (H + A) - (H + 2 * A) * k,
            amp = A * Math.sin(Math.PI * k), ph = ph0 + now / 230, d = 'M0 ' + (H + 2), p, q, k2;
        for (k2 = 0; k2 <= n; k2++) { p = surface(W, k2, n, level, amp, ph, fq); d += ' L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
        el.style.clipPath = 'path("' + d + ' L' + W + ' ' + (H + 2) + ' Z")';
        if (front) {
          var t = 8 + 16 * Math.sin(Math.PI * k), top = '', bot = '';
          for (k2 = 0; k2 <= n; k2++) { p = surface(W, k2, n, level, amp, ph, fq); top += (k2 ? ' L' : 'M') + p[0].toFixed(1) + ' ' + (p[1] - 1).toFixed(1); }
          for (k2 = n; k2 >= 0; k2--) { q = surface(W, k2, n, level, amp * .6, ph + .9, fq); bot += ' L' + q[0].toFixed(1) + ' ' + (q[1] + t * (.7 + .3 * Math.sin(k2 * .7 + ph))).toFixed(1); }
          front.style.clipPath = 'path("' + top + bot + ' Z")';
        }
        if (e < 1) raf(step); else end();
      } catch (x) { end(); }
    }
    raf(step);
    return end;
  }

  /* 5. Liquid in the headline: the lower part of the letters holds the colour of the project in view.
        On scroll it drains and refills with the next project's colour. The index on the left follows along. */
  var liq = $$('[data-liquid]'), hl = $('.hx-h'), pjs = $$('.hx-pj'), ix = {}, cur = null;
  $$('[data-ix]').forEach(function (a) { ix[a.getAttribute('data-ix')] = a; });
  if (hl && pjs[0]) { cur = pjs[0].getAttribute('data-slug'); hl.style.setProperty('--lqc', inkOf(cur)[0]); root.style.setProperty('--b3', inkOf(cur)[2]); }
  liq.forEach(function (h) {
    var html = h.innerHTML;
    h.innerHTML = '<span class="lq-base">' + html + '</span><span class="lq-fill" aria-hidden="true">' + html + '</span>';
    if (!soft) { h.classList.add('lq-on', 'drain'); setTimeout(function () { h.classList.remove('drain'); }, 350); }
  });
  function pourColour(h, col) {
    if (!h) return;
    if (soft) { h.style.setProperty('--lqc', col); return; }
    clearTimeout(h._t); h.classList.add('drain');
    h._t = setTimeout(function () { h.style.setProperty('--lqc', col); h.classList.remove('drain'); }, 470);
  }
  /* a sticky column taller than the window sticks by its bottom edge, so nothing in it is ever out of reach */
  var sticks = $$('.hx-glass-in, .cx-rail-in');
  function fitSticky() { sticks.forEach(function (el) { el.style.top = Math.min(94, innerHeight - el.offsetHeight - 24) + 'px'; }); }
  if (sticks.length) { fitSticky(); addEventListener('resize', fitSticky); addEventListener('load', fitSticky); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSticky); }
  function track() {
    if (!pjs.length) return;
    var line = innerHeight * .45, pick = pjs[0], k, r;
    for (k = 0; k < pjs.length; k++) { r = pjs[k].getBoundingClientRect(); if (r.top <= line) pick = pjs[k]; }
    var s = pick.getAttribute('data-slug'), pr = pick.getBoundingClientRect();
    if (ix[s]) ix[s].style.setProperty('--prog', clamp((line - pr.top) / pr.height, 0, 1).toFixed(3));
    for (var q in ix) ix[q].classList.toggle('on', q === s);
    if (s === cur) return;
    cur = s; var c = inkOf(s); root.style.setProperty('--b3', c[2]); pourColour(hl, c[0]);
  }

  /* 6. Project screens pour in the first time they come into view (the ones already on screen stay as they are). */
  var fills = [];
  if (!soft) $$('[data-fill]').forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight) return;          /* already seen: leave it alone */
    var f = { el: el, done: false }, front = document.createElement('i');
    front.className = 'pour-front'; front.setAttribute('aria-hidden', 'true'); el.appendChild(front);
    el.style.clipPath = 'path("M0 0Z")';
    f.go = function () { if (f.done) return; f.done = true; pourIn(el, front, inkOf(slugOf(el.getAttribute('href')))[1], 1100); };
    fills.push(f);
  });
  if (fills.length && 'IntersectionObserver' in window) {
    var fio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { fio.unobserve(e.target); fills.forEach(function (f) { if (f.el === e.target) f.go(); }); } });
    }, { threshold: 0, rootMargin: '0px 0px -14% 0px' });
    fills.forEach(function (f) { fio.observe(f.el); });
  }

  /* 7. The ink behind the page follows the pointer a little, and takes the colour of what you look at. */
  var bg = $('.fl-bg'), bp = $('.fl-bg .bp');
  if (bp && fine && !soft) (function () {
    var x = innerWidth * .6, y = innerHeight * .3, tx = x, ty = y, run = false;
    function loop() {
      x += (tx - x) * .05; y += (ty - y) * .05;
      bp.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) + Math.abs(ty - y) > .4) raf(loop); else run = false;
    }
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY; root.classList.add('has-pointer');
      if (!run) { run = true; raf(loop); }
    }, { passive: true });
  })();
  /* 8. Hairlines ripple like a water surface when you scroll fast, then settle flat. */
  var lines = [];
  if (!soft) $$('.sec, .next, .hx-sep').forEach(function (s) {
    var svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 'fl-wline'); svg.setAttribute('viewBox', '0 0 1000 40'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', 'M0 20 L1000 20'); svg.appendChild(p); s.insertBefore(svg, s.firstChild); s.classList.add('has-wave');
    lines.push({ s: s, p: p, a: 0, ph: Math.random() * 6 });
  });
  var energy = 0, wRun = false;
  function stir(dy) { if (!lines.length) return; energy = Math.min(1, energy + Math.abs(dy) / 320); if (!wRun && energy > .02) { wRun = true; raf(ripple); } }
  function ripple() {
    energy *= .95; var vh = innerHeight;
    lines.forEach(function (w) {
      var r = w.s.getBoundingClientRect(); if (r.top > vh + 30 || r.top < -30) return;
      w.a += (energy * 13 - w.a) * .2; w.ph += .07 + energy * .22;
      var d = 'M0 20', n = 48;
      for (var k = 1; k <= n; k++) { var t = k / n; d += ' L' + (t * 1000).toFixed(0) + ' ' + (20 + w.a * Math.sin(t * Math.PI * 2 * 3.4 + w.ph) * Math.sin(Math.PI * t)).toFixed(2); }
      w.p.setAttribute('d', d);
    });
    if (energy > .004) raf(ripple);
    else { wRun = false; lines.forEach(function (w) { w.a = 0; w.p.setAttribute('d', 'M0 20 L1000 20'); }); }
  }

  /* 9. Head hides on the way down and comes back on the way up; the dock keeps contact in reach. */
  var head = $('.fl-head'), dock = $('.fl-dock'), top0 = $('.hx-glass .fl-acts, .cx-flow .case-head, .about, .fl-404'), foot = $('.fl-foot'),
      lastY = scrollY, ticking = false, menuOpen = false;
  function update() {
    ticking = false;
    var y = scrollY, dy = y - lastY, vh = innerHeight; lastY = y;
    if (head) { head.classList.toggle('is-solid', y > 8); if (!menuOpen && Math.abs(dy) > 3) head.classList.toggle('is-hidden', dy > 0 && y > 160); }
    if (dock) {
      var past = top0 ? top0.getBoundingClientRect().bottom < vh * .25 : y > vh;
      var near = foot ? foot.getBoundingClientRect().top < vh * .9 : false;
      dock.classList.toggle('on', past && !near);
    }
    if (bg) bg.style.setProperty('--page', (y / Math.max(1, root.scrollHeight - vh)).toFixed(4));
    sweep(); stir(dy); drips(); track();
  }
  function onScroll() { if (!ticking) { ticking = true; raf(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('load', update);

  /* 10. Phone menu: Menu opens a full screen list; links, Close and Esc shut it. */
  var menu = $('#fl-menu'), mb = $('.fl-menu-b'), mx = $('.fl-menu-x');
  function setMenu(on) {
    if (!menu) return;
    menuOpen = on; menu.classList.toggle('open', on); menu.setAttribute('aria-hidden', on ? 'false' : 'true');
    if (on) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
    if (mb) mb.setAttribute('aria-expanded', on ? 'true' : 'false');
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) { head.classList.remove('is-hidden'); var f = $('nav a', menu); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60); }
    else if (mb) mb.focus({ preventScroll: true });
  }
  if (mb) mb.addEventListener('click', function () { setMenu(true); });
  if (mx) mx.addEventListener('click', function () { setMenu(false); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  /* 11. Buttons drip once by themselves: the first one shortly after load, the rest on phones as they come into view. */
  var heroDrip = $('.hx-glass .drip, .cx-rail .drip, .about .drip, .fl-404 .drip');
  function wet(el, ms) { el.classList.add('wet'); setTimeout(function () { el.classList.remove('wet'); }, ms || 2600); }
  if (!soft) {
    if (heroDrip) setTimeout(function () { wet(heroDrip, 2300); }, 1200);
    if (!fine && 'IntersectionObserver' in window) {
      var dio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { dio.unobserve(e.target); setTimeout(function () { wet(e.target, 2600); }, 300); } });
      }, { threshold: .9 });
      $$('.drip').forEach(function (d) { if (d !== heroDrip && !d.closest('.fl-dock, .fl-head, .fl-menu')) dio.observe(d); });
    }
  }

  /* 12. The veil: between pages the next project's colour rises like a wave, and drains away on the new page. */
  var veil = $('.fl-veil');
  if (root.classList.contains('veiled')) setTimeout(function () { root.classList.remove('veiled'); }, 1100);
  if (veil && !soft) document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a'); if (!a || a.target || a.hasAttribute('download')) return;
    var h = a.getAttribute('href') || '';
    if (!h || h.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(h) || /\.pdf($|[?#])/i.test(h)) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.protocol !== location.protocol || (u.protocol !== 'file:' && u.host !== location.host)) return;
    if (u.pathname === location.pathname && u.hash) return;
    e.preventDefault();
    var c = inkOf(slugOf(u.pathname))[2];
    root.style.setProperty('--veil', c); veil.classList.add('rise');
    try { sessionStorage.setItem('veil', c); } catch (x) {}
    setTimeout(function () { location.href = u.href; }, 440);
    setTimeout(function () { veil.classList.remove('rise'); }, 4000);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { if (veil) veil.classList.remove('rise'); root.classList.remove('veiled'); } });

  /* 13. Before and after: the line between versions bends like liquid while you drag it. */
  $$('[data-cmp]').forEach(function (c) {
    var r = c.querySelector('input[type=range]'), bar = c.querySelector('.bar'), last = +r.value, a = 0, run = false, p = null;
    if (!soft && bar) {
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 24 100'); svg.setAttribute('preserveAspectRatio', 'none');
      p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M12 0 L12 100'); svg.appendChild(p); bar.appendChild(svg); c.classList.add('has-wave');
    }
    function loop() { a *= .86; p.setAttribute('d', 'M12 0 Q' + (12 + a).toFixed(2) + ' 25 12 50 T12 100'); if (Math.abs(a) > .05) raf(loop); else { run = false; p.setAttribute('d', 'M12 0 L12 100'); } }
    function set() {
      c.style.setProperty('--p', r.value + '%'); var v = +r.value; a = clamp(a + (v - last) * 1.8, -16, 16); last = v;
      if (p && !run) { run = true; raf(loop); }
    }
    r.addEventListener('input', set); set();
  });

  /* 14. "Try it on this page": the live prototype loads into the frame only when asked, and pours in. */
  $$('[data-live]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = b.getAttribute('data-live'), box = $('.case-hero');
      if (!box || innerWidth < 900) { window.open(url, '_blank', 'noopener'); return; }
      box.innerHTML = '<div class="frame wide live"><iframe title="Live prototype" src="' + url + '"></iframe></div><p class="small livenote">This is the real thing, running inside the page. Click around.</p>';
      box.classList.add('in'); box.scrollIntoView({ behavior: soft ? 'auto' : 'smooth', block: 'center' });
      b.disabled = true; var l = b.querySelector('.drip-label'); (l || b).textContent = 'Running below';
      if (!soft) pourIn(box.querySelector('.frame'), null, '', 1000);
    });
  });

  /* 15. A drop of water as a magnifier over the screenshots on case pages (mouse only). */
  if (fine) (function () {
    var imgs = $$('.case-hero .frame > img, .sec figure .frame > img').filter(function (im) { return !im.closest('.cmp'); });
    if (!imgs.length) return;
    var lens = document.createElement('div'); lens.className = 'fl-lens'; lens.setAttribute('aria-hidden', 'true'); document.body.appendChild(lens);
    var cur = null, z = 2;
    function move(e) {
      if (!cur) return;
      var r = cur.getBoundingClientRect(), nw = cur.naturalWidth || r.width, nh = cur.naturalHeight || r.height,
          s = Math.max(r.width / nw, r.height / nh), dw = nw * s, dh = nh * s, posY = /top/.test(getComputedStyle(cur).objectPosition) ? 0 : .5,
          ox = (r.width - dw) / 2, oy = (r.height - dh) * posY, lx = e.clientX - r.left - ox, ly = e.clientY - r.top - oy;
      z = clamp(nw / dw * 1.05, 1.6, 2.4);
      lens.style.backgroundSize = (dw * z).toFixed(0) + 'px ' + (dh * z).toFixed(0) + 'px';
      lens.style.backgroundPosition = (105 - lx * z).toFixed(1) + 'px ' + (105 - ly * z).toFixed(1) + 'px';
      lens.style.translate = e.clientX + 'px ' + e.clientY + 'px';
    }
    imgs.forEach(function (im) {
      im.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; cur = im; lens.style.backgroundImage = 'url("' + (im.currentSrc || im.src) + '")'; move(e); lens.classList.add('on'); });
      im.addEventListener('pointermove', move);
      im.addEventListener('pointerleave', function () { cur = null; lens.classList.remove('on'); });
    });
    addEventListener('scroll', function () { if (cur) { cur = null; lens.classList.remove('on'); } }, { passive: true });
  })();

  /* 16. "Open case" label that rides the pointer over project screens (mouse only). */
  if (fine) (function () {
    var targets = $$('[data-cursor]'); if (!targets.length) return;
    var c = document.createElement('div'); c.className = 'fl-cur'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    targets.forEach(function (a) {
      a.addEventListener('pointerenter', function () { c.textContent = a.getAttribute('data-cursor') + '  →'; c.style.background = inkOf(slugOf(a.getAttribute('href')))[0]; c.classList.add('on'); });
      a.addEventListener('pointerleave', function () { c.classList.remove('on'); });
      a.addEventListener('pointermove', function (e) { c.style.translate = (e.clientX + 16) + 'px ' + (e.clientY + 16) + 'px'; });
    });
  })();

  /* 17. Copy the e-mail address (mailto does nothing on many office PCs). */
  $$('[data-copy]').forEach(function (b) {
    var tip = b.querySelector('small');
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy');
      function ok() { if (tip) { tip.textContent = 'Copied'; setTimeout(function () { tip.textContent = 'Copy'; }, 1800); } }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, function () { location.href = 'mailto:' + t; });
      else location.href = 'mailto:' + t;
    });
  });

  /* 18. The wordmark at the bottom (and the 404) drips: drips grow as you reach it, then drops fall. */
  var dripSets = $$('.drips').map(function (box) {
    var svg = box.querySelector('svg'), grad = svg.querySelector('linearGradient'), picks = $$('[data-d]', box), ps = [], fs = [];
    picks.forEach(function () {
      var p = document.createElementNS(NS, 'path'), f = document.createElementNS(NS, 'circle');
      p.setAttribute('fill', 'url(#' + grad.id + ')'); f.setAttribute('fill', 'url(#' + grad.id + ')'); f.setAttribute('class', 'fd'); f.setAttribute('r', '0');
      svg.appendChild(p); svg.appendChild(f); ps.push(p); fs.push(f);
    });
    return { box: box, svg: svg, grad: grad, picks: picks, ps: ps, fs: fs, geo: [], g: soft ? 1 : 0, fit: box.hasAttribute('data-fit') };
  });
  function dripPath(x, w, L) {
    /* a paint drip: a fillet where it leaves the letter, a band that narrows to a neck, a round bulb at the end */
    var f = w * .85, t = w * .5, n = w * .32, r = w * .45, b = L - r;
    return 'M' + (x - f) + ' -6 C' + (x - t) + ' -2 ' + (x - t) + ' ' + (L * .1) + ' ' + (x - t) + ' ' + (L * .2) +
      ' C' + (x - t) + ' ' + (L * .48) + ' ' + (x - n) + ' ' + (b - r * 1.5) + ' ' + (x - n) + ' ' + (b - r * .75) +
      ' C' + (x - n) + ' ' + (b - r * .35) + ' ' + (x - r) + ' ' + (b - r * .5) + ' ' + (x - r) + ' ' + b +
      ' A' + r + ' ' + r + ' 0 0 0 ' + (x + r) + ' ' + b +
      ' C' + (x + r) + ' ' + (b - r * .5) + ' ' + (x + n) + ' ' + (b - r * .35) + ' ' + (x + n) + ' ' + (b - r * .75) +
      ' C' + (x + n) + ' ' + (b - r * 1.5) + ' ' + (x + t) + ' ' + (L * .48) + ' ' + (x + t) + ' ' + (L * .2) +
      ' C' + (x + t) + ' ' + (L * .1) + ' ' + (x + t) + ' -2 ' + (x + f) + ' -6 Z';
  }
  function layoutDrips(D) {
    if (D.fit) {
      D.box.style.fontSize = '';
      var wrap = D.box.parentElement.getBoundingClientRect().width, cs = parseFloat(getComputedStyle(D.box).fontSize), w0 = D.box.getBoundingClientRect().width;
      if (w0 > 0) D.box.style.fontSize = Math.min(cs * wrap / w0 * .995, 300).toFixed(1) + 'px';
    }
    var o = D.box.getBoundingClientRect(), F = parseFloat(getComputedStyle(D.box).fontSize);
    D.svg.setAttribute('width', o.width.toFixed(0)); D.svg.setAttribute('height', (o.height + F).toFixed(0));
    D.grad.setAttribute('x2', o.width.toFixed(0));
    D.geo = D.picks.map(function (l) {
      var r = l.getBoundingClientRect(), b = l.querySelector('.bl').getBoundingClientRect();
      return { x: r.left - o.left + r.width / 2 + (parseFloat(l.getAttribute('data-dx')) || 0) * r.width, y: b.top - o.top, L: F * parseFloat(l.getAttribute('data-d')), w: F * (parseFloat(l.getAttribute('data-w')) || .09) };
    });
    /* a drip may not run into the line below it (two-line wordmark on phones) */
    var lowest = Math.max.apply(null, D.geo.map(function (g) { return g.y; }));
    D.geo.forEach(function (g) { if (g.y < lowest - F * .3) g.L = Math.min(g.L, F * .13); });
    D.box.style.setProperty('--fall', (F * .42).toFixed(0) + 'px');
    drawDrips(D, performance.now());
  }
  function drawDrips(D, now) {
    D.geo.forEach(function (g, k) {
      var br = soft ? 1 : 1 + .05 * Math.sin(now / 900 + k * 1.7), L = g.L * ease(D.g) * br, Lg = Math.max(L, g.w * 1.9);
      var sc = Lg > 0 && L >= 1 ? L / Lg : 0;
      D.ps[k].setAttribute('d', sc ? dripPath(g.x, g.w, Lg) : '');
      D.ps[k].setAttribute('transform', 'translate(0 ' + (g.y || 0).toFixed(1) + ') scale(1 ' + (sc || 1).toFixed(4) + ')');
      D.fs[k].setAttribute('cx', g.x.toFixed(1)); D.fs[k].setAttribute('cy', (g.y + L - g.w * .45).toFixed(1)); D.fs[k].setAttribute('r', (g.w * .36).toFixed(1));
    });
  }
  var dRun = false;
  function drips() { if (dripSets.length && !dRun && !soft) { dRun = true; raf(dripLoop); } }
  function dripLoop(now) {
    var vh = innerHeight, live = false;
    dripSets.forEach(function (D) {
      var r = D.box.getBoundingClientRect(); if (r.top > vh || r.bottom < -200) return;
      live = true;
      var tg = clamp((vh - r.top) / (vh * .55), 0, 1); D.g += (Math.max(tg, D.g) - D.g) * .08;
      D.box.classList.toggle('ripe', D.g > .97);
      drawDrips(D, now);
    });
    if (live) raf(dripLoop); else dRun = false;
  }
  function relayout() { dripSets.forEach(layoutDrips); }
  if (dripSets.length) {
    relayout(); addEventListener('resize', relayout); addEventListener('load', relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    if (soft) dripSets.forEach(function (D) { D.box.classList.add('ripe'); });
  }

  /* 19. "Work" in the head lights up while the work is on screen (home). */
  var workLink = $('.fl-nav a[href$="#work"]'), work = $('#work');
  if (workLink && work && 'IntersectionObserver' in window && $('.hx')) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) workLink.setAttribute('aria-current', 'true'); else workLink.removeAttribute('aria-current');
    }, { rootMargin: '-40% 0px -50% 0px' }).observe(work);
  }

  update(); sweep();
})();
