#!/usr/bin/env python3
"""List what to screenshot on one Figma page, from a saved get_metadata result. Writes <out>/top.json.

  python3 frames.py <metadata file> <out dir>                  the biggest top-level frames (default 4)
  python3 frames.py <metadata file> <out dir> --pick 10        more of them
  python3 frames.py <metadata file> <out dir> --screens        every app screen nested in wide boards
        [--skip "tablet|^draft"]                               leave out boards or frames by name
  python3 frames.py --ids <out dir> <id> <id> ...              ids read by eye from inline metadata

The metadata file may be the saved tool result (a JSON list of text parts) or raw XML.
Prints one line of JSON: count = children on the page, pick = ids to screenshot.
A screen = the outermost frame 300 to 2000 wide and at least 400 high, on the page or on a board wider than 2000."""
import argparse, json, os, re, sys
import xml.etree.ElementTree as ET

BOX = ('frame', 'section', 'group', 'component', 'symbol', 'instance')


def load(path):
    raw = open(path, encoding='utf-8', errors='ignore').read()
    try:
        j = json.loads(raw)
        raw = '\n'.join(x.get('text', '') for x in j if isinstance(x, dict)) if isinstance(j, list) else j.get('text', raw)
    except (ValueError, AttributeError):
        pass
    raw = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', raw)
    m = re.search(r'<([\w-]+)\s[^>]*?\bid="[^"]*"[^>]*?(/?)>', raw)
    if not m:
        sys.exit('fail: no Figma XML in ' + path)
    if m.group(2):
        return ET.fromstring(m.group(0))
    end = '</%s>' % m.group(1)
    return ET.fromstring(raw[m.start():raw.rindex(end) + len(end)])


def row(e, board=''):
    n = e.get('name', '')
    return {'id': e.get('id'), 'name': (board + ' / ' if board else '') + n, 'type': e.tag,
            'w': round(float(e.get('width', 0) or 0)), 'h': round(float(e.get('height', 0) or 0))}


def screens(root, skip):
    out, left_out = [], 0

    def walk(e, depth, board):
        nonlocal left_out
        for c in e:
            r = row(c, board)
            if c.tag not in BOX:
                continue
            if skip and (skip.search(c.get('name', '')) or skip.search(board)):
                left_out += 1
            elif 300 <= r['w'] <= 2000 and r['h'] >= 400:
                out.append(r)
            elif r['w'] > 2000 and depth < 4:
                walk(c, depth + 1, c.get('name', ''))
    walk(root, 0, '')
    return out, left_out


def main():
    if sys.argv[1:2] == ['--ids']:
        out, ids = sys.argv[2], sys.argv[3:]
        os.makedirs(out, exist_ok=True)
        json.dump({'count': len(ids) or 1, 'children': [{'id': i, 'name': ''} for i in ids], 'pick': ids},
                  open(os.path.join(out, 'top.json'), 'w'))
        return print('wrote %d ids' % len(ids))
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('metadata'); a.add_argument('out')
    a.add_argument('--pick', type=int, default=4)
    a.add_argument('--screens', action='store_true')
    a.add_argument('--skip')
    a = a.parse_args()
    root = load(a.metadata)
    left_out = 0
    if a.screens:
        kids, left_out = screens(root, re.compile(a.skip, re.I) if a.skip else None)
        pick = [k['id'] for k in kids]
    else:
        kids = [row(c) for c in root]
        big = sorted((k for k in kids if k['w'] >= 300 and k['h'] >= 300), key=lambda k: -k['w'] * k['h'])
        pick = [k['id'] for k in big[:a.pick]]
    os.makedirs(a.out, exist_ok=True)
    json.dump({'count': len(root), 'children': kids[:400], 'pick': pick},
              open(os.path.join(a.out, 'top.json'), 'w'), ensure_ascii=False)
    print(json.dumps({'count': len(root), 'left_out': left_out, 'pick': pick}))


if __name__ == '__main__':
    main()
