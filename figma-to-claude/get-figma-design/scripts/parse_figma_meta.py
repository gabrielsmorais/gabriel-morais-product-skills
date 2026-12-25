import json, re, sys

path = sys.argv[1]
max_depth = int(sys.argv[2]) if len(sys.argv) > 2 else 2

raw = open(path).read()
try:  # a saved tool result is a JSON list of text parts; some results are plain XML
    data = json.loads(raw)
    xml = "".join(item["text"] for item in data if item.get("type") == "text")
except ValueError:
    xml = raw

tag_re = re.compile(r'<(/?)([a-zA-Z-]+)((?:\s+[a-zA-Z-]+="[^"]*")*)\s*(/?)>')
attr_re = re.compile(r'([a-zA-Z-]+)="([^"]*)"')

depth = 0
lines = []
counts = {}
for m in tag_re.finditer(xml):
    closing, tag, attrs_str, selfclose = m.groups()
    if closing:
        depth -= 1
        continue
    attrs = dict(attr_re.findall(attrs_str))
    name = attrs.get("name", "")
    nid = attrs.get("id", "")
    w, h = attrs.get("width", "?"), attrs.get("height", "?")
    hidden = ' HIDDEN' if attrs.get('hidden') == 'true' else ''
    if depth <= max_depth:
        lines.append(f'{"  "*depth}[{tag}] {name} (id={nid}, {w}x{h}){hidden}')
    counts[tag] = counts.get(tag, 0) + 1
    if not selfclose:
        depth += 1

print(f"Total nodes: {sum(counts.values())}, by type: {counts}")
print(f"\n--- Hierarchy to depth {max_depth} ({len(lines)} lines) ---")
for l in lines[:200]:
    print(l)
if len(lines) > 200:
    print(f"... ({len(lines)-200} more lines)")
