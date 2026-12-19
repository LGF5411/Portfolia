// Solby inside the portfolio.
// The frame (shell), the overlay and Solby's own pages are the real files from the Solby repo; they run in
// iframes. This file plays the part of Solby's Electron main process (src/main/main.js): tabs, history,
// pop-ups, the sky, Quiet and Guard, with demo data. Websites open in an iframe instead of a WebContentsView.
(function () {
  'use strict';
  var BASE = 'apps/solby/';
  var PAGE = { today: BASE + 'pages/today.html', blocked: BASE + 'pages/blocked.html', error: BASE + 'pages/error.html' };
  var LOBBY_HOST = 'app.lobby-voice.online';
  var FADE = 2.5 * 3600e3;
  var ENGINES = { google: 'Google', duck: 'DuckDuckGo', bing: 'Bing' };
  var SEARCH = { google: 'https://www.google.com/search?q=', duck: 'https://duckduckgo.com/?q=', bing: 'https://www.bing.com/search?q=' };
  // Sites that let another page show them (GitHub Pages and this portfolio).
  var FRAMABLE = /(^|\.)github\.io$/i;
  // Guard, demo copy: lookalike addresses Solby's real list catches (src/main/guard.js).
  var FAKES = {
    'steamcommunlty.com': { brand: 'Steam', real: 'steamcommunity.com', fake: 'steamcommunlty', realLabel: 'steamcommunity' },
    'discorcl.com': { brand: 'Discord', real: 'discord.com', fake: 'discorcl', realLabel: 'discord' },
    'paypa1.com': { brand: 'PayPal', real: 'paypal.com', fake: 'paypa1', realLabel: 'paypal' }
  };
  var VERSION = '0.2.0';

  var OS = null;          // the portfolio desktop (os.js) — sky and window controls
  var H = null;           // mounted window: { root, shell, overlay, sheet, win }
  var S = null;           // the "main process" state
  var subs = [];          // { frame: 'shell'|'overlay', w: window, ch, fn }
  var pages = [];         // { w: window, refresh: fn }

  function now() { return Date.now(); }
  function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function originOf(u) { try { var x = new URL(u); return /^https?:$/.test(x.protocol) ? x.origin : ''; } catch (e) { return ''; } }
  function isInternal(u) { return !u || /^solby:/i.test(u); }
  function abs(rel) { return new URL(rel, location.href).href; }
  function own(u) { try { return new URL(u, location.href).origin === location.origin; } catch (e) { return false; } }

  function fresh() {
    var t0 = now();
    return {
      tabs: [], active: 0, next: 1, pop: null, toast: null, find: null, anchors: {}, sheet: { x: 0, y: 0, w: 0, h: 0 }, win: { w: 1200, h: 760 },
      quietOn: true, day: { ads: 186, trk: 74 }, support: [], skyPick: 'auto', place: 'tallinn', search: 'google', rest: true,
      match: { on: false, start: 0, slept: [], freed: 0 }, matchAuto: true, summary: null, downloads: [], account: null, perms: [],
      hidden: [], fullscreen: false,
      yesterday: [
        { id: 'y1', title: 'Koit v4 — browser concept', url: 'https://www.figma.com/', favicon: null },
        { id: 'y2', title: 'Tallinn sunrise and sunset times', url: 'https://www.timeanddate.com/sun/estonia/tallinn', favicon: null }
      ],
      born: t0
    };
  }

  // ---------- frames talk to us ----------
  function frameKind(w) {
    if (H && H.shell && w === H.shell.contentWindow) return 'shell';
    if (H && H.overlay && w === H.overlay.contentWindow) return 'overlay';
    return '';
  }
  function emit(ch, data, only) {
    subs = subs.filter(function (s) { try { return !s.w.closed && s.w.document; } catch (e) { return false; } });
    subs.forEach(function (s) { if (s.ch === ch && (!only || s.frame === only)) { try { s.fn(data); } catch (e) { console.warn('solby', e); } } });
  }

  // ---------- tabs ----------
  var TITLES = [
    [/lgf5411\.github\.io\/bolt-web-concept/i, 'Bolt — airport fare prototype'],
    [/lgf5411\.github\.io\/Organic-shop/i, 'Organic Shop — redesign concept'],
    [/lgf5411\.github\.io\/Talink/i, 'Tallink — Pane detsember pausile'],
    [/lgf5411\.github\.io\/pilk/i, 'Pilk — one idea, every size'],
    [/\/lobby\.html/i, 'Lobby — case study'],
    [/\/bolt\.html/i, 'Bolt — case study'],
    [/\/pc\.html/i, 'Mänguarvutid.ee — case study'],
    [/\/classic\.html/i, 'Andrii Shnayder — portfolio']
  ];
  function titleFor(u) {
    for (var i = 0; i < TITLES.length; i++) if (TITLES[i][0].test(u)) return TITLES[i][1];
    return hostOf(u) || u;
  }
  function lobbyIcon() { return abs('media/icons/lobby-64.png'); }

  function tabById(id) { return S.tabs.find(function (t) { return t.id === id; }) || null; }
  function activeTab() { return tabById(S.active); }

  function frameFor(t) {
    if (t.frame) return t.frame;
    var f = document.createElement('iframe');
    f.className = 'solby-page';
    f.setAttribute('title', 'Page');
    f.setAttribute('allow', 'autoplay; fullscreen');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.addEventListener('load', function () {
      t.loading = false;
      try { if (own(f.src) && !t.internal && !t.lobby && !t.error && !t.blocked && f.contentDocument && f.contentDocument.title) t.title = f.contentDocument.title; } catch (e) { /* other site */ }
      broadcast();
    });
    H.sheet.appendChild(f);
    t.frame = f;
    return f;
  }

  function addTab(o) {
    var t = { id: S.next++, url: '', title: 'New tab', favicon: null, pinned: !!o.pinned, seen: o.seen || now(), loading: false, audible: false,
      vol: 100, clear: false, keep: false, ads: 0, trk: 0, blocked: null, error: null, hist: [], hi: -1, frame: null, internal: true, lobby: false };
    S.tabs.push(t);
    if (o.pinned) S.tabs.sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0); });
    if (!o.background) S.active = t.id;
    go(t, o.url || 'solby://today', true);
    if (o.seen) t.seen = o.seen;
    return t;
  }

  function resolveInput(text) {
    var q = String(text || '').trim();
    if (!q) return null;
    if (/^solby:/i.test(q)) return { url: 'solby://today' };
    if (/^https?:\/\//i.test(q)) return { url: q };
    if (!/\s/.test(q) && /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(q)) return { url: 'https://' + q };
    return { url: SEARCH[S.search] + encodeURIComponent(q), search: true };
  }

  function go(t, url, push) {
    if (!url) return;
    var internal = isInternal(url);
    var host = internal ? '' : hostOf(url);
    t.blocked = null; t.error = null; t.lobby = false; t.internal = internal; t.url = url; t.loading = true;
    if (push !== false) { t.hist = t.hist.slice(0, t.hi + 1); t.hist.push(url); t.hi = t.hist.length - 1; }
    var f = frameFor(t);
    if (internal) {
      t.title = 'New tab'; t.favicon = null; t.ads = 0; t.trk = 0;
      f.src = PAGE.today + '?t=' + t.id;
    } else if (FAKES[host] && S.allow !== host) {
      var x = FAKES[host];
      var p = 0; while (p < x.fake.length && p < x.realLabel.length && x.fake[p] === x.realLabel[p]) p++;
      var s = 0; while (s < x.fake.length - p && s < x.realLabel.length - p && x.fake[x.fake.length - 1 - s] === x.realLabel[x.realLabel.length - 1 - s]) s++;
      t.blocked = { host: host, brand: x.brand, real: x.real, reason: 'lookalike', suffix: '.com', realSuffix: '.com', shown: host,
        marks: { fake: [x.fake.slice(0, p), x.fake.slice(p, x.fake.length - s), x.fake.slice(x.fake.length - s)], real: [x.realLabel.slice(0, p), x.realLabel.slice(p, x.realLabel.length - s), x.realLabel.slice(x.realLabel.length - s)] } };
      t.title = 'Possible fake — ' + host; t.favicon = null;
      f.src = PAGE.blocked;
      if (t.id === S.active) S.pop = null;
    } else if (host === LOBBY_HOST || host === 'lobby-voice.online' && /\/app\b/.test(url)) {
      // Lobby in the browser: the real web app, here as the portfolio's demo build with sample friends.
      t.lobby = true; t.title = 'Lobby'; t.favicon = lobbyIcon(); t.ads = 0; t.trk = 0;
      f.src = OS ? OS.lobbyUrl({ embed: 'solby' }) : 'apps/lobby/preview.html?demo=1&lang=en&srv=voice&n=4';
    } else if (own(url) || FRAMABLE.test(host)) {
      t.title = titleFor(url); t.favicon = null; t.ads = 0; t.trk = 0;
      f.src = url;
    } else {
      t.error = { code: 'embed', desc: '' };
      t.title = host || 'Page'; t.favicon = null;
      f.src = PAGE.error + '?u=' + encodeURIComponent(url);
    }
    t.seen = now();
    show();
    broadcast();
  }

  function select(id) {
    var t = tabById(id);
    if (!t) return;
    S.active = id; t.seen = now();
    if (S.pop && S.pop.kind !== 'suggest') S.pop = null;
    show(); broadcast();
  }
  function closeTab(id) {
    var i = S.tabs.findIndex(function (t) { return t.id === id; });
    if (i < 0) return;
    var t = S.tabs[i];
    if (t.frame) t.frame.remove();
    S.closed = S.closed || []; S.closed.push(t.url);
    S.tabs.splice(i, 1);
    if (!S.tabs.length) { addTab({ url: 'solby://today' }); return; }
    if (S.active === id) S.active = (S.tabs[Math.min(i, S.tabs.length - 1)] || S.tabs[0]).id;
    show(); broadcast();
  }
  function togglePin(id) {
    var t = tabById(id);
    if (!t || t.internal) return;
    t.pinned = !t.pinned;
    S.tabs.sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0); });
    broadcast();
  }
  function navAct(a) {
    var t = activeTab();
    if (!t) return;
    if (a === 'back' && t.hi > 0) { t.hi--; go(t, t.hist[t.hi], false); }
    else if (a === 'fwd' && t.hi < t.hist.length - 1) { t.hi++; go(t, t.hist[t.hi], false); }
    else if (a === 'reload') { go(t, t.url, false); }
    else if (a === 'stop') { t.loading = false; broadcast(); }
  }
  function restore(id) {
    var y = S.yesterday.find(function (x) { return x.id === id; });
    if (!y) return;
    S.yesterday = S.yesterday.filter(function (x) { return x !== y; });
    addTab({ url: y.url });
  }

  // Only the active page is shown, on the white sheet the frame left for it.
  function show() {
    if (!H) return;
    var r = S.sheet;
    S.tabs.forEach(function (t) {
      if (!t.frame) return;
      var on = t.id === S.active;
      t.frame.style.cssText = 'left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.w + 'px;height:' + r.h + 'px;visibility:' + (on ? 'visible' : 'hidden');
    });
  }

  // ---------- state for the frame and the overlay ----------
  function sky(n) {
    var pick = OS ? OS.sky.pick : S.skyPick;
    var d = window.Sky.day(n, S.place);
    var phase = S.match.on ? 'night' : (pick !== 'auto' && window.Sky.PICK_X[pick] != null ? pick : d.phase);
    return { phase: phase, pick: pick, place: d.place.name, placeKey: d.key, rise: d.rise, set: d.set,
      sunX: S.match.on ? 50 : (pick !== 'auto' && window.Sky.PICK_X[pick] != null ? window.Sky.PICK_X[pick] : d.sunX), daylight: Math.round((d.set - d.rise) / 60000) };
  }
  function pub(t, n) {
    var u = t.url || '';
    return {
      id: t.id, title: t.title || 'New tab', url: t.internal ? '' : u, host: t.internal ? '' : hostOf(u), favicon: t.favicon, pinned: t.pinned,
      active: t.id === S.active, loading: !!t.loading, audible: !!t.audible, vol: t.vol, clear: t.clear, keep: t.keep, limited: false,
      fading: !t.pinned && !t.audible && n - t.seen >= FADE, asleep: !!(S.match.on && !t.lobby && t.id !== S.active),
      blocked: t.blocked || null, error: t.error ? { code: String(t.error.code), desc: t.error.desc } : null,
      secure: /^https:/i.test(u) || t.internal || own(u), local: false, internal: t.internal && !t.blocked && !t.error, ads: t.ads, trk: t.trk,
      canBack: t.hi > 0, canFwd: t.hi < t.hist.length - 1, lobby: t.lobby, supported: S.support.indexOf(hostOf(u)) >= 0, zoom: 100
    };
  }
  function snapshot() {
    var n = now();
    var t = activeTab();
    var perm = t && S.perms.find(function (p) { return p.tabId === t.id; });
    return {
      now: n, version: VERSION, platform: 'win32', account: S.account,
      tabs: S.tabs.map(function (x) { return pub(x, n); }), activeId: S.active,
      yesterday: S.yesterday.map(function (y) { return { id: y.id, title: y.title, url: y.url, host: hostOf(y.url), favicon: y.favicon }; }),
      sky: sky(n), places: Object.keys(window.Sky.PLACES).map(function (k) { return { key: k, name: window.Sky.PLACES[k].name }; }),
      search: S.search, engines: Object.keys(ENGINES).map(function (k) { return { key: k, name: ENGINES[k] }; }),
      rest: S.rest,
      quiet: { on: S.quietOn, ready: true, updatedAt: S.born, ads: S.day.ads, trk: S.day.trk },
      match: { on: S.match.on, auto: S.matchAuto, since: S.match.start, slept: S.match.slept.length, freed: S.match.freed, watch: true },
      summary: S.summary, downloads: [],
      perm: perm ? { id: perm.id, origin: perm.origin, host: hostOf(perm.origin), kind: perm.kind, external: '' } : null,
      sitePerms: [], toast: S.toast, find: S.find ? { text: S.find.text, at: 0, of: 0 } : null,
      fullscreen: false, maximized: H && H.win ? H.win.isMax() : false,
      win: S.win, anchors: S.anchors, pop: S.pop ? { kind: S.pop.kind } : null
    };
  }
  function computeLayer() {
    if (S.pop) return S.pop;
    var t = activeTab();
    if (t && t.blocked) return { kind: 'guard', mode: 'float', key: 'guard' + t.id + t.blocked.host };
    if (S.summary) return { kind: 'summary', mode: 'float', key: 'summary' };
    if (S.match.on) return { kind: 'matchbar', mode: 'float', key: 'matchbar' };
    if (S.toast) return { kind: 'toast', mode: 'float', key: 'toast' + S.toast.id };
    return null;
  }

  var bTimer = 0, layerKey = '', lastPhase = '';
  function broadcast() {
    if (bTimer || !S) return;
    bTimer = setTimeout(function () { bTimer = 0; flush(); }, 16);
  }
  function flush() {
    if (!H) return;
    var st = snapshot();
    st.layer = computeLayer();
    st.layerKey = st.layer ? st.layer.kind + ':' + (st.layer.key || '') : '';
    emit('state', st);
    syncLayer(st.layer, st.layerKey);
    if (st.sky.phase !== lastPhase) {
      lastPhase = st.sky.phase;
      pages.forEach(function (p) { try { p.refresh && p.refresh(); } catch (e) { /* page gone */ } });
    }
  }
  // Pop-ups: a modal one gets the whole window (with its backdrop); a floating one only its own rectangle.
  function syncLayer(layer, key) {
    var o = H.overlay;
    if (!layer) { o.style.visibility = 'hidden'; o.style.pointerEvents = 'none'; layerKey = ''; return; }
    if (key === layerKey) return;
    layerKey = key;
    if (layer.mode === 'modal') {
      o.style.cssText = 'left:0;top:0;width:100%;height:100%;visibility:visible;pointer-events:auto';
      if (layer.focus !== false) setTimeout(function () { try { o.contentWindow.focus(); } catch (e) { /* ignore */ } }, 0);
    } else {
      o.style.visibility = 'hidden'; // shown when the overlay reports its size
    }
  }
  function overlaySize(r) {
    if (!r || r.key !== layerKey) return;
    var o = H.overlay;
    o.style.cssText = 'left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.w + 'px;height:' + r.h + 'px;visibility:visible;pointer-events:auto';
  }

  function openPop(kind, anchor, data) {
    var MODAL = { y: 1, sky: 1, menu: 1, quiet: 1, vol: 1, site: 1, dl: 1, acct: 1 };
    if (S.pop && S.pop.kind === kind && kind !== 'suggest') { closePop(); return; }
    S.pop = { kind: kind, mode: MODAL[kind] ? 'modal' : 'float', key: kind + (kind === 'suggest' || kind === 'find' ? '' : now()), anchor: anchor || null, data: data || {}, focus: kind !== 'suggest' };
    broadcast();
  }
  function closePop() { if (!S.pop) return; S.pop = null; broadcast(); }
  function toast(text, icon) {
    S.toast = { id: now(), text: text, icon: icon || 'i-check' };
    broadcast();
    var id = S.toast.id;
    setTimeout(function () { if (S.toast && S.toast.id === id) { S.toast = null; broadcast(); } }, 2800);
  }
  function focusOmni(text) {
    if (bTimer) { clearTimeout(bTimer); bTimer = 0; flush(); }
    try { H.shell.contentWindow.focus(); } catch (e) { /* ignore */ }
    emit('focus-omni', text || '', 'shell');
  }

  // ---------- address bar suggestions ----------
  function sites() {
    return OS ? OS.solbySites() : [];
  }
  function suggest(text) {
    var q = String(text || '').trim();
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var out = [], seen = {};
    var add = function (x) { if (out.length >= 7 || seen[x.url]) return; seen[x.url] = 1; out.push(x); };
    if (!words.length) {
      S.tabs.filter(function (t) { return t.id !== S.active && !t.internal; }).sort(function (a, b) { return b.seen - a.seen; }).slice(0, 5)
        .forEach(function (t) { add({ kind: 'switch', id: t.id, title: t.title, url: t.url, sub: hostOf(t.url), favicon: t.favicon, tag: 'Switch to tab', tagIcon: 'i-arrow' }); });
      return out;
    }
    var hit = function (s) { var h = s.toLowerCase(); return words.every(function (w) { return h.indexOf(w) >= 0; }); };
    var typed = resolveInput(q);
    if (typed && !typed.search) add({ kind: 'url', title: q, url: typed.url, sub: 'Open this address', icon: 'i-globe', tag: 'Open', tagIcon: 'i-arrow' });
    S.tabs.forEach(function (t) { if (t.id !== S.active && !t.internal && hit(t.title + ' ' + t.url)) add({ kind: 'switch', id: t.id, title: t.title, url: t.url, sub: hostOf(t.url), favicon: t.favicon, tag: t.pinned ? 'Pinned' : 'Switch to tab', tagIcon: t.pinned ? 'i-tack' : 'i-arrow' }); });
    S.yesterday.forEach(function (y) { if (hit(y.title + ' ' + y.url)) add({ kind: 'restore', id: y.id, title: y.title, url: y.url, sub: hostOf(y.url), favicon: y.favicon, tag: 'Bring back', tagIcon: 'i-restore' }); });
    sites().forEach(function (s) { if (hit(s.title + ' ' + s.url)) add({ kind: 'open', title: s.title, url: s.url, sub: hostOf(s.url) || 'this portfolio', icon: 'i-history', tag: 'History', tagIcon: 'i-history' }); });
    add({ kind: 'search', title: 'Search for “' + q + '”', url: 'search:' + q, q: q, sub: ENGINES[S.search], icon: 'i-search', tag: 'Search', tagIcon: 'i-search' });
    return out;
  }
  function pickSuggestion(item) {
    if (!item) return;
    S.pop = null;
    if (item.kind === 'switch') select(item.id);
    else if (item.kind === 'restore') restore(item.id);
    else openFromOmni(item.kind === 'search' ? resolveInput(item.q).url : item.url);
    broadcast();
  }
  function openFromOmni(url) {
    var t = activeTab();
    if (!t || t.pinned) addTab({ url: url }); else go(t, url);
  }

  // ---------- messages from the frame and the overlay ----------
  function recv(ch, d) {
    var t = activeTab();
    switch (ch) {
      case 'layout':
        if (d && d.sheet) S.sheet = d.sheet;
        if (d && d.anchors) S.anchors = d.anchors;
        if (H) S.win = { w: H.root.clientWidth, h: H.root.clientHeight };
        show(); broadcast(); return;
      case 'tab:new': addTab({ url: d && d.url }); return;
      case 'tab:select': select(d); return;
      case 'tab:close': closeTab(d); return;
      case 'tab:pin': togglePin(d); return;
      case 'nav': navAct(d); return;
      case 'omni:input': {
        var items = suggest(d);
        if (!items.length) { if (S.pop && S.pop.kind === 'suggest') closePop(); return; }
        S.pop = { kind: 'suggest', mode: 'float', key: 'suggest', anchor: S.anchors.omni || null, data: { items: items, hi: 0, text: d }, focus: false };
        broadcast(); return;
      }
      case 'omni:hi':
        if (!S.pop || S.pop.kind !== 'suggest') return;
        S.pop.data.hi = (S.pop.data.hi + d + S.pop.data.items.length) % S.pop.data.items.length; S.pop.data.moved = true; broadcast(); return;
      case 'omni:enter': {
        var pop = S.pop && S.pop.kind === 'suggest' ? S.pop : null;
        if (pop && (pop.data.moved || pop.data.text === d) && pop.data.items[pop.data.hi]) { pickSuggestion(pop.data.items[pop.data.hi]); return; }
        var r = resolveInput(d); S.pop = null;
        if (r) openFromOmni(r.url);
        broadcast(); return;
      }
      case 'omni:pick': if (S.pop && S.pop.kind === 'suggest') pickSuggestion(S.pop.data.items[d]); return;
      case 'omni:blur': setTimeout(function () { if (S.pop && S.pop.kind === 'suggest') closePop(); }, 180); return;
      case 'pop': openPop(d.kind, d.anchor, d.data); return;
      case 'pop:close': closePop(); return;
      case 'overlay:size': overlaySize(d); return;
      case 'win':
        if (!H || !H.win) return;
        if (d === 'min') H.win.minimize(); else if (d === 'max') H.win.toggleMax(); else if (d === 'close') H.win.close();
        return;
      case 'acct':
        closePop();
        if (d && d.action === 'lobby') { var lt = S.tabs.find(function (x) { return x.lobby; }); if (lt) select(lt.id); else addTab({ url: 'https://' + LOBBY_HOST + '/', pinned: true }); }
        else if (d && d.action) addTab({ url: 'https://accounts.google.com/' });
        return;
      case 'yesterday:restore': closePop(); restore(d); return;
      case 'sky:set': if (OS) OS.setSky(d); else S.skyPick = d; broadcast(); return;
      case 'place:set': if (window.Sky.PLACES[d]) { S.place = d; broadcast(); } return;
      case 'search:set': if (ENGINES[d]) { S.search = d; broadcast(); } return;
      case 'quiet:toggle': S.quietOn = !S.quietOn; broadcast(); return;
      case 'quiet:support': { var h = t && hostOf(t.url); if (!h) return; var i = S.support.indexOf(h); if (i >= 0) S.support.splice(i, 1); else S.support.push(h); broadcast(); return; }
      case 'vol:set': { var vt = tabById(d && d.id); if (!vt) return; if (d.vol != null) vt.vol = Math.max(0, Math.min(300, Math.round(d.vol / 5) * 5)); if (d.clear != null) vt.clear = !!d.clear; if (d.keep != null) vt.keep = !!d.keep; broadcast(); return; }
      case 'match':
        closePop();
        if (d) { S.match = { on: true, start: now(), slept: S.tabs.filter(function (x) { return !x.lobby && x.id !== S.active; }).map(function (x) { return x.id; }), freed: 412 * 1024 }; }
        else if (S.match.on) { var mins = Math.max(1, Math.round((now() - S.match.start) / 60000)); S.summary = { mins: mins, slept: S.match.slept.length, freedMB: Math.round(S.match.freed / 1024), ads: 12, trk: 5, dl: 0 }; S.match = { on: false, start: 0, slept: [], freed: 0 }; }
        broadcast(); return;
      case 'match:auto': S.matchAuto = !S.matchAuto; broadcast(); return;
      case 'rest:toggle': S.rest = !S.rest; broadcast(); return;
      case 'summary:close': S.summary = null; broadcast(); return;
      case 'site:reset': if (t) toast('Permissions reset for ' + hostOf(t.url), 'i-shield-ok'); return;
      case 'guard':
        if (!t || !t.blocked) return;
        if (d === 'real') go(t, 'https://' + t.blocked.real + '/');
        else if (d === 'anyway') { S.allow = t.blocked.host; go(t, t.url, false); }
        else if (d === 'close') closeTab(t.id);
        return;
      case 'find': if (S.find) S.find.text = String((d && d.text) || ''); broadcast(); return;
      case 'find:close': S.find = null; closePop(); return;
      case 'zoom': toast('Zoom works in the Windows app', 'i-info'); return;
      case 'devtools': case 'default-browser': toast('That one is in the Windows app', 'i-info'); return;
      case 'dl': case 'perm': return;
      default: return;
    }
  }

  // ---------- the API ----------
  window.SolbyHost = {
    attach: function (os) { OS = os; },
    // frame side: what Electron's preload would expose
    bridge: function (w) {
      return {
        send: function (ch, data) { if (!frameKind(w)) return; recv(ch, data); },
        on: function (ch, fn) {
          var s = { frame: frameKind(w), w: w, ch: ch, fn: fn };
          subs.push(s);
          if (ch === 'state' && S && H) setTimeout(broadcast, 0);
          return function () { subs = subs.filter(function (x) { return x !== s; }); };
        }
      };
    },
    pageApi: function (w) {
      var tabOfWin = function () { return S && S.tabs.find(function (t) { return t.frame && t.frame.contentWindow === w; }); };
      var entry = { w: w, refresh: null };
      pages.push(entry);
      return {
        today: function () {
          var n = now(), d = window.Sky.day(n, S.place), sk = sky(n);
          var tiles = sites().filter(function (s) { return S.hidden.indexOf(originOf(s.url) || s.url) < 0; })
            .map(function (s) { return { url: s.url, title: s.title, host: hostOf(s.url) || 'portfolio', origin: originOf(s.url) || s.url, favicon: s.favicon ? abs(s.favicon) : null }; });
          return Promise.resolve({ now: n, phase: sk.phase, pick: sk.pick, place: d.place.name, rise: d.rise, set: d.set, start: d.start, end: d.end,
            tiles: tiles, engine: ENGINES[S.search], yesterday: S.yesterday.length, rest: S.rest, quiet: { ads: S.day.ads, trk: S.day.trk, on: S.quietOn } });
        },
        info: function () {
          var t = tabOfWin();
          var url = t ? t.url : '';
          return Promise.resolve(t ? { url: url, host: hostOf(url), blocked: t.blocked, error: t.error, phase: sky(now()).phase } : null);
        },
        focusOmni: function (text) { focusOmni(typeof text === 'string' ? text.slice(0, 200) : ''); },
        go: function (url, tab) { var t = tabOfWin(); if (tab || !t) addTab({ url: url, background: !!tab }); else go(t, url); },
        hide: function (origin) { S.hidden.push(String(origin)); },
        yesterday: function () { openPop('y', S.anchors.y); },
        openTab: function (id) { select(id); },
        restore: function (id) { restore(id); },
        retry: function () { var t = tabOfWin(); if (t) go(t, t.url, false); },
        onRefresh: function (fn) { entry.refresh = fn; }
      };
    },
    // window side (os.js): put Solby into a window body
    mount: function (root, win, opts) {
      opts = opts || {};
      S = fresh(); subs = []; pages = []; layerKey = ''; lastPhase = '';
      root.innerHTML = '';
      var shell = document.createElement('iframe');
      shell.className = 'solby-shell'; shell.title = 'Solby'; shell.src = BASE + 'shell.html';
      var sheet = document.createElement('div'); sheet.className = 'solby-sheet';
      var overlay = document.createElement('iframe');
      overlay.className = 'solby-overlay'; overlay.title = 'Solby menus'; overlay.src = BASE + 'overlay.html';
      overlay.style.visibility = 'hidden';
      root.appendChild(shell); root.appendChild(sheet); root.appendChild(overlay);
      H = { root: root, shell: shell, overlay: overlay, sheet: sheet, win: win };
      S.win = { w: root.clientWidth, h: root.clientHeight };
      // Lobby is pinned on first run, like in the Windows app.
      addTab({ url: 'https://' + LOBBY_HOST + '/', pinned: true, background: true });
      // A tab nobody opened for three hours has lost its colour (it rests in Yesterday at 04:00).
      addTab({ url: 'https://lgf5411.github.io/Talink/', background: true, seen: now() - 3 * 3600e3 });
      (opts.urls || []).forEach(function (u, i) { addTab({ url: u, background: i > 0 }); });
      if (!opts.urls || !opts.urls.length) addTab({ url: 'solby://today' });
      new ResizeObserver(function () { S.win = { w: root.clientWidth, h: root.clientHeight }; emit('relayout', null, 'shell'); broadcast(); }).observe(root);
      broadcast();
    },
    open: function (url, opts) {
      if (!H || !S) return false;
      if (opts && opts.reuse) { var t = S.tabs.find(function (x) { return x.url === url; }); if (t) { select(t.id); return true; } }
      addTab({ url: url });
      return true;
    },
    unmount: function () { if (H) H.root.innerHTML = ''; H = null; S = null; subs = []; pages = []; },
    skyChanged: function () { broadcast(); },
    dragStart: function (x, y) { if (H && H.win) H.win.dragStart(x, y); },
    dragMove: function (x, y) { if (H && H.win) H.win.dragMove(x, y); },
    dragEnd: function () { if (H && H.win) H.win.dragEnd(); },
    toggleMax: function () { if (H && H.win) H.win.toggleMax(); },
    isOpen: function () { return !!H; }
  };
})();
