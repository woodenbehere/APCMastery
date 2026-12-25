#!/usr/bin/env python3
"""Copies the smoke test's screenshots into the compendium as small WebP images.
   Usage:  node tools/smoke.mjs --out=/tmp/smk   then   python3 tools/compendium-shots.py /tmp/smk
   Only the iPhone-width screens (390-…) in light and dark, and the unfolded (884-light-…) ones, are kept.
   Existing captions and file links in docs/compendium/shots.json are kept; new screenshots get a caption made from
   their name, and old ones that the smoke test no longer takes are left alone.
   Close-ups: an entry in shots.json with "crop": {"from": "battle_wyrm", "box": [x, y, w, h], "zoom": 2} is cut from
   that screenshot (in the smoke test's 960 × 640 pixels) and enlarged with hard pixel edges, so a sprite or a tile can
   be seen pixel by pixel. They are made again from the new screenshots every release."""
import json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]
out = os.path.join(ROOT, 'compendium', 'img')
meta_path = os.path.join(ROOT, 'docs', 'compendium', 'shots.json')
meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
os.makedirs(out, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.png') or not (f.startswith('390-') or f.startswith('884-light-')):
        continue
    name = f[:-4].replace('+', '_')
    im = Image.open(os.path.join(src, f)).convert('RGB')
    if im.width > 960:
        im = im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name + '.webp'), 'WEBP', quality=72, method=6)
    meta.setdefault(name, {'caption': name.replace('_', ' ').replace('-', ' ').capitalize(), 'files': []})
for name, m in meta.items():
    c = m.get('crop')
    if not c:
        continue
    f = os.path.join(src, c['from'] + '.png')
    if not os.path.exists(f):
        f = os.path.join(src, c['from'].replace('_', '+') + '.png')
    if not os.path.exists(f):
        print(f'close-up {name}: no {c["from"]}.png in {src}, kept the old one')
        continue
    x, y, w, h = c['box']
    z = c.get('zoom', 2)
    im = Image.open(f).convert('RGB').crop((x, y, x + w, y + h)).resize((w * z, h * z), Image.NEAREST)
    im.save(os.path.join(out, name + '.webp'), 'WEBP', quality=90, method=6)
json.dump(dict(sorted(meta.items())), open(meta_path, 'w'), indent=1, ensure_ascii=False)
print(f'{len(meta)} screenshots in compendium/img')
