from pathlib import Path
import base64, html, json
studies={int(v['props'][1]):v['file'] for v in json.loads(Path('../catalog.json').read_text(encoding='utf8')).values()}
from timing import pairs, cuts
source='https://www.youtube.com/watch?v=9dtmORfyRyg'
def clock(n):
    return f'{int(n//60):02}:{int(n%60):02}.{int(n*100+0.5)%100:02}' if n%1*100<99.5 else clock(int(n)+1)
def stamp(frame):
    return clock(frame/24)
def embed(i,j):
    return "data:image/webp;base64,"+base64.b64encode(Path(f'frames/{i:02}{j}.webp').read_bytes()).decode()
entries=Path('entries.txt').read_text(encoding='utf8').strip().split('\n\n')
assert len(entries)==len(pairs)==21
links=[];main=[];cats=[]
for i,entry in enumerate(entries,1):
    head,desc,first,second=map(html.escape,entry.splitlines())
    title,cat,a,b=head.split('|')
    if cat not in cats: cats.append(cat)
    num=f'{i:02}'
    compare=i in [4,16,20]
    tag='<span class="compare">Opus left · Sonnet right</span>' if compare else ''
    links.append(f'<a href="#s{num}"><span>{num}</span>{title}</a>')
    study=studies.get(i)
    if study:
        tag+=f' &nbsp; <a href="Studies/{study}.html">Open Astra study ↗</a>'
    times=pairs[i-1]
    imgs='';switch=''
    for j,(t,label) in enumerate(zip(times,(a,b))):
        alt=f'{title} — {label}, {clock(t)}'
        imgs+=f'<img loading="{"eager" if i==1 else "lazy"}" width="1920" height="1080" src="{embed(i,j)}" alt="{alt}" class="shot shot{j}">'
        switch+=f'<button type="button" data-view="{j}" aria-pressed="{str(not j).lower()}">{label} <small>{clock(t)}</small></button>'
    start=cuts[i-1];end=cuts[i]
    main.append(f"""
<article id="s{num}" data-cat="{cat}" data-dual="{int(compare)}">
  <div class="line"><div class="meta"><b>{num} / 21</b> &nbsp; {cat} {tag}</div><a class="watch" href="{source}&amp;t={-(-start//24)}s" target="_blank" rel="noopener" aria-label="Watch {title} on YouTube">&#9655; {stamp(start)} – {stamp(end)} ↗</a></div>
  <h2>{title}</h2>
  <div class="pair">
    <figure>
      <div class="visual" data-show="0">{imgs}<button class="expand" aria-label="Enlarge {title}">⤢</button></div>
      <div class="switch" role="group" aria-label="Choose screenshot">{switch}</div>
      <figcaption><strong>On screen</strong> {desc}</figcaption>
    </figure>
    <div class="prompts">
      <section><div class="line"><h3>01 &nbsp; Opening prompt</h3><button class="copy">Copy</button></div><p>{first}</p></section>
      <section><div class="line"><h3>02 &nbsp; Implementation follow-up</h3><button class="copy">Copy</button></div><p>{second}</p></section>
      <button class="both">Copy both prompts</button>
    </div>
  </div>
</article>""")
filters=''.join(f'<option>{cat}</option>' for cat in sorted(cats))
page=Path('layout.tpl').read_text(encoding='utf8').replace('@@FILTERS@@',filters).replace('@@LINKS@@',''.join(links)).replace('@@MAIN@@',''.join(main))
target=Path('../docs/opus-5-6-showcases.html')
target.write_text(page,encoding='utf8')
print('Wrote',target,target.stat().st_size)

