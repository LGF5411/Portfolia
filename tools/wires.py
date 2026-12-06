"""The wireframe layer: the structure of each shipped screen, traced from its live page (tools/wires/*.json,
captured by a browser walking the real DOM), drawn as an SVG the page can animate line by line.
Nothing here is invented: every box, line and text bar sits where the real page has one."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

def _rr(x, y, w, h, r):
    r = max(0, min(r, w / 2, h / 2))
    if r < 1:
        return f'M{x:.0f} {y:.0f}h{w:.0f}v{h:.0f}h{-w:.0f}z'
    return (f'M{x + r:.0f} {y:.0f}H{x + w - r:.0f}A{r:.0f} {r:.0f} 0 0 1 {x + w:.0f} {y + r:.0f}V{y + h - r:.0f}'
            f'A{r:.0f} {r:.0f} 0 0 1 {x + w - r:.0f} {y + h:.0f}H{x + r:.0f}A{r:.0f} {r:.0f} 0 0 1 {x:.0f} {y + h - r:.0f}'
            f'V{y + r:.0f}A{r:.0f} {r:.0f} 0 0 1 {x + r:.0f} {y:.0f}z')

def _circle(cx, cy, r):
    return f'M{cx - r:.1f} {cy:.1f}a{r:.1f} {r:.1f} 0 1 0 {2 * r:.1f} 0a{r:.1f} {r:.1f} 0 1 0 {-2 * r:.1f} 0'

def load(name):
    return json.load(open(os.path.join(HERE, 'wires', name + '.json')))

def svg(name, scale=1.0):
    """scale: how many CSS pixels one captured pixel becomes on the page (strokes stay about 1 px)."""
    d = load(name); W, H = d['w'], d['h']
    k = 1 / max(scale, 0.2)                    # stroke widths in capture pixels
    groups = {'b': [], 'm': [], 'i': [], 'l': [], 't': []}
    def o(x, y):
        return f'{min(0.99, max(0, (y / H) * 0.78 + (x / W) * 0.22)):.2f}'
    for it in d['items']:
        t = it['t']
        if t == 'b':
            w, h = it['w'], it['h']
            if w < 4 or h < 4: continue
            big = ' class="bg"' if it.get('big') else ''
            groups['b'].append((it['y'], f'<path{big} d="{_rr(it["x"], it["y"], w, h, it["r"])}" pathLength="1" style="--o:{o(it["x"], it["y"])}"/>'))
        elif t == 'm':
            x, y, w, h = it['x'], it['y'], it['w'], it['h']
            if it.get('round'):
                r = min(w, h) / 2; cx, cy = x + w / 2, y + h / 2; q = r * 0.62
                dd = _circle(cx, cy, r) + f'M{cx - q:.0f} {cy - q:.0f}L{cx + q:.0f} {cy + q:.0f}M{cx + q:.0f} {cy - q:.0f}L{cx - q:.0f} {cy + q:.0f}'
            else:
                dd = _rr(x, y, w, h, it['r']) + f'M{x:.0f} {y:.0f}L{x + w:.0f} {y + h:.0f}M{x + w:.0f} {y:.0f}L{x:.0f} {y + h:.0f}'
            big = ' class="bg"' if w * h > W * H * 0.42 else ''
            groups['m'].append((y, f'<path{big} d="{dd}" pathLength="1" style="--o:{o(x, y)}"/>'))
        elif t == 'i':
            r = max(3, it['s'] * 0.36)
            groups['i'].append((it['y'], f'<path d="{_circle(it["x"], it["y"], r)}" pathLength="1" style="--o:{o(it["x"], it["y"])}"/>'))
        elif t == 'l':
            groups['l'].append((it['y1'], f'<path d="M{it["x1"]:.0f} {it["y1"]:.0f}L{it["x2"]:.0f} {it["y2"]:.0f}" pathLength="1" style="--o:{o(it["x1"], it["y1"])}"/>'))
        elif t == 't':
            fs = it['fs']; x1, x2 = it['x1'], it['x2']
            if fs > 150: continue                  # giant decorative words behind a hero are texture, not text
            th = min(16, max(2.2 * k, fs * (0.44 if fs >= 26 else 0.36)))
            pad = th / 2
            if x2 - x1 <= th: x2 = x1 + th * 1.01
            groups['t'].append((it['y'], f'<path d="M{x1 + pad:.0f} {it["y"]:.0f}H{max(x1 + pad + 0.5, x2 - pad):.0f}" pathLength="1" '
                                         f'style="--o:{o(x1, it["y"])};stroke-width:{th:.1f}"/>'))
    out = [f'<svg class="wf" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" '
           f'style="--sw:{1.35 * k:.2f}">']
    for g in ('b', 'l', 'm', 'i', 't'):
        if groups[g]:
            out.append(f'<g class="w{g}">' + ''.join(s for _, s in sorted(groups[g], key=lambda a: a[0])) + '</g>')
    out.append('</svg>')
    return ''.join(out)

if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]:
        s = svg(n); print(n, len(s), 'bytes')
