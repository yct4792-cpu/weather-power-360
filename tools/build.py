#!/usr/bin/env python3
"""Copy src/ to app/, draw the icons, write the manifest and service worker, zip it."""
import hashlib, json, math, shutil, zipfile
from pathlib import Path
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parent.parent
SRC, APP = R / 'src', R / 'app'
shutil.rmtree(APP, ignore_errors=True)
shutil.copytree(SRC, APP)

def icon(size, mask=False):
    S = 1024
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, S - 1, S - 1], 0 if mask else 220, fill=(11, 119, 181, 255))
    k = .76 if mask else .96
    def p(x, y): return (512 + (x - 512) * k, 512 + (y - 512) * k)
    def circ(x, y, r, c): d.ellipse([*p(x - r, y - r), *p(x + r, y + r)], fill=c)
    circ(720, 280, 130, (255, 199, 44, 255))
    w = (255, 255, 255, 255)
    circ(360, 420, 150, w); circ(530, 350, 190, w); circ(690, 450, 140, w)
    d.rounded_rectangle([*p(210, 420), *p(830, 590)], 80 * k, fill=w)
    d.polygon([p(560, 540), p(410, 760), p(505, 760), p(440, 950), p(660, 680), p(555, 680), p(640, 540)], fill=(255, 199, 44, 255))
    for x, y in ((290, 750), (750, 750)):
        d.polygon([p(x, y - 90), p(x - 48, y + 5), p(x + 48, y + 5)], fill=(191, 232, 255, 255))
        circ(x, y + 25, 52, (191, 232, 255, 255))
    return im.resize((size, size), Image.LANCZOS)

icon(192).save(APP / 'icon-192.png')
icon(512).save(APP / 'icon-512.png')
icon(512, True).save(APP / 'icon-mask-512.png')
icon(180, True).convert('RGB').save(APP / 'apple-touch-icon.png')
(APP / 'manifest.webmanifest').write_text(json.dumps({
    "name": "风雨电 360 · Weather & Power 360", "short_name": "风雨电360", "start_url": "./", "scope": "./",
    "display": "standalone", "background_color": "#f6f9fc", "theme_color": "#0b77b5",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
              {"src": "icon-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, ensure_ascii=False))
files = sorted(str(p.relative_to(APP)) for p in APP.rglob('*') if p.is_file())
v = hashlib.sha1(b''.join((APP / f).read_bytes() for f in files)).hexdigest()[:8]
(APP / 'sw.js').write_text("""const C='wp360-%s',F=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('wp360-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
""" % (v, json.dumps(['./'] + files)))
with zipfile.ZipFile(R / 'weather-power-360-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files + ['sw.js']:
        z.write(APP / f, f)
print('built', v, len(files) + 1, 'files')
