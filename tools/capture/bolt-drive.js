(() => {
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  function go(y, T, done) { const y0 = scrollY, t0 = performance.now(); (function f(n) { const k = Math.min(1, Math.max(0, (n - t0) / T)); scrollTo(0, y0 + (y - y0) * ease(k)); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(performance.now()); }
  const hold = document.getElementById('holdBtn');
  hold.setPointerCapture = () => {};
  setTimeout(() => {
    const r = hold.getBoundingClientRect();
    go(scrollY + r.top - innerHeight * 0.58, 1500, () => {
      setTimeout(() => hold.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, buttons: 1 })), 250);
      setTimeout(() => { const b = document.getElementById('ciShow'); if (b) b.click(); }, 3600);
    });
  }, 900);
})()
