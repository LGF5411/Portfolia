// Andrii's desktop: the portfolio as a small operating system.
// Lobby, Solby and Saar are the real apps (their own code, sample data); this file is the desktop around them:
// one sky for all, folders with the case studies, windows, the dock, a short tour and a phone version.
(function () {
  'use strict';
  var C = window.OS_CONTENT, ME = C.me;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = document.documentElement;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  document.body.insertAdjacentHTML('afterbegin', '<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' +
    '<symbol id="i-fs" viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"></path></symbol>' +
    '<symbol id="i-fs-off" viewBox="0 0 24 24"><path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"></path></symbol>' +
    '<symbol id="i-undo" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"></path></symbol>' +
    '<symbol id="i-pick" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2"></circle><path d="m8 12.3 2.7 2.7L16 9.6"></path></symbol>' +
    '<symbol id="i-copy" viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2.6"></rect><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"></path></symbol></svg>');
  var ic = function (id, size) { return '<svg class="ic" width="' + (size || 16) + '" height="' + (size || 16) + '" aria-hidden="true"><use href="#' + id + '"></use></svg>'; };
  var store = {
    get: function (k, f) { try { var v = localStorage.getItem('andrii.' + k); return v == null ? f : JSON.parse(v); } catch (e) { return f; } },
    set: function (k, v) { try { localStorage.setItem('andrii.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  var q = new URLSearchParams(location.search);
  var TOP = 52, DOCK = 96;
  var SHOW = C.projects.filter(function (p) { return !p.hidden; });
  function byId(id) { return C.projects.find(function (p) { return p.id === id; }); }

  // ---------------- pixel glyphs: the desktop's own icons, in the family of Lobby's bug and Solby's sun ----------------
  var GLYPHS = {
    work: { pal: { o: '#a86a12', a: '#f0a93a', l: '#ffd47e' }, px: ['..........', '.oooo.....', '.ollloooo.', '.oaaaaaaao', '.olllllllo', '.olllllllo', '.olllllllo', '.olllllllo', '.ooooooooo', '..........'] },
    // me: curls, a fringe and a black T-shirt
    about: { pal: { h: '#6e4a33', k: '#4b3124', K: '#93654a', s: '#f4cfb7', d: '#e2ae95', e: '#54808a', t: '#1c1c21', T: '#34343c' }, px: ['..hkKhhh..', '.hKhhkhhk.', 'hhhkhhKhhh', 'khKhhhhkhh', 'hhhhshhhKh', 'hkhsshshhk', '.hsessesh.', '..ssddss..', '.ttdsstTt.', 'tttttttttt'] },
    mail: { pal: { e: '#ee5f55', f: '#b9372e' }, px: ['..........', '.eeeeeeee.', '.ffeeeeff.', '.effeeffe.', '.eeeffeee.', '.eeeeeeee.', '.eeeeeeee.', '.eeeeeeee.', '..........', '..........'] },
    cv: { pal: { g: '#6f7682', p: '#f6f3ec', t: '#3b4250', y: '#ffce12' }, px: ['.gggggg...', '.gppppgg..', '.gpppppgg.', '.gttttppg.', '.gppppppg.', '.gttttttg.', '.gppppppg.', '.gyyyyypg.', '.gppppppg.', '.gggggggg.'] },
    linkedin: { pal: { b: '#0a66c2', w: '#ffffff' }, px: ['.bbbbbbbb.', 'bbbbbbbbbb', 'bwwbbbbbbb', 'bbbbbbbbbb', 'bwwbwwwwbb', 'bwwbwwbwwb', 'bwwbwwbwwb', 'bwwbwwbwwb', 'bbbbbbbbbb', '.bbbbbbbb.'] }
  };
  function glyph(name, label) {
    var g = GLYPHS[name], out = '';
    g.px.forEach(function (row, y) {
      var x = 0;
      while (x < row.length) {
        var c = row[x];
        if (c === '.') { x++; continue; }
        var x0 = x; while (x < row.length && row[x] === c) x++;
        out += '<rect x="' + x0 + '" y="' + y + '" width="' + (x - x0) + '" height="1" fill="' + g.pal[c] + '"/>';
      }
    });
    return '<span class="glyph"' + (label ? ' role="img" aria-label="' + esc(label) + '"' : ' aria-hidden="true"') + '><svg viewBox="0 0 10 10">' + out + '</svg></span>';
  }
  var APPS = {
    lobby: { name: 'Lobby', icon: 'media/icons/lobby-128.png', sub: 'Voice app' },
    solby: { name: 'Solby', icon: 'media/icons/solby-128.png', sub: 'Browser' },
    saar: { name: 'Saar', icon: 'media/icons/saar-128.png', sub: 'Island', sq: true }
  };
  function appImg(id, cls) { var a = APPS[id]; return '<img src="' + a.icon + '" alt="" class="' + (a.sq ? 'sq ' : '') + (cls || '') + '" width="50" height="50">'; }

  // ---------------- sky ----------------
  var SKY = { pick: store.get('sky', 'auto'), phase: 'day', d: null };
  var PHASES = ['auto', 'dawn', 'day', 'dusk', 'night'];
  var PH_NAME = { auto: 'Tallinn sky', dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };
  var PH_ICON = { dawn: 'i-sunrise', day: 'i-sun', dusk: 'i-sunset', night: 'i-moon' };
  if (q.get('sky') && PHASES.indexOf(q.get('sky')) >= 0) SKY.pick = q.get('sky');
  function skyNow() {
    var d = window.Sky.day(Date.now(), 'tallinn');
    SKY.d = d;
    return SKY.pick !== 'auto' ? SKY.pick : d.phase;
  }
  function applySky(force) {
    var p = skyNow();
    var changed = p !== SKY.phase || force;
    SKY.phase = p;
    if (window.SolbyTheme) window.SolbyTheme.apply(p);
    root.dataset.phase = p;
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', p === 'night' ? '#120f2c' : '#f1d6c3');
    drawTop();
    if (changed) {
      skyMedia();
      if (window.SolbyHost) window.SolbyHost.skyChanged();
      WM.each(function (w) { if (w.onSky) w.onSky(p); });
    }
  }
  function setSky(pick) {
    SKY.pick = PHASES.indexOf(pick) >= 0 ? pick : 'auto';
    store.set('sky', SKY.pick);
    applySky(true);
  }
  function nextSky() { setSky(PHASES[(PHASES.indexOf(SKY.pick) + 1) % PHASES.length]); }
  function lobbyUrl(o) {
    o = o || {};
    var at = SKY.pick === 'auto' ? Date.now() : window.Sky.momentOf(SKY.phase, SKY.d || window.Sky.day(Date.now(), 'tallinn'));
    var date = new Intl.DateTimeFormat('en-CA', { timeZone: window.Sky.TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(at));
    var p = new URLSearchParams({ demo: '1', lang: 'en', live: '1', theme: SKY.phase === 'night' ? 'dark' : 'light', roofdate: date, rooftime: window.Sky.hhmm(at) });
    if (o.phone) { p.set('phone', '1'); p.set('srv', 'voice'); p.set('pmain', '1'); p.set('pcall', '0'); }
    else { p.set('srv', 'voice'); p.set('n', '4'); }
    return 'apps/lobby/preview.html?' + p.toString();
  }

  // ---------------- pictures and films ----------------
  // '@' in a path is the sky of the moment, so Lobby's forest in a picture has the same light as the window outside.
  function ph(s) { return String(s || '').replace('@', SKY.phase); }
  function src(s) { return 'src="' + esc(ph(s)) + '"' + (s.indexOf('@') >= 0 ? ' data-ph="' + esc(s) + '"' : ''); }
  function film(s, play) { return '<video data-film="' + esc(s) + '" data-play="' + (play || 'auto') + '" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>'; }
  function skyMedia() {
    document.querySelectorAll('img[data-ph]').forEach(function (i) { i.src = ph(i.dataset.ph); });
    document.querySelectorAll('video[data-film*="@"]').forEach(function (v) { v.classList.remove('run'); v.removeAttribute('src'); v.load(); filmTick(v); });
  }
  // A film loads and plays only while it is on screen; on the desktop it rests as soon as a window is open.
  var FO = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) { l.forEach(function (e) { e.target._see = e.isIntersecting; filmTick(e.target); }); }, { threshold: .2 }) : null;
  function filmTick(v) {
    var desk = !!v.closest('#peek'), busy = desk && Object.keys(WM.map).some(function (k) { return !WM.map[k].min; });
    var go = v._see && !document.hidden && !busy && (v.dataset.play !== 'hover' || v._want);
    if (go) {
      if (!v.getAttribute('src')) v.src = ph(v.dataset.film);
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () { /* the poster stays */ }); }
    } else if (!v.paused) v.pause();
  }
  function films(r) {
    r.querySelectorAll('video[data-film]').forEach(function (v) {
      v.addEventListener('playing', function () { v.classList.add('run'); });
      if (FO) FO.observe(v); else { v._see = true; filmTick(v); }
    });
  }
  function filmsAll() { document.querySelectorAll('video[data-film]').forEach(filmTick); }
  document.addEventListener('visibilitychange', filmsAll);

  // ---------------- top bar ----------------
  function drawTop() {
    var t = $('#top');
    if (!t) return;
    var pick = SKY.pick, ph = SKY.phase;
    $('#sky-btn').innerHTML = ic(PH_ICON[ph], 16) + '<span>' + (pick === 'auto' ? PH_NAME[ph] + ' in Tallinn' : PH_NAME[ph]) + '</span>';
    $('#sky-btn').title = pick === 'auto' ? 'The sky follows the sun in Tallinn. Click to try dawn, day, dusk and night.' : 'Sky set by hand — click for the next one';
    $('#clock').innerHTML = ic('i-pin', 16) + '<span>Tallinn ' + window.Sky.hhmm(Date.now()) + '</span>';
  }

  // ---------------- wallpaper life ----------------
  function wallpaper() {
    var stars = $('#wall .w-stars'), flies = $('#wall .w-flies');
    var s = '', f = '', r = function (a, b) { return a + Math.random() * (b - a); };
    for (var i = 0; i < 46; i++) s += '<i class="star" style="left:' + r(2, 98).toFixed(1) + '%;top:' + r(1, 40).toFixed(1) + '%;--d:' + r(2.5, 6).toFixed(1) + 's;--t:-' + r(0, 6).toFixed(1) + 's;opacity:.6;transform:scale(' + r(.6, 1.3).toFixed(2) + ')"></i>';
    for (var j = 0; j < 16; j++) f += '<i class="fly" style="left:' + r(4, 96).toFixed(1) + '%;top:' + r(56, 92).toFixed(1) + '%;--d:' + r(9, 18).toFixed(1) + 's;--b:' + r(2.4, 4.6).toFixed(1) + 's;--t:-' + r(0, 8).toFixed(1) + 's;--x:' + r(-70, 70).toFixed(0) + 'px;--y:' + r(-60, 20).toFixed(0) + 'px"></i>';
    stars.innerHTML = s; flies.innerHTML = f;
    // a little depth: the meadow leans away from the cursor
    var wall = $('#wall'), raf = 0, mx = 0, my = 0;
    window.addEventListener('pointermove', function (e) {
      if (root.classList.contains('phone')) return;
      mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; wall.style.transform = 'translate(' + (-mx * 12).toFixed(1) + 'px,' + (-my * 8).toFixed(1) + 'px)'; });
    }, { passive: true });
  }

  // ---------------- window manager ----------------
  var WM = {
    map: {}, z: 100, n: 0,
    each: function (fn) { Object.keys(this.map).forEach(function (k) { fn(WM.map[k]); }); },
    area: function () { return { x: 8, y: TOP + 4, w: innerWidth - 16, h: innerHeight - TOP - 4 - DOCK }; }
  };
  function front(w) {
    if (!w || w.closed) return;
    if (WM.z > 560) { var list = Object.keys(WM.map).map(function (k) { return WM.map[k]; }).sort(function (a, b) { return a.z - b.z; }); WM.z = 100; list.forEach(function (x) { x.z = ++WM.z; x.el.style.zIndex = x.z; }); }
    w.z = ++WM.z; w.el.style.zIndex = w.z;
    WM.each(function (x) { x.el.classList.toggle('focus', x === w); });
    WM.focus = w;
  }
  // A click inside an app's iframe never reaches this page, but the iframe takes focus: raise its window.
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (a && a.tagName === 'IFRAME' && a.id !== 'saar') { var el = a.closest('.win'); if (el && el._w) front(el._w); }
    }, 0);
  });
  function place(w, r) {
    w.r = r;
    w.el.style.left = r.x + 'px'; w.el.style.top = r.y + 'px'; w.el.style.width = r.w + 'px'; w.el.style.height = r.h + 'px';
  }
  function openWin(id, o) {
    var have = WM.map[id];
    if (have) { if (have.min) restoreWin(have); front(have); if (o.again) o.again(have); return have; }
    var A = WM.area();
    var w = { id: id, o: o, min: false, max: false, closed: false, onSky: o.onSky || null };
    var el = document.createElement('div');
    el.className = 'win' + (o.frameless ? ' frameless' : '') + (o.cls ? ' ' + o.cls : '');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', o.title);
    el._w = w; w.el = el;
    var bar = o.frameless ? '' : '<div class="bar"><div class="t">' + (o.icon ? '<img src="' + o.icon + '" alt="" class="' + (o.sq ? 'sq' : '') + '">' : '') + '<b>' + esc(o.title) + '</b>' + (o.sub ? '<span>' + esc(o.sub) + '</span>' : '') + '</div>' +
      '<div class="ctl"><button class="mn" aria-label="Minimise" title="Minimise">' + ic('i-min', 15) + '</button><button class="mx" aria-label="Full screen" title="Full screen">' + ic('i-fs', 15) + '</button><button class="x" aria-label="Close" title="Close">' + ic('i-x', 15) + '</button></div></div>';
    el.innerHTML = bar + '<div class="body"></div>' + ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(function (g) { return '<i class="grip ' + g + '" data-g="' + g + '"></i>'; }).join('');
    w.body = el.querySelector('.body');
    var ww = Math.min(o.w || 980, A.w - 24), hh = Math.min(o.h || 680, A.h - 16);
    var k = (WM.n++ % 6) * 26;
    var r = { x: Math.round(A.x + (A.w - ww) / 2 + (o.dx || 0) + k - 52), y: Math.round(A.y + Math.max(6, (A.h - hh) / 2 - 10) + k - 26), w: ww, h: hh };
    r.x = Math.max(A.x, Math.min(A.x + A.w - ww, r.x)); r.y = Math.max(A.y, Math.min(A.y + A.h - hh, r.y));
    place(w, r);
    $('#wins').appendChild(el);
    WM.map[id] = w;
    front(w);
    // api for apps
    w.close = function () { closeWin(w); };
    w.minimize = function () { minWin(w); };
    w.toggleMax = function () { maxWin(w); };
    w.isMax = function () { return w.max; };
    var drag = null;
    w.dragStart = function (sx, sy) { if (w.max) return; front(w); drag = { sx: sx, sy: sy, r: Object.assign({}, w.r) }; document.body.classList.add('moving'); };
    w.dragMove = function (sx, sy) {
      if (!drag) return;
      var A2 = WM.area();
      var x = drag.r.x + sx - drag.sx, y = drag.r.y + sy - drag.sy;
      x = Math.max(80 - w.r.w, Math.min(innerWidth - 80, x)); y = Math.max(A2.y, Math.min(innerHeight - 60, y));
      place(w, { x: x, y: y, w: w.r.w, h: w.r.h });
    };
    w.dragEnd = function () { drag = null; document.body.classList.remove('moving'); };
    if (!o.frameless) {
      var b = el.querySelector('.bar');
      b.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || e.target.closest('button')) return;
        b.setPointerCapture(e.pointerId); w.dragStart(e.screenX, e.screenY);
      });
      b.addEventListener('pointermove', function (e) { if (drag) w.dragMove(e.screenX, e.screenY); });
      b.addEventListener('pointerup', function () { w.dragEnd(); });
      b.addEventListener('dblclick', function (e) { if (!e.target.closest('button')) maxWin(w); });
      el.querySelector('.mn').onclick = function () { minWin(w); };
      el.querySelector('.mx').onclick = function () { maxWin(w); };
      el.querySelector('.x').onclick = function () { closeWin(w); };
    }
    el.addEventListener('pointerdown', function () { front(w); }, true);
    el.querySelectorAll('.grip').forEach(function (g) {
      var st = null;
      g.addEventListener('pointerdown', function (e) { e.preventDefault(); g.setPointerCapture(e.pointerId); st = { x: e.clientX, y: e.clientY, r: Object.assign({}, w.r), g: g.dataset.g }; document.body.classList.add('moving'); front(w); });
      g.addEventListener('pointermove', function (e) {
        if (!st) return;
        var dx = e.clientX - st.x, dy = e.clientY - st.y, r0 = st.r, n = Object.assign({}, r0);
        var mw = o.minW || 420, mh = o.minH || 300, A3 = WM.area();
        if (st.g.indexOf('e') >= 0) n.w = Math.max(mw, r0.w + dx);
        if (st.g.indexOf('s') >= 0) n.h = Math.max(mh, r0.h + dy);
        if (st.g.indexOf('w') >= 0) { n.w = Math.max(mw, r0.w - dx); n.x = r0.x + r0.w - n.w; }
        if (st.g.indexOf('n') >= 0) { n.h = Math.max(mh, r0.h - dy); n.y = Math.max(A3.y, r0.y + r0.h - n.h); n.h = r0.y + r0.h - n.y; }
        place(w, n);
      });
      g.addEventListener('pointerup', function () { st = null; document.body.classList.remove('moving'); });
    });
    // open from the icon that was clicked
    if (o.from) {
      var fr = o.from, sc = Math.max(.12, Math.min(.5, fr.width / r.w));
      el.style.transform = 'translate(' + Math.round(fr.left + fr.width / 2 - (r.x + r.w / 2)) + 'px,' + Math.round(fr.top + fr.height / 2 - (r.y + r.h / 2)) + 'px) scale(' + sc.toFixed(3) + ')';
      el.style.opacity = '0';
    } else { el.style.transform = 'translateY(14px) scale(.97)'; el.style.opacity = '0'; }
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('anim'); el.style.transform = ''; el.style.opacity = ''; setTimeout(function () { el.classList.remove('anim'); }, 520); }); });
    if (o.build) o.build(w.body, w);
    dockState();
    return w;
  }
  // Where an icon sits in the Dock, from layout: in full screen the Dock is slid away and its live rect is off screen.
  function dockRect(id) {
    var dock = $('#dock'), d = $('#dock [data-app="' + (WM.map[id] && WM.map[id].o.dock || id) + '"]');
    if (!d || !dock) return null;
    var bottom = parseFloat(getComputedStyle(dock).bottom) || 14;
    return { left: (innerWidth - dock.offsetWidth) / 2 + d.offsetLeft, top: innerHeight - bottom - dock.offsetHeight + d.offsetTop, width: d.offsetWidth, height: d.offsetHeight };
  }
  function closeWin(w) {
    if (w.closed) return;
    w.closed = true;
    var el = w.el;
    el.classList.add('anim'); el.style.transform = 'scale(.96)'; el.style.opacity = '0';
    setTimeout(function () { el.remove(); }, 340);
    delete WM.map[w.id];
    if (w.o.onClose) w.o.onClose(w);
    dockState();
    syncFs();
  }
  function minWin(w) {
    var d = dockRect(w.id);
    w.min = true;
    var el = w.el;
    el.classList.add('anim');
    if (d) el.style.transform = 'translate(' + Math.round(d.left + d.width / 2 - (w.r.x + w.r.w / 2)) + 'px,' + Math.round(d.top - (w.r.y + w.r.h / 2)) + 'px) scale(.08)';
    else el.style.transform = 'translateY(60px) scale(.9)';
    el.style.opacity = '0';
    setTimeout(function () { if (w.min) el.style.visibility = 'hidden'; el.classList.remove('anim'); }, 460);
    dockState();
    syncFs();
  }
  function restoreWin(w) {
    w.min = false;
    var el = w.el;
    el.style.visibility = '';
    requestAnimationFrame(function () { el.classList.add('anim'); el.style.transform = ''; el.style.opacity = ''; setTimeout(function () { el.classList.remove('anim'); }, 520); });
    front(w); dockState();
    syncFs();
  }
  function maxWin(w) {
    var el = w.el;
    el.classList.add('anim');
    if (!w.max) { w.prev = Object.assign({}, w.r); w.max = true; el.classList.add('max'); place(w, fsRect()); front(w); }
    else { w.max = false; el.classList.remove('max'); place(w, w.prev || w.r); }
    var b = el.querySelector('.bar .mx');
    if (b) { b.innerHTML = ic(w.max ? 'i-fs-off' : 'i-fs', 15); b.title = w.max ? 'Exit full screen' : 'Full screen'; b.setAttribute('aria-label', b.title); }
    el.style.transition = 'left .42s var(--spring), top .42s var(--spring), width .42s var(--spring), height .42s var(--spring), border-radius .3s var(--ease)';
    setTimeout(function () { el.style.transition = ''; el.classList.remove('anim'); }, 460);
    syncFs();
  }

  // ---------------- full screen ----------------
  // A window in full screen takes the whole screen: the menu bar and the Dock slide away, Saar tucks itself in
  // (as it does for full-screen games) and the browser goes full screen too, when the page may ask for it.
  var FS = { on: false, doc: false, leaving: false, saar: false };
  function fsRect() { return { x: 0, y: 0, w: innerWidth, h: innerHeight }; }
  function syncFs() {
    var on = false;
    if (!isPhone()) WM.each(function (w) { if (w.max && !w.min && !w.closed) on = true; });
    if (on === FS.on) return;
    FS.on = on;
    root.classList.toggle('fs', on);
    saarAside(on);
    docFull(on);
  }
  function docFull(on) {
    var d = document;
    try {
      if (on) {
        if (!d.fullscreenElement && d.fullscreenEnabled && root.requestFullscreen) {
          FS.doc = true;
          var p = root.requestFullscreen({ navigationUI: 'hide' });
          if (p && p.catch) p.catch(function () { FS.doc = false; });
        }
      } else if (FS.doc) {
        FS.doc = false;
        if (d.fullscreenElement) { FS.leaving = true; var x = d.exitFullscreen(); if (x && x.catch) x.catch(function () { FS.leaving = false; }); }
      }
    } catch (e) { FS.doc = false; }
  }
  document.addEventListener('fullscreenchange', function () {
    if (document.fullscreenElement) return;
    if (FS.leaving) { FS.leaving = false; return; }
    if (!FS.doc) return;
    FS.doc = false;
    // Esc or the browser's own control ended full screen: the windows follow.
    WM.each(function (w) { if (w.max && !w.closed) maxWin(w); });
  });
  function saarAside(on) {
    var s = saarWin();
    try {
      if (!s || typeof s.setMode !== 'function') return;
      if (on) { if (SA.mode !== 'hidden') { FS.saar = true; live(false); s.setMode('hidden'); } }
      else if (FS.saar) { FS.saar = false; if (SA.mode !== 'open') s.setMode('compact'); }
    } catch (e) { /* island not ready */ }
  }
  window.addEventListener('resize', function () {
    var A = WM.area();
    WM.each(function (w) {
      if (w.max) place(w, fsRect());
      else place(w, { x: Math.max(A.x - w.r.w + 120, Math.min(innerWidth - 120, w.r.x)), y: Math.max(A.y, Math.min(innerHeight - 80, w.r.y)), w: Math.min(w.r.w, innerWidth - 16), h: Math.min(w.r.h, A.h) });
    });
    syncFs();
  });
  document.addEventListener('keydown', function (e) {
    var v = !isPhone() && WM.focus && WM.focus.id === 'viewer' && !WM.focus.closed && !WM.focus.min && WM.focus.body;
    if (v && v._turn && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); v._turn(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (e.key !== 'Escape' || !WM.focus || WM.focus.closed || root.classList.contains('phone')) return;
    var w = WM.focus;
    if (w.max) maxWin(w);            // first Esc leaves full screen, like a video player
    else if (!w.o.frameless) closeWin(w);
  });

  // ---------------- apps ----------------
  function loader(body, text) {
    var l = document.createElement('div');
    l.className = 'loading';
    l.innerHTML = '<div><div class="spinner"></div>' + esc(text) + '</div>';
    body.appendChild(l);
    return function () { l.classList.add('gone'); setTimeout(function () { l.remove(); }, 450); };
  }
  function frame(src, title) {
    var f = document.createElement('iframe');
    f.src = src; f.title = title;
    f.setAttribute('allow', 'autoplay; fullscreen; clipboard-write');
    return f;
  }

  function openLobby(from) {
    if (isPhone()) return phoneLobby();
    return openWin('lobby', {
      title: 'Lobby', sub: 'the real app · sample friends and server', icon: APPS.lobby.icon, w: 1180, h: 760, minW: 640, minH: 460, from: from,
      build: function (body, w) {
        var done = loader(body, 'Starting Lobby…');
        var f = frame(lobbyUrl(), 'Lobby');
        f.addEventListener('load', function () { setTimeout(done, 250); });
        body.appendChild(f);
        w.onSky = function () { f.src = lobbyUrl(); };
        setTimeout(function () { if (!w.closed) saarTell('mic', { apps: ['Lobby'], muted: false }); }, 1200);      // Saar's own «Call» scene takes it from here
      },
      onClose: function () { saarTell('mic', { apps: [], muted: null }); }
    });
  }

  function solbyWin(from, urls) {
    if (isPhone()) return phoneProject('solby');
    var w = WM.map.solby;
    if (w) {
      if (w.min) restoreWin(w);
      front(w);
      (urls || []).forEach(function (u) { window.SolbyHost.open(u, { reuse: true }); });
      return w;
    }
    return openWin('solby', {
      title: 'Solby', frameless: true, w: 1240, h: 780, minW: 640, minH: 420, from: from,
      build: function (body, win) { window.SolbyHost.mount(body, win, { urls: urls || [] }); },
      onClose: function () { window.SolbyHost.unmount(); }
    });
  }
  function openUrl(url, from) {
    if (isPhone()) return phoneSite(url);
    if (/^https?:\/\/(www\.)?lobby-voice\.online\/?$/.test(url)) { window.open(url, '_blank', 'noopener'); return; }
    solbyWin(from, [url]);
  }

  function openWork(id, from) {
    if (isPhone()) return id ? phoneProject(id) : phoneWork();
    var w = openWin('work', {
      title: 'Work', sub: SHOW.length + ' projects', icon: 'media/icons/work.svg', sq: true, cls: 'sheetlike', w: 1240, h: 800, minW: 680, minH: 420, dock: 'work', from: from,
      build: function (body, win) {
        body.innerHTML = '<div class="files"><nav class="side" aria-label="Projects"><h2>Projects</h2>' +
          SHOW.map(function (p) { return '<button class="pitem" data-p="' + p.id + '" style="--fc:' + p.color + '"><span class="mini"></span><span class="tx"><b>' + esc(p.name) + '</b><small>' + esc(p.kind) + '</small></span></button>'; }).join('') +
          '</nav><div class="main"></div></div>';
        var m = body.querySelector('.main');
        wireProject(m);
        win.show = function (pid) {
          var p = byId(pid) || SHOW[0];
          body.querySelectorAll('.pitem').forEach(function (b) { b.classList.toggle('on', b.dataset.p === p.id); });
          m.innerHTML = projectHtml(p);
          m._p = p;
          m.style.scrollBehavior = 'auto'; m.scrollTop = 0; m.style.scrollBehavior = '';
          films(m);
          win.el.querySelector('.bar .t span').textContent = p.name;
        };
        body.querySelector('.side').addEventListener('click', function (e) { var b = e.target.closest('.pitem'); if (b) win.show(b.dataset.p); });
        win.show(id || 'lobby');
      },
      again: function (win) { if (id) win.show(id); }
    });
    return w;
  }

  // A picture or a film of a project; a click opens it large.
  function figHtml(p, i) {
    var m = p.media[i], f = m[0] === 'video';
    return '<button class="fig' + (m[4] ? ' ' + m[4] : '') + '" data-m="' + i + '" aria-label="Open large: ' + esc(m[3]) + '"><span class="im"><img ' + src(f ? m[2] : m[1]) + ' alt="" loading="lazy">' + (f ? film(m[1]) : '') + '</span><small>' + esc(m[3]) + '</small></button>';
  }
  function actHtml(a, i) {
    var img = a[2] === 'f-lobby' ? '<img src="' + APPS.lobby.icon + '" alt="">' : a[2] === 'f-solby' ? '<img src="' + APPS.solby.icon + '" alt="">' : '';
    return '<button class="' + (i ? 'lnk' : 'btn main') + '" data-act="' + a[0] + '" data-v="' + esc(a[3]) + '">' + (i ? '' : img) + esc(a[1]) + (i ? ic(a[0] === 'site' ? 'i-ext' : 'i-fwd', 15) : '') + '</button>';
  }
  // One project page, used by the Work window and by the phone: the question, the picture, then every decision with its proof.
  function projectHtml(p, phone) {
    var used = { 0: 1 };
    var sections = p.sections.map(function (x) {
      var list = x[2] == null ? [] : [].concat(x[2]);
      list.forEach(function (i) { used[i] = 1; });
      return '<section><h3>' + esc(x[0]) + '</h3><p class="s">' + esc(x[1]) + '</p>' + (list.length ? '<div class="figs n' + list.length + '">' + list.map(function (i) { return figHtml(p, i); }).join('') + '</div>' : '') + '</section>';
    }).join('');
    var rest = p.media.map(function (m, i) { return used[i] ? '' : figHtml(p, i); }).join('');
    var facts = p.facts ? '<div class="facts">' + p.facts.map(function (f) { return '<div>' + ic(f[2], 22) + '<b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>' : '';
    var onPc = phone && (p.id === 'saar' || p.id === 'solby');
    var note = onPc ? '<div class="pcnote">' + ic('i-monitor', 20) + '<span>' + (p.id === 'saar' ? 'Saar lives at the top of a Windows screen. Open this page on a computer to try the real one.' : 'Solby is a Windows browser. Open this page on a computer to try the real frame, tabs and Guard.') + '</span></div>' : '';
    var acts = p.actions.length && !onPc ? '<div class="acts">' + p.actions.map(actHtml).join('') + '</div>' : '';
    var meta = [['i-info', 'Status', p.status], ['i-user', 'My role', p.role]].concat(p.dev ? [['i-chip', 'Development', p.dev]] : []);
    var nx = SHOW[(SHOW.indexOf(p) + 1) % SHOW.length];
    return '<article class="proj" style="--fc:' + p.color + '">' +
      '<p class="kind">' + esc(p.kind) + '</p><h2>' + esc(p.name) + '</h2><p class="q">' + esc(p.q) + '</p>' + note + acts +
      '<div class="hero">' + figHtml(p, 0) + '</div>' +
      '<p class="lead">' + esc(p.lead) + '</p>' + facts +
      '<dl class="meta">' + meta.map(function (m) { return '<div><dt>' + ic(m[0], 17) + m[1] + '</dt><dd>' + esc(m[2]) + '</dd></div>'; }).join('') + '</dl>' +
      sections + (rest ? '<section><h3>More pictures</h3><div class="rest">' + rest + '</div></section>' : '') +
      '<div class="next"><span>Next project</span><button class="lnk" data-next="' + nx.id + '">' + esc(nx.name) + ic('i-fwd', 17) + '</button></div></article>';
  }
  // Listens once per page: the project on it is m._p.
  function wireProject(m) {
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.next) { if (isPhone()) { phoneProject(b.dataset.next, true); } else WM.map.work && WM.map.work.show(b.dataset.next); return; }
      if (b.dataset.m != null) { openViewer(m._p, +b.dataset.m); return; }
      var act = b.dataset.act, v = b.dataset.v, r = b.getBoundingClientRect();
      if (act === 'app') { if (v === 'lobby') openLobby(r); else if (v === 'solby') solbyWin(r); }
      else if (act === 'island') saarOpen();
      else if (act === 'case') openUrl(v, r);
      else if (act === 'site') openUrl(v, r);
      else if (act === 'guard') { if (isPhone()) phoneProject('solby'); else solbyWin(r, [v]); }
    });
  }

  function openViewer(p, i) {
    if (isPhone()) return phoneViewer(p, i);
    return openWin('viewer', {
      title: p.name, sub: 'Pictures', icon: 'media/icons/work.svg', sq: true, w: 1240, h: 810, minW: 480, minH: 340, dock: 'work',
      build: function (body, w) { w.go = function (pp, ii) { viewerFill(body, pp, ii); w.el.querySelector('.bar .t b').textContent = pp.name; }; w.go(p, i); },
      again: function (w) { w.go(p, i); }
    });
  }
  function viewerFill(body, p, i) {
    var n = p.media.length, m = p.media[(i + n) % n];
    body.innerHTML = '<div class="viewer"><div class="stage">' + (m[0] === 'video' ? '<video src="' + esc(ph(m[1])) + '" poster="' + esc(ph(m[2])) + '" controls autoplay muted loop playsinline></video>' : '<img src="' + esc(ph(m[1])) + '" alt="' + esc(m[3]) + '">') + '</div>' +
      '<div class="cap"><span class="grow">' + esc(m[3]) + '</span><span class="n">' + ((i + n) % n + 1) + ' of ' + n + '</span><button data-d="-1" aria-label="Previous picture">' + ic('i-back', 18) + '</button><button data-d="1" aria-label="Next picture">' + ic('i-fwd', 18) + '</button></div></div>';
    body._turn = function (d) { viewerFill(body, p, (i + d + n) % n); };
    body.querySelector('.cap').onclick = function (e) { var b = e.target.closest('[data-d]'); if (b) body._turn(+b.dataset.d); };
  }

  function aboutHtml() {
    var row = function (i, b, t) { return '<li>' + ic(i, 20) + '<div><b>' + esc(b) + '</b><span>' + esc(t) + '</span></div></li>'; };
    return '<div class="about"><div class="poster"><p class="nm" aria-hidden="true">' + esc(ME.name.split(' ')[0]) + '</p><img src="' + ME.photo + '" alt="' + esc(ME.name) + '" width="640" height="800"></div>' +
      '<div class="bio"><h2>' + esc(ME.motto) + '</h2>' + ME.story.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
      '<div class="rows"><div><span class="dot"></span>' + esc(ME.open) + '</div><div>' + ic('i-pin', 18) + esc(ME.place) + ', office or remote</div></div>' +
      '<div class="acts"><a class="btn main" href="mailto:' + ME.email + '">Email me</a><button class="lnk" data-c="copy">Copy address' + ic('i-copy', 15) + '</button><a class="lnk" href="' + ME.linkedin + '" target="_blank" rel="noopener">LinkedIn' + ic('i-ext', 15) + '</a><a class="lnk" href="' + ME.cv + '" download>CV' + ic('i-download', 15) + '</a></div>' +
      '<h3>What I’m good at</h3><ul class="good">' + ME.strengths.map(function (g) {
        return '<li>' + ic(g.icon, 24) + '<div><h4>' + esc(g.t) + '</h4><p>' + esc(g.p) + '</p><div class="ex">' + g.ids.map(function (id) { var p = byId(id); return '<button class="lnk" data-p="' + id + '">' + esc(p.short || p.name) + ic('i-fwd', 13) + '</button>'; }).join('') + '</div></div></li>';
      }).join('') + '</ul>' +
      '<h3>What I work with</h3><ul class="two">' + ME.tools.map(function (t) { return row(t[0], t[1], t[2]); }).join('') + '</ul>' +
      '<h3>Languages</h3><ul class="two">' + ME.langs.map(function (l) { return row('i-msg', l[0], l[1]); }).join('') + '</ul></div></div>';
  }
  function wireAbout(el) {
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c], [data-p]');
      if (!b) return;
      if (b.dataset.p) { if (isPhone()) phoneProject(b.dataset.p); else openWork(b.dataset.p, b.getBoundingClientRect()); }
      else copy(ME.email, 'Email copied');
    });
  }
  function openAbout(from) {
    if (isPhone()) return phoneAbout();
    return openWin('about', {
      title: 'About me', sub: '', icon: 'media/icons/about.svg', sq: true, cls: 'sheetlike about-win', w: 1120, h: 780, minW: 720, minH: 420, from: from,
      build: function (body) { body.innerHTML = aboutHtml(); wireAbout(body); }
    });
  }
  function openCv(from) {
    if (isPhone()) { window.open(ME.cv, '_blank', 'noopener'); return; }
    openUrl(ME.cv, from);
  }
  function copy(text, msg) {
    var ok = function () { if (!saarTell('clip', { text: text })) note(msg || 'Copied'); };
    try { navigator.clipboard.writeText(text).then(ok, function () { note(text); }); } catch (e) { note(text); }
  }
  var noteT = 0;
  function note(text) {
    var n = $('#note');
    n.innerHTML = ic('i-check', 17) + esc(text);
    n.classList.add('on');
    clearTimeout(noteT); noteT = setTimeout(function () { n.classList.remove('on'); }, 2200);
  }

  // A mini window asked for by Saar (Claude, a search, a website from its dock). Websites can't be shown inside another page here,
  // so the window says what it is on Windows, shows the text Saar has typed in, and opens the real address in a new tab.
  function openMini(d) {
    openWin('mini', {
      title: d.name || 'Mini window', sub: 'Saar mini window', cls: 'mini', w: 440, h: 430, minW: 320, minH: 300, dock: 'saar',
      build: function (body, w) {
        w.fill = function (x) {
          var claude = x.id === 'claude', typed = '';
          try { typed = new URL(x.url).searchParams.get(x.id === 'gtranslate' ? 'text' : 'q') || ''; } catch (e) { /* no address */ }
          w.app = x.id;
          w.el.querySelector('.bar .t b').textContent = x.name || 'Mini window';
          body.innerHTML = '<div class="mini-in"><div><div class="ico">' + (claude ? '<img src="media/icons/saar-64.png" alt="" style="width:30px;height:30px;border-radius:8px">' : ic('i-globe', 26)) + '</div><h3>' + esc(x.name || 'Mini window') + '</h3>' +
            '<p>' + (claude ? 'On Windows this is claude.ai in Saar’s own rounded window, signed in with my subscription.' : 'On Windows Saar keeps this site in its own small window, signed in once.') + '</p>' +
            (typed ? '<div class="typed"><small>' + ic('i-type', 13) + 'Typed in for you — you press send</small><span>' + esc(typed) + '</span></div>' : '') +
            '<a class="url" href="' + esc(x.url || '#') + '" target="_blank" rel="noopener">' + ic('i-ext', 14) + esc((x.url || '').replace(/^https:\/\//, '').replace(/[?#].*$/, '').replace(/\/$/, '')) + '</a></div></div>';
        };
        w.fill(d);
      },
      again: function (w) { w.fill(d); },
      onClose: function () { saarTell('mini', { id: null, title: null, full: false }); }
    });
  }

  // ---------------- Saar, the real island ----------------
  var SA = { f: null, rect: null, mode: 'compact', live: false, ready: false };
  function saarWin() { try { return SA.f && SA.f.contentWindow; } catch (e) { return null; } }
  function saarMount() {
    var f = document.createElement('iframe');
    f.id = 'saar'; f.title = 'Saar — island'; f.src = 'apps/saar/index.html';
    f.setAttribute('allowtransparency', 'true');
    document.body.appendChild(f);
    SA.f = f;
    f.addEventListener('load', function () {
      SA.ready = true;
      var d = f.contentDocument;
      if (!d) return;
      d.addEventListener('mousemove', function (e) { if (!inRect(e.clientX, e.clientY, 8)) live(false); });
      d.addEventListener('mouseleave', function () { live(false); });
      setTimeout(function () { if (!SA.told) saarSay('intro', 'info', 'Hi, I’m Saar', 'Andrii’s island · click me', 14e3); }, 2600);
    });
    window.addEventListener('message', function (e) {
      if (!SA.f || e.source !== SA.f.contentWindow || !e.data) return;
      if (e.data.saar === 'hit') { SA.rect = e.data.rect; SA.mode = e.data.mode; }
      else if (e.data.saar === 'do') saarDo(e.data.cmd, e.data.args || {});
    });
    // The island hears what happens on the desktop, as it does on Windows: copied text and the downloaded CV.
    document.addEventListener('copy', function (e) {
      var el = e.target, t = el && /^(INPUT|TEXTAREA)$/.test(el.tagName) ? el.value.slice(el.selectionStart, el.selectionEnd) : String(getSelection());
      if (t.trim()) saarTell('clip', { text: t });
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[download]');
      if (a) setTimeout(function () { var name = a.getAttribute('href').split('/').pop(); saarTell('download-done', { id: 'cv', name: name, path: 'C:\\Users\\you\\Downloads\\' + name, size: 52852 }); }, 900);
    });
    document.addEventListener('mousemove', function (e) {
      if (isPhone() || !SA.rect) return;
      var off = SA.f.getBoundingClientRect();
      if (inRect(e.clientX - off.left, e.clientY - off.top, 2)) live(true);
    }, { passive: true });
  }
  function inRect(x, y, pad) { var r = SA.rect; return !!r && x >= r[0] - pad && x <= r[0] + r[2] + pad && y >= r[1] - pad && y <= r[1] + r[3] + pad; }
  function live(on) { if (SA.live === on || !SA.f) return; SA.live = on; SA.f.classList.toggle('live', on); }
  function saarSay(key, icon, title, text, ttl) {
    var w = saarWin();
    try { if (w && typeof w.notify === 'function') w.notify(key, icon, title, text, ttl || 30e3); } catch (e) { /* island not ready */ }
  }
  function greeted(w) { SA.told = true; if (typeof w.saarDrop === 'function') w.saarDrop('intro'); }      // the greeting gives way to anything real
  // An event for the island, named as Windows names it (Saar's own listen()). True — the island is there to show it.
  function saarTell(name, data) {
    var w = saarWin();
    try { if (!isPhone() && w && typeof w.saarEmit === 'function') { greeted(w); w.saarEmit(name, data); return SA.mode === 'compact'; } } catch (e) { /* island not ready */ }
    return false;
  }
  // What the island asks Windows for (its invoke()), the desktop does.
  function saarDo(cmd, a) {
    if (isPhone()) return;
    var mini = WM.map.mini;
    if (cmd === 'mini_toggle' && mini && mini.app === a.id) closeWin(mini);
    else if (cmd === 'mini_toggle' || cmd === 'mini_open') openMini({ id: a.id, name: a.title, url: a.url });
    else if (cmd === 'claude_with_clip') openMini({ id: 'claude', name: 'Claude', url: 'https://claude.ai/new' });
    else if (cmd === 'mini_close') { if (mini) closeWin(mini); }
    else if (cmd === 'copy_text') { try { navigator.clipboard.writeText(a.text).catch(function () { }); } catch (e) { /* no clipboard here */ } }
    else if (cmd === 'launch_app') {
      var p = String(a.path || '');
      if (/^https?:/.test(p)) window.open(p, '_blank', 'noopener');
      else if (/-CV\.pdf$/.test(p)) openCv();
      else note('On Windows this opens ' + (/^ms-settings/.test(p) ? 'Windows settings' : p.split(/[\\/]/).pop().replace(/^demo\d+$/, 'the app')));
    }
    else if (cmd === 'shelf_reveal') note('On Windows this opens the folder');
  }
  function saarOpen(page) {
    if (isPhone()) return phoneProject('saar');
    var w = saarWin();
    try {
      if (!w || !w.setMode) return;
      greeted(w);
      if (page && typeof w.go === 'function') w.go(page);
      w.setMode('open'); live(true);
    } catch (e) { /* ignore */ }
  }

  // ---------------- desktop ----------------
  var PEEK = [['lobby', 'auto'], ['saar', 'hover'], ['bolt', 'hover']];      // the main works, open on the desktop (and widgets on a phone)
  var FOLDERS = SHOW.filter(function (p) { return !PEEK.some(function (k) { return k[0] === p.id; }); });
  function peekHtml(id, play, phone) {
    var p = byId(id), a = p.actions[0];
    return '<article class="pw pw-' + id + '" data-p="' + id + '" style="--fc:' + p.color + '"><div class="im"><img ' + src(p.thumb) + ' alt="">' + film(p.small || p.media[0][1], phone ? 'auto' : play) + '</div>' +
      '<div class="ft">' + (p.app ? '<img src="' + APPS[p.app].icon + '" alt=""' + (APPS[p.app].sq ? ' class="sq"' : '') + '>' : '<span class="mini"></span>') + '<div class="tx"><b>' + esc(p.name) + '</b><small>' + esc(p.qs || p.q) + '</small></div>' +
      '<button class="btn soft small" data-try="' + a[0] + '" data-v="' + esc(a[3]) + '" aria-label="Try ' + esc(p.name) + '">Try it</button></div>' +
      '<button class="hit" aria-label="' + esc(p.name + '. ' + p.q) + '"></button></article>';
  }
  function wirePeek(el) {
    el.addEventListener('click', function (e) {
      var w = e.target.closest('.pw');
      if (!w) return;
      var t = e.target.closest('[data-try]'), r = (t || w).getBoundingClientRect();
      if (t) { if (t.dataset.try === 'app') openLobby(w.getBoundingClientRect()); else if (t.dataset.try === 'island') saarOpen('home'); else openUrl(t.dataset.v, r); return; }
      if (isPhone()) phoneProject(w.dataset.p); else openWork(w.dataset.p, r);
    });
    el.querySelectorAll('.pw').forEach(function (w) {
      var v = w.querySelector('video');
      if (v.dataset.play !== 'hover') return;
      var on = function () { v._want = true; filmTick(v); }, off = function () { v._want = false; v.classList.remove('run'); filmTick(v); setTimeout(function () { if (!v._want && v.getAttribute('src')) v.currentTime = 0; }, 360); };
      w.addEventListener('pointerenter', on); w.addEventListener('pointerleave', off);
      w.addEventListener('focusin', on); w.addEventListener('focusout', off);
    });
    films(el);
  }
  function drawDesk() {
    $('#hello').innerHTML =
      '<div class="who"><button class="face" id="face-go" aria-label="About me"><img src="' + ME.face + '" alt="Portrait of ' + esc(ME.name) + '" width="76" height="76"></button><span class="status"><span class="dot"></span>' + esc(ME.open) + '</span></div>' +
      '<h1>' + esc(ME.name) + '</h1><p class="hi">' + esc(ME.role) + ' in Tallinn. ' + esc(ME.hello) + '</p><p class="intro">' + esc(ME.intro) + '</p>' +
      '<div class="acts"><button class="btn main" id="work-go">See the work</button><button class="lnk" id="tour-go">Take the 1-minute tour' + ic('i-fwd', 15) + '</button></div>' +
      '<div class="links"><a href="' + ME.cv + '" download>' + ic('i-download', 17) + 'CV</a><a href="mailto:' + ME.email + '">' + ic('i-mail', 17) + 'Email</a><a href="' + ME.linkedin + '" target="_blank" rel="noopener">' + ic('i-users', 17) + 'LinkedIn</a><a href="classic.html">' + ic('i-file', 17) + 'Simple version</a></div>';
    $('#face-go').onclick = function (e) { openAbout(e.currentTarget.getBoundingClientRect()); };
    $('#work-go').onclick = function (e) { openWork(null, e.currentTarget.getBoundingClientRect()); };
    $('#tour-go').onclick = function () { tour(0); };
    $('#peek .pgrid').innerHTML = PEEK.map(function (k) { return peekHtml(k[0], k[1]); }).join('');
    wirePeek($('#peek .pgrid'));
    $('#folders').innerHTML = FOLDERS.map(function (p) {
      return '<button class="folder' + (p.app ? ' app' : '') + '" role="listitem" data-p="' + p.id + '" style="--fc:' + p.color + ';--ft:' + p.tab + '" aria-label="' + esc(p.name + '. ' + p.kind) + '">' +
        '<span class="art"><span class="back"></span><span class="paper"><img ' + src(p.thumb) + ' alt="" loading="lazy"></span><span class="front"><i></i></span>' + (p.app ? '<img class="badge" src="' + APPS[p.app].icon + '" alt="">' : '') + '</span>' +
        '<span class="lbl"><b>' + esc(p.short || p.name) + '</b></span></button>';
    }).join('');
    $('#folders').addEventListener('click', function (e) { var b = e.target.closest('.folder'); if (b) openWork(b.dataset.p, b.querySelector('.art').getBoundingClientRect()); });
  }
  function drawDock() {
    var items = [['lobby', appImg('lobby'), 'Lobby — voice app'], ['solby', appImg('solby'), 'Solby — browser'], ['saar', appImg('saar'), 'Saar — island'], ['|'],
      ['work', glyph('work'), 'Work'], ['about', glyph('about'), 'About me'], ['cv', glyph('cv'), 'CV (PDF)']];
    $('#dock').innerHTML = items.map(function (it) {
      if (it[0] === '|') return '<span class="sep" aria-hidden="true"></span>';
      return '<button class="dk" data-app="' + it[0] + '" aria-label="' + esc(it[2]) + '">' + it[1] + '<span class="tip">' + esc(it[2]) + '</span><span class="run"></span></button>';
    }).join('');
    $('#dock').addEventListener('click', function (e) {
      var b = e.target.closest('.dk');
      if (!b) return;
      var id = b.dataset.app, r = b.getBoundingClientRect(), w = WM.map[id];
      if (w && w.min) { restoreWin(w); return; }
      if (w && WM.focus === w && !w.min) { minWin(w); return; }
      if (id === 'lobby') openLobby(r); else if (id === 'solby') solbyWin(r); else if (id === 'saar') saarOpen();
      else if (id === 'work') openWork(null, r); else if (id === 'about') openAbout(r); else if (id === 'cv') openCv(r);
    });
  }
  function dockState() {
    document.querySelectorAll('#dock .dk').forEach(function (d) {
      var id = d.dataset.app;
      var on = !!WM.map[id] || Object.keys(WM.map).some(function (k) { return WM.map[k].o.dock === id; }) || (id === 'solby' && window.SolbyHost && window.SolbyHost.isOpen());
      d.classList.toggle('on', on || id === 'saar');
    });
    filmsAll();
  }

  // ---------------- tour ----------------
  var STEPS = [
    { t: 'Saar, my island for Windows', p: 'It’s the real one, live at the top of this screen. Type “timer 10” or “15% of 2400” in its search line. Then copy any text on the desktop and see what it offers.', go: function () { saarOpen('home'); } },
    { t: 'Lobby, a voice app for friends who game', p: 'The real interface with sample friends and a server. Try the chats, the voice room and the Terrarium — and watch Saar notice the call.', go: function () { collapseSaar(); openLobby(); } },
    { t: 'Solby, my browser', p: 'The frame is today’s sky. My web prototypes open inside it — try a tile, or the Guard test with a fake Steam address.', go: function () { solbyWin(); } },
    { t: 'Every project has its story', p: 'The question, what I decided, what I took back and what I’d test next, with a picture under each decision.', go: function () { openWork('lobby'); } },
    { t: 'Thanks for looking around', p: ME.open + '. ' + ME.place + ', office or remote.', go: function () { }, end: true }
  ];
  var TI = -1;
  function collapseSaar() { var w = saarWin(); try { if (w && w.setMode) w.setMode('compact'); } catch (e) { /* ignore */ } }
  function tour(i) {
    if (isPhone()) { phoneWork(); return; }
    var el = $('#tour');
    if (i < 0 || i >= STEPS.length) { el.classList.remove('on'); setTimeout(function () { el.hidden = true; }, 300); TI = -1; return; }
    TI = i;
    var s = STEPS[i];
    el.hidden = false;
    el.innerHTML = '<button class="x" aria-label="Close the tour">' + ic('i-x', 16) + '</button><div class="step">Tour · ' + (i + 1) + ' of ' + STEPS.length + '<span class="bars">' + STEPS.map(function (x, k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</span></div>' +
      '<h3>' + esc(s.t) + '</h3><p>' + esc(s.p) + '</p><div class="row">' + (i ? '<button class="btn soft small" data-t="back">Back</button>' : '') + '<span class="grow"></span>' +
      (s.end ? '<a class="btn soft small" href="' + ME.cv + '" download>Download CV</a><a class="btn main small" href="mailto:' + ME.email + '">Email me</a>' : '<button class="btn main small" data-t="next">Next</button>') + '</div>';
    requestAnimationFrame(function () { el.classList.add('on'); });
    el.onclick = function (e) {
      if (e.target.closest('.x')) return tour(-1);
      var b = e.target.closest('[data-t]');
      if (b) tour(TI + (b.dataset.t === 'next' ? 1 : -1));
    };
    setTimeout(s.go, 150);
  }

  // ---------------- phone ----------------
  var PH = { built: false, stack: [] }, DESK = false;
  function isPhone() { return root.classList.contains('phone'); }
  function decideMode() {
    var v = q.get('view');
    var phone = v === 'phone' ? true : v === 'desktop' ? false : (innerWidth < 1024 || innerHeight < 560);
    root.classList.toggle('phone', phone);
    if (phone && !PH.built) buildPhone();
    if (!phone && !DESK) { DESK = true; drawDesk(); }      // a phone never downloads the desktop's pictures
  }
  function buildPhone() {
    PH.built = true;
    var apps = [['lobby', appImg('lobby'), 'Lobby'], ['solby', appImg('solby'), 'Solby'], ['saar', appImg('saar'), 'Saar'], ['work', glyph('work'), 'Work'],
      ['about', glyph('about'), 'About'], ['cv', glyph('cv'), 'CV'], ['mail', glyph('mail'), 'Email'], ['in', glyph('linkedin'), 'LinkedIn']];
    $('#phone').innerHTML = '<button class="tap-island" aria-label="Saar — about the island"></button><div class="home">' +
      '<div class="who"><div class="row1"><button class="face" data-app="about" aria-label="About me"><img src="' + ME.face + '" alt="Portrait of ' + esc(ME.name) + '" width="62" height="62"></button><span class="dot"></span>' + esc(ME.open) + '</div>' +
      '<h1>' + esc(ME.name) + '</h1><p>' + esc(ME.role) + ' in Tallinn. ' + esc(ME.hello) + '</p>' +
      '<div class="row"><a class="btn main" href="mailto:' + ME.email + '">Email me</a><a class="btn soft" href="' + ME.cv + '" target="_blank" rel="noopener">CV</a></div></div>' +
      '<div class="widgets">' + PEEK.map(function (k) { return peekHtml(k[0], k[1], true); }).join('') + '</div>' +
      '<div class="grid">' + apps.map(function (a) { return '<button class="app" data-app="' + a[0] + '">' + a[1] + '<span>' + esc(a[2]) + '</span></button>'; }).join('') + '</div>' +
      '<section class="section"><h2>More work</h2>' + FOLDERS.map(pcard).join('') + '</section></div>' +
      '<nav class="pdock" aria-label="Dock">' + [['lobby', appImg('lobby')], ['solby', appImg('solby')], ['work', glyph('work')], ['about', glyph('about')]].map(function (a) { return '<button data-app="' + a[0] + '" aria-label="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</nav>';
    wirePeek($('#phone .widgets'));
    $('#phone').addEventListener('click', function (e) {
      if (e.target.closest('.tap-island')) return phoneProject('saar');
      var c = e.target.closest('.pcard'); if (c) return phoneProject(c.dataset.p);
      var b = e.target.closest('[data-app]'); if (!b) return;
      var id = b.dataset.app;
      if (id === 'lobby') phoneLobby(); else if (id === 'solby') phoneProject('solby'); else if (id === 'saar') phoneProject('saar');
      else if (id === 'work') phoneWork(); else if (id === 'about') phoneAbout(); else if (id === 'cv') window.open(ME.cv, '_blank', 'noopener');
      else if (id === 'mail') location.href = 'mailto:' + ME.email; else if (id === 'in') window.open(ME.linkedin, '_blank', 'noopener');
    });
    window.addEventListener('popstate', function () { if (PH.stack.length) closeSheet(true); });
  }
  function pcard(p) {
    return '<button class="pcard" data-p="' + p.id + '" style="--fc:' + p.color + '"><span class="th"><img ' + src(p.thumb) + ' alt="" loading="lazy"></span><span class="tx"><b>' + esc(p.name) + '</b><em>' + esc(p.q) + '</em></span></button>';
  }
  function sheet(title, html, after) {
    var s = document.createElement('section');
    s.className = 'sheet';
    s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', title);
    s.innerHTML = '<div class="sh-bar"><button class="bk">' + ic('i-back', 22) + 'Back</button><b>' + esc(title) + '</b></div><div class="sh-body">' + (html || '') + '</div>';
    document.body.appendChild(s);
    s.style.zIndex = 760 + PH.stack.length;
    PH.stack.push(s);
    try { history.pushState({ sheet: PH.stack.length }, ''); } catch (e) { /* file:// */ }
    s.querySelector('.bk').onclick = function () { try { history.back(); } catch (e) { closeSheet(true); } };
    requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add('on'); }); });
    if (after) after(s.querySelector('.sh-body'), s);
    return s;
  }
  function closeSheet() {
    var s = PH.stack.pop();
    if (!s) return;
    s.classList.remove('on');
    setTimeout(function () { s.remove(); }, 500);
  }
  function phoneLobby() {
    sheet('Lobby', '', function (b) {
      var done = loader(b, 'Starting Lobby…');
      var f = frame(lobbyUrl({ phone: true }), 'Lobby');
      f.addEventListener('load', function () { setTimeout(done, 250); });
      b.appendChild(f);
    });
  }
  function phoneWork() { sheet('Work', '<div class="list">' + SHOW.map(pcard).join('') + '</div>', function (b) { b.addEventListener('click', function (e) { var c = e.target.closest('.pcard'); if (c) phoneProject(c.dataset.p); }); }); }
  function phoneProject(id, replace) {
    var p = byId(id);
    if (!p) return;
    if (replace && PH.stack.length) { var top = PH.stack[PH.stack.length - 1]; var body = top.querySelector('.sh-body'); body.innerHTML = projectHtml(p, true); body._p = p; body.scrollTop = 0; top.querySelector('.sh-bar b').textContent = p.name; films(body); return; }
    sheet(p.name, projectHtml(p, true), function (b) { b._p = p; wireProject(b); films(b); });
  }
  function phoneAbout() { sheet('About me', aboutHtml(), function (b) { wireAbout(b); }); }
  function phoneViewer(p, i) { sheet(p.name, '', function (b) { b.style.background = '#111013'; viewerFill(b, p, i); }); }
  function phoneSite(url) {
    var host = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!/github\.io|^[a-z-]+\.html$/i.test(host)) { window.open(url, '_blank', 'noopener'); return; }
    sheet(host.replace(/^lgf5411\.github\.io\//, ''), '', function (b, s) {
      var done = loader(b, 'Opening…');
      var f = frame(url, host);
      f.addEventListener('load', function () { setTimeout(done, 200); });
      b.appendChild(f);
      var ext = document.createElement('button');
      ext.innerHTML = ic('i-ext', 20);
      ext.setAttribute('aria-label', 'Open in a new tab');
      ext.style.cssText = 'margin-left:auto;padding:0 10px';
      ext.onclick = function () { window.open(url, '_blank', 'noopener'); };
      var bar = s.querySelector('.sh-bar'); bar.querySelector('b').style.marginRight = '0'; bar.appendChild(ext);
    });
  }

  // ---------------- start ----------------
  window.OS = {
    sky: SKY, setSky: setSky, lobbyUrl: lobbyUrl,
    solbySites: function () { return C.sites; },
    open: function (what) { route(what); }
  };
  if (window.SolbyHost) window.SolbyHost.attach(window.OS);

  function route(what) {
    if (!what) return;
    var parts = what.split(':');
    if (parts[0] === 'lobby') openLobby();
    else if (parts[0] === 'solby') solbyWin(null, parts[1] ? [decodeURIComponent(parts.slice(1).join(':'))] : []);
    else if (parts[0] === 'saar') saarOpen();
    else if (parts[0] === 'work') openWork(parts[1] || null);
    else if (parts[0] === 'about') openAbout();
    else if (parts[0] === 'tour') tour(0);
  }

  function start() {
    drawDock(); wallpaper();
    $('#me-btn').onclick = function (e) { openAbout(e.currentTarget.getBoundingClientRect()); };
    $('#nav-work').onclick = function (e) { openWork(null, e.currentTarget.getBoundingClientRect()); };
    $('#nav-about').onclick = function (e) { openAbout(e.currentTarget.getBoundingClientRect()); };
    $('#nav-contact').onclick = function () { copy(ME.email, 'Email copied: ' + ME.email); };
    $('#sky-btn').onclick = nextSky;
    applySky(true);
    setInterval(function () { applySky(false); }, 30e3);
    decideMode();
    window.addEventListener('resize', decideMode);
    saarMount();
    dockState();
    var to = q.get('open') || ({ '#work': 'work', '#about': 'about' })[location.hash];      // the case pages link to index.html#work and #about
    if (to) setTimeout(function () { route(to); }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
