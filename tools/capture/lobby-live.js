(() => {
  const R = window.__room; if (!R) { console.log('no room'); return; }
  const say = (i) => R.peers.forEach((p, k) => { p.speaking = (k === i); });
  const T = (ms, f) => setTimeout(f, ms);
  T(700, () => say(1));
  T(1500, () => { R.reactions = { k: { id: 'heart', at: Date.now() } }; });
  T(2300, () => say(2));
  T(3300, () => say(0));
  let rem = 15, iv = null;
  T(4100, () => { say(-1); R.clutch = { byName: 'Den', mine: false, remaining: rem };
    iv = setInterval(() => { rem -= 1; if (R.clutch) R.clutch = { byName: 'Den', mine: false, remaining: rem }; }, 1000); });
  T(7000, () => { clearInterval(iv); R.clutch = null; say(1); });
})()
