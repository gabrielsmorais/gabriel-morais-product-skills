#!/usr/bin/env python3
"""Download one page's Figma screenshots and write its meta.json, in one step.

  python3 save.py <page dir> --page "<page name>" --file "<file name>" page=<url> [<node id>=<url> ...]

page=<url> is the whole page (page.png). <node id>=<url> is a frame (<id with : as ->.png).
Run it again with more pictures for the same page: they are merged. The URLs are short-lived, so save after every
batch of about 10. Reads <page dir>/top.json from frames.py when it is there.
Prints one line: ok <saved>/<asked> [empty], or fail <what to take again>. Needs Pillow."""
import json, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

Image.MAX_IMAGE_PIXELS = None


def read(path):
    try:
        return json.load(open(path))
    except (OSError, ValueError):
        return {}


def get(d, k, u):
    out = os.path.join(d, 'page.png' if k == 'page' else k.replace(':', '-') + '.png')
    for _ in range(5):
        try:
            data = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=90).read()
            if data:
                open(out, 'wb').write(data)
                with Image.open(out) as im:
                    return k, os.path.basename(out), im.size
        except Exception:
            pass
        time.sleep(3)
    return k, None, None


def main():
    if sys.argv[1:] in (["-h"], ["--help"]):
        print(__doc__)
        return
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    d, page, fname, pairs = sys.argv[1], '', '', []
    it = iter(sys.argv[2:])
    for a in it:
        if a == '--page': page = next(it)
        elif a == '--file': fname = next(it)
        elif '=' in a: pairs.append(a.split('=', 1))
    os.makedirs(d, exist_ok=True)
    with ThreadPoolExecutor(6) as ex:
        res = list(ex.map(lambda p: get(d, *p), pairs))
    top, old = read(os.path.join(d, 'top.json')), read(os.path.join(d, 'meta.json'))
    names = {c['id']: c['name'] for c in top.get('children', [])}
    shots = [{'nodeId': k, 'name': names.get(k, ''), 'file': f} for k, f, _ in res if k != 'page' and f]
    have = {x['nodeId'] for x in shots}
    shots = [x for x in old.get('shots', []) if x['nodeId'] not in have] + shots
    whole = [r for r in res if r[0] == 'page']
    size = whole[0][2] if whole else None
    empty = bool(size and size[0] <= 4 and size[1] <= 4) or top.get('count') == 0 or bool(not whole and old.get('empty'))
    meta = {'pageId': os.path.basename(os.path.normpath(d)).replace('-', ':', 1), 'pageName': page or old.get('pageName', ''),
            'file': fname or old.get('file', ''), 'count': top.get('count'), 'shots': shots, 'empty': empty}
    json.dump(meta, open(os.path.join(d, 'meta.json'), 'w'), ensure_ascii=False)
    failed = [k for k, f, _ in res if not f]
    if failed:
        print('fail', 'take these again with get_screenshot, then rerun save.py: ' + ', '.join(failed))
    else:
        print('ok %d/%d%s' % (len(res), len(pairs), ' empty' if empty else ''))


if __name__ == '__main__':
    main()
