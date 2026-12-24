from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json, subprocess, sys
from html import escape
from journey import build_journey

root = Path("docs")
catalog = json.loads(Path("catalog.json").read_text(encoding="utf8"))
cards, filters, pages = [], ["All"], {}
for i, (scene, item) in enumerate(catalog.items(), 1):
    if '--pages-only' not in sys.argv:
        subprocess.run(["node", "build.mjs", scene], check=True)
    title, index, *_, category = item["props"]
    if category not in filters:
        filters.append(category)
    page = item["file"] + ".html"
    pages[scene] = page
    thumbnail = f'previews/{scene}.jpg'
    if not (root / thumbnail).is_file():
        raise FileNotFoundError(thumbnail)
    cards.append(f'''<article data-category="{category}">
<a href="Studies/{page}"><img src="{thumbnail}" alt="" loading="lazy"><small>{i:02} / {category}</small>
<h2>{escape(title)}</h2><p>{escape(item["summary"])}</p></a>
<div><a href="Studies/{page}?compare=1" aria-label="Compare {escape(title)}">Compare ↗</a>
<a href="opus-5-6-showcases.html#s{index}" aria-label="Prompt for {escape(title)}">Prompt ↗</a></div>
</article>''')
buttons = ''.join(f'<button aria-pressed="{str(f=="All").lower()}">{f}</button>' for f in filters)
home = Path('home.tpl').read_text(encoding='utf8').replace('@@FILTERS@@', buttons).replace('@@STUDIES@@','\n'.join(cards))
(root / 'index.html').write_text(home,encoding='utf8')
# Paired browser captures from the two releases are kept intact for visual review.
changes = {
    'koi':'Look through the fin rays and follow the scanner’s reflection across the floor.',
    'venice':'Compare the façades, boat trim and reflected light in the canal as the boat clears the first gate.',
    'thread':'Look at the gaps between stitches on the purple roof, then follow the yarn as the cottage collapses.',
    'savanna':'Watch the sun’s reflection between the elephants, the flock in flight and the layers of trees behind the waterhole.',
    'portrait':'Compare the direction of the sitter’s gaze and the soft shadows beneath the stool. The two studies use different portrait models.',
    'istanbul':'Follow the bridge to the water’s edge. The new skyline places more buildings between the trees, with a headland beyond the ferries.',
    'reef':'Look for branching sea fans, five-armed sea stars and suspended particles between the shoals.',
    'rooftop':'Compare the runner’s pose, the laundry line and the street below the first landing.',
    'waltz':'Look at the ballroom’s split staircase, the dancers’ joined hands, the folds in the skirts and the light reflected in the mirrors.',
    'offsite':'Check the three team arrival indicators, then compare the route and itinerary detail. The city map and fares are illustrative.',
    'feathers':'Compare the feathered crest and eye, then the falcon’s wing profile and the vegetation along the cliffs.',
    'alpine':'Check the light across the instruments and the shadows on the peaks. The mountains are procedurally generated.',
    'glacier':'Look for the exposed fracture behind the falling slab and compare how the ice meets the water.',
    'volcano':'Follow the offshore plumes into the wind, then look beneath the helicopter for the disturbance on the water.',
    'starry':'Compare the lit village windows and the way short streaks of paint interrupt the longer ridges inside the spiral.',
    'saturn':'Look at the carrier’s hull and exhaust against the rings. The lower engine changes color after impact.',
}
reviews = {k:dict(file=catalog[k]['file'],props=catalog[k]['props'],note=v) for k,v in changes.items()}
for key in reviews:
    for moment in range(2):
        for build in ('before','after'):
            photo=root/'review'/f'{key}-{build}{moment}.jpg'
            if not photo.is_file():
                raise FileNotFoundError(photo)
(root/'revisions.html').write_text(Path('review.tpl').read_text(encoding='utf8').replace('@@SCENES@@',json.dumps(reviews)),encoding='utf8')
# The original comparison bookmarks route to the appropriate self-contained build.
compare = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Astra Studies · Compare</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{color-scheme:dark;background:#0d1011;color:white;font:18px system-ui}a{color:#a6f3dd}</style></head>
<body><p><a href="01-Koi.html?compare=1">Open comparison</a></p>
<script>const routes=@@ROUTES@@,k=location.hash.slice(1)
location.replace((Object.hasOwn(routes,k)?routes[k]:routes.koi)+'?compare=1')</script></body></html>'''
(root / 'Studies' / 'Compare.html').write_text(compare.replace('@@ROUTES@@',json.dumps(pages)),encoding='utf8')
subprocess.run([sys.executable, "build.py"], cwd="guide-source", check=True)
build_journey(root, catalog)
with ZipFile("Astra-Studies.zip", "w", ZIP_DEFLATED) as archive:
    for file in sorted(root.rglob("*")):
        if file.suffix in {".html", ".jpg"}:
            archive.write(file, file.relative_to(root))
