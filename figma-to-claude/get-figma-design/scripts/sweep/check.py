#!/usr/bin/env python3
"""Prove a Figma sweep is complete, and build the contact sheets the reader looks at.

  python3 check.py <sweep dir> <selected.json>

selected.json   [{"key": fileKey, "file": name, "id": page id, "name": page name, "mode": "full" | "screens" | "overview"}]
Reads           <sweep dir>/files/<key>/<page id with : as ->/{top.json, meta.json, *.png}
Writes          sheet.jpg (whole page, plus frames when there are 4 or fewer), sheet-01.jpg ... (6 frames each)
Prints          {selected, ok, empty, missing: [{..., why}]}. The sweep is done when missing is empty.
mode full and screens: every id that frames.py picked must be on disk. overview: page.png is enough. Needs Pillow."""
import json, os, sys
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
W = 2400


def good(p):
    try:
        with Image.open(p) as im:
            return im.size[0] > 4 and im.size[1] > 4
    except Exception:
        return False


def tiles(paths, cols, h):
    ims = []
    for p in paths:
        with Image.open(p) as im:
            im = im.convert('RGB')
        im.thumbnail((W // cols - 12, h))
        ims.append(im)
    return [ims[i:i + cols] for i in range(0, len(ims), cols)]


def paste(rows, out):
    c = Image.new('RGB', (W, sum(max(i.size[1] for i in r) + 20 for r in rows)), (230, 230, 230))
    y = 0
    for r in rows:
        x = 0
        for i in r:
            c.paste(i, (x, y)); x += i.size[0] + 12
        y += max(i.size[1] for i in r) + 20
    c.save(out, quality=82)


def sheets(d, meta):
    shots = [os.path.join(d, s['file']) for s in meta.get('shots', [])]
    first = tiles([os.path.join(d, 'page.png')], 1, 1500)
    if len(shots) <= 4:
        return paste(first + tiles(shots, 2, 1200), os.path.join(d, 'sheet.jpg'))
    paste(first, os.path.join(d, 'sheet.jpg'))
    for i in range(0, len(shots), 6):
        paste(tiles(shots[i:i + 6], 3, 1150), os.path.join(d, 'sheet-%02d.jpg' % (i // 6 + 1)))


def problem(d, mode):
    """-> (why it is not done or None, meta)"""
    try:
        meta = json.load(open(os.path.join(d, 'meta.json')))
    except (OSError, ValueError):
        return 'no readable meta.json', None
    if meta.get('empty'):
        return None, meta
    if not good(os.path.join(d, 'page.png')):
        return 'page.png missing or blank', meta
    bad = [s['nodeId'] for s in meta.get('shots', []) if not good(os.path.join(d, s['file']))]
    if mode != 'overview':
        try:
            want = json.load(open(os.path.join(d, 'top.json'))).get('pick', [])
        except (OSError, ValueError):
            return 'no top.json, so nothing says which frames were wanted', meta
        got = {s['nodeId'] for s in meta.get('shots', [])}
        bad += [i for i in want if i not in got]
    return ('blank or missing: ' + ', '.join(bad)) if bad else None, meta


def main():
    if sys.argv[1:] in (["-h"], ["--help"]):
        print(__doc__)
        return
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    out, sel = sys.argv[1], json.load(open(sys.argv[2]))
    ok = empty = 0
    missing = []
    for p in sel:
        d = os.path.join(out, 'files', p['key'], p['id'].replace(':', '-'))
        why, meta = problem(d, p.get('mode', 'full'))
        if not why and meta.get('empty'):
            empty += 1
            continue
        if not why:
            try:
                sheets(d, meta)
            except Exception as e:
                why = 'sheet failed: %s' % e
        if why:
            missing.append({**p, 'why': why})
        else:
            ok += 1
    print(json.dumps({'selected': len(sel), 'ok': ok, 'empty': empty, 'missing': missing}, ensure_ascii=False))


if __name__ == '__main__':
    main()
