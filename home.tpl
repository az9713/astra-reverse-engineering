<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Astra Studies · 21 interactive experiments</title>
<meta name="description" content="Scan a koi, race in Venice, unravel a village, visit a waterhole and direct a portrait. Explore 21 interactive studies inspired by Arena’s Claude Opus 5.6 film.">
<meta name="theme-color" content="#0d1011">
<style>
:root{color-scheme:dark;--ice:#a6f3dd;--muted:#b7c0c0;--line:#333a3c}
*{box-sizing:border-box}
body{background:#0d1011;color:#f5f5f0;margin:0 auto;width:min(92%,1390px);font:16px/1.5 "Segoe UI",system-ui,sans-serif}
a{color:inherit;text-decoration:none}a:hover,a:focus-visible{color:var(--ice)}a:focus-visible{outline:2px solid var(--ice);outline-offset:5px}
header,nav,footer,.actions,.byline{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px}
header{padding:21px 0;border-bottom:1px solid var(--line)}nav{font-size:14px;gap:26px}.byline,small,footer{font:13px/1.5 Consolas,monospace;color:var(--muted)}
.byline{color:var(--ice);letter-spacing:.08em;font-weight:600}.byline:before{content:"";width:22px;height:22px;border-radius:50%;background:repeating-linear-gradient(110deg,var(--ice) 0 2px,transparent 2px 4px)}
.hero{display:grid;grid-template-columns: .88fr 1.12fr;align-items:center;gap:4.5%;padding:4% 0}
h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.02;margin:0;letter-spacing:-.045em}h1{font-size:clamp(46px,6.1vw,102px)}i{color:var(--ice)}
p{margin:20px 0;color:var(--muted);max-width:45ch}p a,footer a{text-decoration:underline;text-underline-offset:4px}
.actions{justify-content:flex-start;gap:12px 22px;margin-top:28px;font-size:15px}.actions a:first-child{border-radius:6px;padding:12px 18px;background:var(--ice);color:#102420;font-weight:600}.actions a:first-child:hover{background:white}
img{width:100%;display:block;aspect-ratio:16/9;object-fit:cover;border-radius:7px;transition:filter .25s}
a:hover img{filter:brightness(1.12)}.feature{position:relative;display:block}.feature span{position:absolute;bottom:5%;left:4%;font:14px Consolas,monospace;color:white;text-shadow:1px 1px 4px black}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px;border-top:1px solid var(--line);padding:26px 0 36px}
.grid small{display:block;color:var(--ice);margin:14px 0 6px;letter-spacing:.07em;font-size:11px;text-transform:uppercase}
h2{font-size:clamp(23px,2vw,33px);letter-spacing:-.03em}.grid p{font-size:14px;margin:10px 0 0}
footer{border-top:1px solid var(--line);padding:18px 0 32px}
@media(max-width:950px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.actions{margin:16px 0}.hero{grid-template-columns:1fr 1fr;gap:22px}.hero p{font-size:15px}}
@media(max-width:720px){header{gap:12px;padding:15px 0}nav{gap:15px;font-size:13px}.hero{grid-template-columns:1fr;padding:30px 0 22px;gap:8px}.hero h1{font-size:clamp(48px,13vw,72px)}.grid{gap:26px 14px;padding-top:20px}.grid p{font-size:13px}.grid small{font-size:10px;letter-spacing:0}.feature span{font-size:12px}footer{font-size:12px}}
@media(max-width:400px){.grid{grid-template-columns:1fr}}

.filters{display:flex;align-items:center;flex-wrap:wrap;gap:6px 16px;padding:14px 0;border-top:1px solid var(--line);font-size:14px}.filters button{appearance:none;font:inherit;color:var(--muted);border:0;background:none;cursor:pointer;padding:6px 0}.filters button[aria-pressed="true"]{color:var(--ice);box-shadow:inset 0 -1px var(--ice)}.filters output{margin-left:auto;color:var(--muted);font:13px Consolas,monospace}
.grid{row-gap:38px}.grid article{display:flex;flex-direction:column;align-items:flex-start;min-width:0}.grid article>a{width:100%}.grid article p{margin-bottom:14px}.grid article div{margin-top:auto;display:flex;gap:18px;align-items:center;font:13px Consolas,monospace;color:var(--ice)}article[hidden]{display:none}.grid img{background:#182123}h1{white-space:nowrap}.feature span{background:#061213c9;padding:6px 11px;border-radius:5px}.actions{margin-top:18px}
@media(max-width:720px){.hero h1{font-size:clamp(38px,11vw,72px)}.filters{gap:5px 13px}.grid article div{gap:10px;font-size:12px}}
</style>
</head>
<body>
<header><span class="byline">GPT-6.3 ASTRA</span><nav aria-label="Resources"><a href="Studies/Compare.html">Compare</a><a href="revisions.html">Before &amp; after</a><a href="opus-5-6-showcases.html">Prompt guide</a><a href="DEVELOPMENT-JOURNEY.html">Development journey</a><a href="https://github.com/az9713/astra-reverse-engineering">GitHub ↗</a></nav></header>
<main>
<section class="hero">
<div><h1>Astra <i>Studies</i></h1>
<p>What can you reconstruct from a few seconds of film? Explore all 21 scenes inspired by <a href="https://www.youtube.com/watch?v=9dtmORfyRyg">Arena’s Claude Opus 5.6 showcase</a>. Play each study or compare it with two moments from the original.</p>
<div class="actions"><a href="Studies/01-Koi.html">Scan the koi →</a><a href="Studies/Compare.html">Compare side by side ↗</a></div></div>
<a class="feature" href="Studies/01-Koi.html"><img src="previews/koi.jpg" alt="A moving scanner reveals the ribs of an orange and white koi"><span>01 &nbsp; X-ray koi ↗</span></a>
</section>
<section aria-label="Interactive gallery">
<div class="filters" aria-label="Filter by category">@@FILTERS@@<output aria-live="polite">21 studies</output></div>
<div class="grid">@@STUDIES@@</div></section>
</main>
<footer><span>WebGL 2 · Turn on sound in each study</span><a href="opus-5-6-showcases.html">Browse the 21 prompt reconstructions →</a></footer>
<script>
const buttons=document.querySelectorAll('.filters button'),studies=document.querySelectorAll('article')
function show(filter){
 let total=0
 for(let item of studies){item.hidden=filter!=='All'&&item.dataset.category!==filter;if(!item.hidden)total++}
 for(let btn of buttons)btn.setAttribute('aria-pressed',btn.textContent===filter)
 document.querySelector('output').value=total+' studies'
}
for(let btn of buttons)btn.onclick=()=>show(btn.textContent)
</script>
</body></html>
