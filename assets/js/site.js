/* Portfolio behaviour. Everything here is an extra: with JS off the pages read the same, just still. */
(function () {
  var root = document.documentElement;
  /* calm = the system asks for less motion, or the visitor switched it off (set in <head>, before paint) */
  var reduce = root.classList.contains('calm');
  var osReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 0a. Old links: ?for=ecommerce and ?for=beauty now have pages of their own. */
  (function () {
    var f = null; try { f = new URLSearchParams(location.search).get('for'); } catch (e) {}
    var to = { ecommerce: 'shop/', beauty: 'beauty/' }[f];
    if (to && document.querySelector('.hero') && !/\/(shop|beauty)\/(index\.html)?$/.test(location.pathname)) location.replace(to);
  })();

  /* 0b. The reel: seven projects take turns on the first screen. Names under it are its tabs. */
  (function () {
    var reel = document.querySelector('[data-reel]'); if (!reel) return;
    var slides = [].slice.call(reel.querySelectorAll('.slide')), nav = document.querySelector('.hero .index'),
        tabs = [].slice.call(document.querySelectorAll('[data-reel-tab]')), cap = document.querySelector('.reelcap'),
        i = 0, timer = null, hold = false, D = 5200, root = document.documentElement;
    function calm() { return root.classList.contains('calm'); }
    function schedule() {
      clearTimeout(timer);
      var auto = !hold && !calm() && !document.hidden;
      if (nav) { nav.classList.remove('auto'); if (auto) { void nav.offsetWidth; nav.classList.add('auto'); } }
      if (auto) timer = setTimeout(function () { go(i + 1); }, D);
    }
    function go(n) {
      var v = slides[i].querySelector('video'); if (v) v.pause();
      slides[i].classList.remove('on'); slides[i].setAttribute('tabindex', '-1'); if (tabs[i]) tabs[i].classList.remove('on');
      i = (n + slides.length) % slides.length;
      var s = slides[i]; s.classList.add('on'); s.removeAttribute('tabindex'); if (tabs[i]) tabs[i].classList.add('on');
      reel.style.setProperty('--glow', s.getAttribute('data-glow'));
      if (cap) { cap.querySelector('b').textContent = s.getAttribute('data-name'); cap.querySelector('span').textContent = s.getAttribute('data-what'); cap.querySelector('a').href = s.href; }
      v = s.querySelector('video');
      if (v && !calm()) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      schedule();
    }
    tabs.forEach(function (t, n) {
      t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; hold = true; if (n !== i) go(n); else schedule(); });
      t.addEventListener('pointerleave', function () { hold = false; schedule(); });
      t.addEventListener('focus', function () { hold = true; if (n !== i) go(n); else schedule(); });
      t.addEventListener('blur', function () { hold = false; schedule(); });
    });
    reel.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; hold = true; schedule(); });
    reel.addEventListener('pointerleave', function () { hold = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    go(0);
  })();

  /* 0c. Before and after: drag the line. */
  [].forEach.call(document.querySelectorAll('[data-cmp]'), function (c) {
    var r = c.querySelector('input[type=range]');
    function set() { c.style.setProperty('--p', r.value + '%'); }
    r.addEventListener('input', set); set();
  });

  /* 0d. "Try it on this page": the live prototype loads into the frame only when asked. */
  [].forEach.call(document.querySelectorAll('[data-live]'), function (b) {
    b.addEventListener('click', function () {
      var box = document.querySelector('.case-hero'); if (!box) { location.href = b.getAttribute('data-live'); return; }
      if (window.innerWidth < 900) { window.open(b.getAttribute('data-live'), '_blank', 'noopener'); return; }
      box.innerHTML = '<div class="frame wide live"><iframe title="Live prototype" src="' + b.getAttribute('data-live') + '"></iframe></div><p class="small livenote">This is the real thing, running inside the page. Click around.</p>';
      box.classList.add('in'); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); b.disabled = true; b.textContent = 'Running below';
    });
  });

  /* 0. Motion switch: footer always; header only when the system setting silenced the page. */
  [].forEach.call(document.querySelectorAll('[data-motion]'), function (b) {
    var top = b.classList.contains('motion--top');
    b.textContent = reduce ? (top ? 'Turn motion on' : 'Motion is off. Turn on') : 'Motion is on. Turn off';
    if (top) b.hidden = !(reduce && osReduce);
    b.addEventListener('click', function () {
      try { localStorage.setItem('motion', reduce ? 'on' : 'off'); } catch (e) {}
      location.reload();
    });
  });

  /* 1. Reveal on scroll. Low threshold + a failsafe, so nothing can stay hidden on a tall desktop screen. */
  var items = [].slice.call(document.querySelectorAll('[data-r]'));
  function show(el) { el.classList.add('in'); }
  if (!('IntersectionObserver' in window)) {
    items.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
    /* failsafe: anything already above the fold line after load is shown even if the observer never fires */
    window.addEventListener('load', function () {
      setTimeout(function () {
        items.forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight) show(el);
        });
      }, 400);
    });
  }

  /* 2. Videos play only while on screen. */
  var vids = [].slice.call(document.querySelectorAll('video[data-auto]'));
  if ('IntersectionObserver' in window && !reduce) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { v.muted = true; vio.observe(v); });
  } else if (reduce) {
    /* calm: nothing plays by itself; case-page videos get controls, home videos stay as stills inside their links */
    vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = !v.closest('a'); });
  }

  /* 3. The page takes the light of the project in view. */
  var tones = [].slice.call(document.querySelectorAll('[data-tone-zone]'));
  var base = root.getAttribute('data-tone') || '';
  function tone() {
    var mid = window.innerHeight * 0.5, pick = base;
    for (var i = 0; i < tones.length; i++) {
      var r = tones[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) { pick = tones[i].getAttribute('data-tone-zone'); break; }
    }
    if (pick) root.setAttribute('data-tone', pick); else root.removeAttribute('data-tone');
  }

  /* 4. Small parallax for the phone frames. */
  var pars = reduce ? [] : [].slice.call(document.querySelectorAll('[data-par]'));
  function par() {
    var h = window.innerHeight;
    pars.forEach(function (el) {
      var host = el.parentElement.getBoundingClientRect();
      if (host.bottom < -100 || host.top > h + 100) return;
      var t = (host.top + host.height / 2 - h / 2) / h;          /* -0.5 .. 0.5 around the middle */
      el.style.transform = 'translate3d(0,' + (t * -parseFloat(el.getAttribute('data-par'))).toFixed(1) + 'px,0)';
    });
  }
  var tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(function () { tick = false; if (tones.length) tone(); par(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* 5. Hero follows the pointer a little (desktop). */
  var stage = document.querySelector('.hero .stage');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (stage && fine && !reduce) {
    window.addEventListener('pointermove', function (e) {
      stage.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
      stage.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3));
    }, { passive: true });
  }

  /* 6. "Open case" label that rides the pointer over project media (desktop). */
  if (fine) {
    var c = document.createElement('div');
    c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    [].forEach.call(document.querySelectorAll('[data-cursor]'), function (a) {
      a.addEventListener('pointerenter', function () { c.textContent = a.getAttribute('data-cursor') + '  →'; c.classList.add('on'); });
      a.addEventListener('pointerleave', function () { c.classList.remove('on'); });
      a.addEventListener('pointermove', function (e) {
        c.style.setProperty('--x', (e.clientX + 18) + 'px');
        c.style.setProperty('--y', (e.clientY + 18) + 'px');
      });
    });
  }
})();
