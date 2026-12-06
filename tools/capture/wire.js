// Walk the live page and return its structure (boxes, media, icons, text lines) in viewport pixels.
// Used to trace the wireframe layer of the portfolio: the grey lines are the real layout of the shipped screen.
(() => {
  const W = innerWidth, H = innerHeight;
  const items = [];
  const alpha = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 0; const p = m[1].split(/[ ,\/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
  const opa = new Map();
  function effOpacity(el) {
    if (!el || el === document.documentElement) return 1;
    if (opa.has(el)) return opa.get(el);
    const cs = getComputedStyle(el);
    let o = (cs.visibility === 'hidden' || cs.display === 'none') ? 0 : parseFloat(cs.opacity) * effOpacity(el.parentElement);
    opa.set(el, o); return o;
  }
  const clipC = new Map();
  function clipOf(el) {           // the visible area left by ancestors that clip their content
    if (!el || el === document.body || el === document.documentElement) return { l: 0, t: 0, r: W, b: H };
    if (clipC.has(el)) return clipC.get(el);
    let c = clipOf(el.parentElement);
    const cs = getComputedStyle(el);
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || cs.clipPath !== 'none' || cs.contain.includes('paint')) {
      const r = el.getBoundingClientRect();
      c = { l: Math.max(c.l, r.left), t: Math.max(c.t, r.top), r: Math.min(c.r, r.right), b: Math.min(c.b, r.bottom) };
    }
    clipC.set(el, c); return c;
  }
  function cut(r, el) {
    const c = clipOf(el.parentElement || el);
    const l = Math.max(r.left, c.l, 0), t = Math.max(r.top, c.t, 0), rr = Math.min(r.right, c.r, W), b = Math.min(r.bottom, c.b, H);
    return (rr - l > 1 && b - t > 1) ? { x: l, y: t, w: rr - l, h: b - t, full: l === r.left && t === r.top && rr === r.right && b === r.bottom } : null;
  }
  function bgOf(el) {
    for (let e = el; e; e = e.parentElement) { const a = getComputedStyle(e).backgroundColor; if (alpha(a) > 0.05) return a; }
    return 'rgb(255,255,255)';
  }
  const MEDIA = new Set(['IMG', 'VIDEO', 'CANVAS', 'IFRAME', 'PICTURE']);
  const inMedia = el => { for (let e = el.parentElement; e; e = e.parentElement) { if (e.tagName === 'svg' || e.tagName === 'SVG' || MEDIA.has(e.tagName)) return true; } return false; };
  const all = document.querySelectorAll('body *');
  for (const el of all) {
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEMPLATE' || tag === 'BR') continue;
    if (el.closest('svg') && tag.toLowerCase() !== 'svg') continue;
    if (el.closest('svg') && el.parentElement && el.parentElement.closest('svg')) continue;
    if (inMedia(el) && tag.toLowerCase() !== 'svg') continue;
    const o = effOpacity(el); if (o < 0.18) continue;
    const r0 = el.getBoundingClientRect(); if (r0.width < 3 || r0.height < 3) continue;
    const r = cut(r0, el); if (!r) continue;
    const cs = getComputedStyle(el);
    const rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, Math.min(r0.width, r0.height) / 2);
    const lower = tag.toLowerCase();
    if (MEDIA.has(tag) || (lower === 'svg' && (r0.width > 44 || r0.height > 44))) {
      items.push({ t: 'm', x: r.x, y: r.y, w: r.w, h: r.h, r: rad, round: rad >= Math.min(r0.width, r0.height) / 2 - 1 });
      continue;
    }
    if (lower === 'svg') { items.push({ t: 'i', x: r.x + r.w / 2, y: r.y + r.h / 2, s: Math.max(r.w, r.h) }); continue; }
    const bg = /url\(/.test(cs.backgroundImage) && r0.width > 20 && r0.height > 20;
    if (bg) { items.push({ t: 'm', x: r.x, y: r.y, w: r.w, h: r.h, r: rad, round: rad >= Math.min(r0.width, r0.height) / 2 - 1 }); }
    if (r0.width >= W * 0.97 && r0.height >= H * 0.9) continue;      // page and section backgrounds
    const bw = ['Top', 'Right', 'Bottom', 'Left'].map(s => (parseFloat(cs['border' + s + 'Width']) || 0) * (alpha(cs['border' + s + 'Color']) > 0.12 ? 1 : 0));
    const ownBg = alpha(cs.backgroundColor) > 0.06 && cs.backgroundColor !== bgOf(el.parentElement);
    const grad = /gradient\(/.test(cs.backgroundImage);
    const shadow = cs.boxShadow && cs.boxShadow !== 'none';
    const sides = bw.filter(Boolean).length;
    if ((ownBg || grad || shadow || sides >= 3) && r0.width > 6 && r0.height > 6) {
      items.push({ t: 'b', x: r.x, y: r.y, w: r.w, h: r.h, r: rad, big: r.w * r.h > W * H * 0.25 });
    } else if (sides && sides < 3) {           // a single rule: draw it as a line
      if (bw[0]) items.push({ t: 'l', x1: r.x, y1: r.y, x2: r.x + r.w, y2: r.y });
      if (bw[2]) items.push({ t: 'l', x1: r.x, y1: r.y + r.h, x2: r.x + r.w, y2: r.y + r.h });
      if (bw[3]) items.push({ t: 'l', x1: r.x, y1: r.y, x2: r.x, y2: r.y + r.h });
      if (bw[1]) items.push({ t: 'l', x1: r.x + r.w, y1: r.y, x2: r.x + r.w, y2: r.y + r.h });
    }
  }
  // text: one bar per line fragment, at the height of the letters
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const range = document.createRange();
  const lines = [];
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const el = n.parentElement; if (!el || el.closest('svg,script,style,noscript,template')) continue;
    if (effOpacity(el) < 0.2) continue;
    const cs = getComputedStyle(el);
    if (alpha(cs.color) < 0.15 && !(cs.webkitTextFillColor && alpha(cs.webkitTextFillColor) > 0.15) && !/gradient/.test(cs.backgroundImage)) continue;
    const fs = parseFloat(cs.fontSize) || 14, fw = parseInt(cs.fontWeight) || 400;
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) {
      if (q.width < 2) continue;
      const r = cut(q, el); if (!r || r.h < 2) continue;
      lines.push({ x1: r.x, x2: r.x + r.w, y: q.top + q.height * 0.56, fs, fw, cy: q.top });
    }
  }
  lines.sort((a, b) => a.y - b.y || a.x1 - b.x1);
  const merged = [];
  for (const l of lines) {
    const p = merged[merged.length - 1];
    if (p && Math.abs(p.y - l.y) < 2 && l.x1 - p.x2 < l.fs * 0.7 && l.x1 >= p.x1 - 1 && Math.abs(p.fs - l.fs) < 1) { p.x2 = Math.max(p.x2, l.x2); continue; }
    merged.push({ ...l });
  }
  for (const l of merged) items.push({ t: 't', x1: l.x1, x2: l.x2, y: l.y, fs: l.fs, fw: l.fw });
  return { w: W, h: H, items };
})()
