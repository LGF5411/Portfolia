#!/usr/bin/env python3
"""Record a live page through the browser's own screencast (sharp at any device pixel ratio, real timing).

    python3 -I cast7.py URL OUT.mp4 W H DPR SECS SETTLE_MS [SCRIPT.js] [OUT_W]
"""
import sys, os, base64, tempfile, subprocess
from playwright.sync_api import sync_playwright

url, out, W, H, dpr, secs, settle = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), int(sys.argv[7])
script = open(sys.argv[8]).read() if len(sys.argv) > 8 and sys.argv[8] != '-' else ''
out_w = int(sys.argv[9]) if len(sys.argv) > 9 else int(W * dpr)

frames = []
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=dpr, reduced_motion='no-preference')
    p = ctx.new_page()
    p.goto(url, wait_until='load')
    p.wait_for_timeout(settle)
    cdp = ctx.new_cdp_session(p)
    def on_frame(e):
        frames.append((e['metadata']['timestamp'], e['data']))
        try: cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
        except Exception: pass
    cdp.on('Page.screencastFrame', on_frame)
    cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'maxWidth': int(W * dpr), 'maxHeight': int(H * dpr), 'everyNthFrame': 1})
    p.wait_for_timeout(250)
    if script: p.evaluate(script)
    p.wait_for_timeout(int(secs * 1000) + 200)
    cdp.send('Page.stopScreencast')
    ctx.close(); b.close()

d = tempfile.mkdtemp()
t0 = frames[0][0]
lst = []
for i, (ts, data) in enumerate(frames):
    f = os.path.join(d, f'{i:05d}.jpg'); open(f, 'wb').write(base64.b64decode(data))
    nxt = frames[i + 1][0] if i + 1 < len(frames) else ts + 1 / 30
    if ts - t0 > secs: break
    lst.append(f"file '{f}'\nduration {max(0.001, nxt - ts):.4f}")
lst.append(f"file '{f}'")
open(os.path.join(d, 'list.txt'), 'w').write('\n'.join(lst))
os.makedirs(os.path.dirname(out), exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', os.path.join(d, 'list.txt'),
                '-vf', f'scale={out_w}:-2:flags=lanczos,fps=30', '-t', str(secs), '-an', '-c:v', 'libx264', '-preset', 'slow',
                '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', out, '-frames:v', '1', '-q:v', '3', out[:-4] + '.jpg'], check=True)
print(out, len(frames), 'frames', os.path.getsize(out) // 1024, 'KB')
