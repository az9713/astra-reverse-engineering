<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Development Journey · Astra Studies</title>
<meta name="description" content="How GPT 6.3 Astra used a single YouTube link to reconstruct 21 interactive studies. Explore the evidence, prompts, source code and tests.">
<meta name="theme-color" content="#0d1011">
<style>
:root{color-scheme:dark;--bg:#0d1011;--paper:#f4f4ee;--ink:#ced5d5;--dim:#a1b0b1;--line:#313b3c;--mint:#a6f3dd;--mono:Consolas,"Courier New",monospace}
*{box-sizing:border-box}html{scroll-padding-top:2rem}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.74 "Segoe UI",system-ui,sans-serif}
.wrap{width:min(91%,1300px);margin:auto}a{color:var(--mint);text-underline-offset:.19em;text-decoration-color:#51796e}
a:hover{color:white;text-decoration:underline}button,summary{cursor:pointer}button{color:inherit;font:inherit}
:focus-visible{outline:2px solid var(--mint);outline-offset:4px}
header,header nav,.bottom,.links,.bar{display:flex;flex-wrap:wrap;align-items:center;gap:1.4rem}header,.bottom,.bar{justify-content:space-between}
header{padding:22px 0;border-bottom:1px solid var(--line);font-size:14px}header a,.toc a,.bottom a,h4 a,.feature{text-decoration:none}
header a{color:var(--paper)}.brand{font:30px/1 Georgia,serif;letter-spacing:-.05em}i{color:var(--mint)}
.hero{display:grid;grid-template-columns:1fr 1.08fr;align-items:center;gap:4%;padding:clamp(36px,5vw,74px) 0;border-bottom:1px solid var(--line)}
.meta,.toc span,figcaption,.tag,.time,.bottom,h2:before{font:13px/1.6 var(--mono);color:var(--dim)}
.tag,h2:before{color:var(--mint);text-transform:uppercase;letter-spacing:.12em}
h1,h2,h3,h4{font-family:Georgia,"Times New Roman",serif;color:var(--paper);font-weight:400;text-wrap:balance}
h1{text-wrap:wrap;font-size:clamp(43px,4.85vw,70px);line-height:1.03;letter-spacing:-.052em;margin:18px 0 24px}
h1 i{display:block}
.feature{display:block;position:relative;overflow:hidden;border-radius:9px}
.feature span{position:absolute;left:14px;bottom:14px;font:13px var(--mono);color:white;background:#0d1011d9;padding:8px 11px;border-radius:4px}
img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#182123;border-radius:6px}
.layout{display:grid;grid-template-columns:234px minmax(0,785px);gap:clamp(36px,6vw,95px);justify-content:center;align-items:start;padding:50px 0 80px}
aside{position:sticky;top:26px;max-height:calc(100vh - 46px);overflow:auto}
.toc{display:grid;gap:1px;margin:15px 0;font-size:14px}
.toc a{display:flex;gap:14px;padding:8px 12px;border-left:2px solid var(--line);color:var(--dim)}
.toc a[aria-current],.toc a:hover{color:var(--paper);border-color:var(--mint);background:#172422}
.toc a[aria-current] span{color:var(--mint)}
details{display:none}article{min-width:0;overflow-wrap:anywhere}
p{margin:0 0 1.2em}strong{color:var(--paper);font-weight:600}
blockquote{margin:1.6em 0;padding:.25em 0 .25em 1.4em;border-left:2px solid var(--mint);color:#dfece9;font:clamp(19px,1.75vw,23px)/1.52 Georgia,serif}
blockquote p:last-child{margin:0}code{font: .9em var(--mono);background:#1c2728;padding:.1em .26em;border-radius:4px;color:#c4efe4}
pre{padding:20px;border:1px solid var(--line);background:#151b1c;overflow:auto;border-radius:6px}pre code{background:none;padding:0;line-height:1.6}
h2{margin:1.5em 0 .6em;padding-top:.85em;border-top:1px solid var(--line);font-size:clamp(33px,3.4vw,48px);letter-spacing:-.036em;line-height:1.13}
h2:before{display:block;content:'Chapter ' attr(data-number);margin-bottom:10px}
h3{font-size:clamp(24px,2.25vw,32px);letter-spacing:-.02em;line-height:1.25;margin:1.65em 0 .67em}
.study{display:grid;grid-template-columns:29% 1fr;gap:4%;margin:0;padding:1.6em 0;border-top:1px solid var(--line);font-size:16px;line-height:1.6}
.preview{align-self:start}.preview:hover img,.feature:hover img{filter:brightness(1.12)}
h4{font-size:29px;line-height:1.1;letter-spacing:-.025em;margin:.22em 0 .4em}h4 a{color:inherit}
.study p{margin-bottom:.7em}.links{font-size:14px;gap:1.15em}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:22px 0}
figure{margin:0}figure button{display:block;width:100%;padding:0;border:none;background:none;cursor:zoom-in}
figcaption{padding-top:.5em}table{width:100%;font-size:15px;line-height:1.6;border-collapse:collapse;margin:25px 0}
th,td{padding:13px 12px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}
th{color:var(--paper);background:#192021}th:first-child{width:27%}
.bottom{border-top:1px solid var(--line);padding:25px 0 40px}
dialog{width:min(95vw,1660px);padding:12px;background:#101617;border:1px solid #455454;border-radius:9px}
dialog::backdrop{background:#020505ee}.pair button,.enlarged{aspect-ratio:16/9;position:relative;overflow:hidden;border-radius:6px}
.pair img[src^="review/"],.enlarged img[src^="review/"]{position:absolute;bottom:0;right:0;width:202.15%;height:auto;aspect-ratio:auto}
.enlarged{max-width:130vh;margin:auto}dialog{max-width:min(95vw,135vh)}
.bar{gap:10px;font-size:14px;padding:10px 3px 0}.bar button{background:none;border:1px solid #49665f;padding:5px 14px;border-radius:4px}
@media(max-width:940px){
.layout{display:block;max-width:760px;margin:auto;padding:26px 0 45px}
aside{display:none}details{display:block;margin-bottom:32px;border-bottom:1px solid var(--line);padding-bottom:18px}
summary{color:var(--mint);font-size:15px}.hero{grid-template-columns:1fr 1fr}h1{font-size:4.8vw}
}
@media(max-width:720px){
body{font-size:16px;line-height:1.65}.wrap{width:90%}header,header nav{gap:14px;font-size:13px}header{padding:16px 0}
.brand{width:100%}.hero{grid-template-columns:1fr;gap:22px;padding:26px 0}h1{font-size:clamp(40px,9vw,58px);margin:10px 0 14px}
.study,.pair{grid-template-columns:1fr;gap:16px}.study{padding:24px 0}
.meta,.time,.tag{font-size:12px}.feature span{font-size:12px;bottom:8px;left:8px}
td,th{padding:9px 6px;font-size:14px}th:first-child{width:30%}blockquote{padding-left:16px}
.bar span{max-width:70%}}
@media print{header,aside,details,.bottom,.links,.feature span{display:none}.layout{display:block}body{color:black;background:white;font-size:11pt}h1,h2,h3,h4,th,strong,i,a,blockquote,code{color:black}.study,figure,tr{break-inside:avoid}}
</style>
</head>
<body id="top">
<div class="wrap">
<header><a class="brand" href="index.html">Astra <i>Studies</i></a>
<nav aria-label="Resources"><a href="index.html">Gallery</a><a href="opus-5-6-showcases.html">Prompt guide</a><a href="revisions.html">Before &amp; after</a><a href="https://github.com/az9713/astra-reverse-engineering/blob/main/DEVELOPMENT-JOURNEY.md">GitHub ↗</a></nav></header>
<main>
<section class="hero">
<div><div class="tag">Development journey</div>
<h1>From one video link <i>to 21 interactive studies</i></h1>
<div class="time">@@DATE@@ &nbsp; · &nbsp; @@MINUTES@@ min read</div></div>
<a class="feature" href="Studies/01-Koi.html"><img src="previews/koi.jpg" alt="A circular scanner reveals the bones of a koi"><span>Try the X-ray koi ↗</span></a>
</section>
<div class="layout">
<aside><div class="tag">Contents</div><nav class="toc" aria-label="Chapters"><a href="#top"><span>00</span>Starting point</a>@@TOC@@</nav></aside>
<details><summary>Contents · 8 chapters</summary><nav class="toc" aria-label="Chapters">@@TOC@@</nav></details>
<article>@@ARTICLE@@</article>
</div>
</main>
<footer class="bottom"><a href="index.html">← Explore all 21 studies</a><a href="#top">Back to top ↑</a></footer>
</div>
<dialog aria-label="Enlarged illustration"><div class="enlarged"><img alt=""></div><div class="bar"><span></span><button type="button">Close</button></div></dialog>
<script>
const viewer=document.querySelector('dialog')
for(const b of document.querySelectorAll('figure button'))b.onclick=()=>{
 const img=b.querySelector('img'),large=viewer.querySelector('img')
 large.src=img.getAttribute('src')
 large.alt=img.alt
 viewer.querySelector('span').textContent=b.nextElementSibling.textContent
 viewer.showModal()
}
viewer.onclick=e=>{if(e.target===viewer||e.target.matches('button,img'))viewer.close()}
const links=[...document.querySelectorAll('aside .toc a')]
const chapters=links.map(a=>document.querySelector(a.hash))
function markChapter(){
 let i=0
 chapters.forEach((h,n)=>{if(h.getBoundingClientRect().top<=innerHeight*.25)i=n})
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)i=links.length-1
 links.forEach((a,n)=>{if(n===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',markChapter,{passive:true})
addEventListener('resize',markChapter)
markChapter()
</script>
</body>
</html>
