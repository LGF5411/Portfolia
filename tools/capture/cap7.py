#!/usr/bin/env python3
"""Capture screens of live pages together with their traced structure (for the portfolio's wireframe layer).

    python3 -I cap7.py JOBS.json [name ...]

JOBS.json: [{"name": "lobby-call", "url": "...", "w": 1280, "h": 800, "dpr": 2, "wait": 2500,
             "js": "optional script run before the capture", "out_w": 1600, "img": "path/to/out.webp",
             "wire": "path/to/out.json", "video": {"path": "...mp4", "secs": 6, "js": "script run while recording"}}]
"""
import json, sys, os, time, subprocess, tempfile
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
WALK = open(os.path.join(HERE, 'wire.js')).read()

def shoot(pw, job):
    b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': job['w'], 'height': job['h']}, device_scale_factor=job.get('dpr', 2),
                        reduced_motion='no-preference', color_scheme=job.get('scheme', 'light'))
    p = ctx.new_page()
    p.goto(job['url'], wait_until='load')
    p.wait_for_timeout(job.get('wait', 2000))
    if job.get('js'):
        p.evaluate(job['js']); p.wait_for_timeout(job.get('wait2', 900))
    if job.get('wire'):
        data = p.evaluate(WALK)
        os.makedirs(os.path.dirname(job['wire']), exist_ok=True)
        json.dump(data, open(job['wire'], 'w'), separators=(',', ':'))
        print(job['name'], 'wire items', len(data['items']))
    if job.get('img'):
        tmp = tempfile.mktemp(suffix='.png')
        p.screenshot(path=tmp)
        im = Image.open(tmp).convert('RGB')
        ow = job.get('out_w', im.width)
        if ow != im.width:
            im = im.resize((ow, round(im.height * ow / im.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(job['img']), exist_ok=True)
        im.save(job['img'], 'WEBP', quality=job.get('q', 82), method=6)
        print(job['name'], 'img', im.size, os.path.getsize(job['img']) // 1024, 'KB')
    ctx.close(); b.close()

def record(pw, job):
    v = job['video']
    zoom = v.get('zoom', 1)
    W, H = job['w'], job['h']
    b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    d = tempfile.mkdtemp()
    ctx = b.new_context(viewport={'width': W * zoom, 'height': H * zoom}, device_scale_factor=1,
                        record_video_dir=d, record_video_size={'width': W * zoom, 'height': H * zoom},
                        reduced_motion='no-preference')
    p = ctx.new_page()
    if zoom != 1:
        p.add_init_script(f"document.addEventListener('DOMContentLoaded',()=>{{document.documentElement.style.zoom='{zoom}'}})")
    t0 = time.time()
    p.goto(job['url'], wait_until='load')
    p.wait_for_timeout(v.get('settle', 2500))
    if job.get('js'): p.evaluate(job['js']); p.wait_for_timeout(600)
    start = time.time() - t0
    if v.get('js'): p.evaluate(v['js'])
    p.wait_for_timeout(int(v['secs'] * 1000) + 300)
    ctx.close(); b.close()
    raw = [os.path.join(d, f) for f in os.listdir(d)][0]
    out = v['path']; os.makedirs(os.path.dirname(out), exist_ok=True)
    vf = f"scale={v.get('out_w', W*zoom)}:-2:flags=lanczos,fps={v.get('fps', 30)}"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{start:.2f}', '-i', raw, '-t', str(v['secs']),
                    '-vf', vf, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(v.get('crf', 26)),
                    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
    # poster = first frame, so the still and the moving picture match
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', out, '-frames:v', '1', '-q:v', '3',
                    out[:-4] + '.jpg'], check=True)
    print(job['name'], 'video', os.path.getsize(out) // 1024, 'KB')

if __name__ == '__main__':
    jobs = json.load(open(sys.argv[1]))
    only = set(sys.argv[2:])
    with sync_playwright() as pw:
        for j in jobs:
            if only and j['name'] not in only: continue
            if j.get('img') or j.get('wire'): shoot(pw, j)
            if j.get('video'): record(pw, j)
