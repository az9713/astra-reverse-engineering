"""Publish the canonical project retrospective as a static, illustrated reader."""
import base64
import re
from html import escape
from pathlib import Path

from bs4 import BeautifulSoup
from markdown import markdown

REPO = "https://github.com/az9713/astra-reverse-engineering"
SITE = "https://az9713.github.io/astra-reverse-engineering/"
CHAPTERS = [
    ("brief", "The brief"), ("evidence", "Reading the video"),
    ("scanner", "The X-ray koi"), ("studies", "All 21 studies"),
    ("tools", "Tools and architecture"), ("fixes", "What went wrong"),
    ("testing", "Verification"), ("history", "Project history"),
]


def build_journey(root, catalog):
    source = Path('DEVELOPMENT-JOURNEY.md').read_text(encoding='utf8')
    article = BeautifulSoup(markdown(source, extensions=['tables', 'fenced_code']), 'html.parser')
    # The cover and resource navigation take the place of the Markdown masthead.
    date = article.p.strong.get_text()
    article.h1.decompose()
    article.p.decompose()
    toc = []
    for number, (heading, (anchor, label)) in enumerate(zip(article.find_all('h2'), CHAPTERS, strict=True), 1):
        heading['id'] = anchor
        heading.string = heading.get_text().removeprefix(f'{number}. ')
        heading['data-number'] = f'{number:02}'
        toc.append(f'<a href="#{anchor}"><span>{number:02}</span>{escape(label)}</a>')

    for link in article.select('a[href]'):
        url = link['href']
        if url.startswith(SITE):
            link['href'] = url.removeprefix(SITE) or 'index.html'
        elif not url.startswith(('https://', '#')):
            path = Path(url.partition('#')[0])
            if not path.exists():
                raise FileNotFoundError(path)
            kind = 'tree' if path.is_dir() else 'blob'
            link['href'] = f'{REPO}/{kind}/main/{url}'

    # Pair the original heading with the image on narrow screens too.
    for table in article.find_all('table'):
        if not table.img:
            continue
        pair = article.new_tag('div', attrs={'class': 'pair'})
        for caption, image in zip(table.find_all('th'), table.find_all('img'), strict=True):
            src, alt = image['src'], escape(image['alt'], quote=True)
            if src.startswith('guide-source/'):
                src = 'data:image/webp;base64,' + base64.b64encode(Path(src).read_bytes()).decode()
            else:
                src = src.removeprefix('docs/')
            pair.append(BeautifulSoup(f'<figure><button type="button" aria-label="Enlarge {alt}">'
                f'<img loading="lazy" src="{src}" alt="{alt}"></button>'
                f'<figcaption>{escape(caption.get_text())}</figcaption></figure>', 'html.parser'))
        table.replace_with(pair)

    # Keep each note in video order while linking to the permanent gallery filename.
    seen = set()
    for lead in article.select('p > strong:first-child'):
        if not re.match(r'^\d\d · ', lead.get_text()):
            continue
        index, title, times = lead.get_text().split(' · ')
        key = Path(lead.a['href']).stem
        item = catalog[key]
        assert item['props'][1] == index and key not in seen
        seen.add(key)
        page = f"Studies/{item['file']}.html"
        short = escape(title)
        note = lead.parent
        source_url = lead.a['href']
        lead.decompose()
        note.replace_with(BeautifulSoup(f"""
<section class="study" id="study-{index}">
<a href="{page}" class="preview" aria-label="Play {short}"><img loading="lazy" src="previews/{key}.jpg" alt=""></a>
<div><div class="meta">{index} / 21 &nbsp; · &nbsp; {escape(times.rstrip('.'))}</div>
<h4><a href="{page}">{short}</a></h4>{note}
<div class="links"><a href="{page}">Play study →</a>
<a href="opus-5-6-showcases.html#s{index}">Prompts</a><a href="{source_url}">Source ↗</a></div></div>
</section>""", 'html.parser'))
    assert seen == set(catalog)
    template = Path('journey.tpl').read_text(encoding='utf8')
    page = template.replace('@@DATE@@', escape(date)).replace('@@MINUTES@@', str(round(len(source.split())/220)))
    page = page.replace('@@TOC@@', '\n'.join(toc)).replace('@@ARTICLE@@', str(article))
    (root / 'DEVELOPMENT-JOURNEY.html').write_text(page, encoding='utf8')


if __name__ == '__main__':
    build_journey(Path('docs'), json.loads(Path('catalog.json').read_text(encoding='utf8')))
