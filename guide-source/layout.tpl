<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Claude Opus 5.6 · 21 Arena showcases and reconstructed prompts</title>
<style>
:root{color-scheme:dark;--bg:#101111;--paper:#f4f0e9;--ink:#d0cfca;--faint:#acaea9;--accent:#ffa680;--rule:#343635;--surface:#1b1d1d;--mono:Consolas,"Courier New",monospace;--serif:Georgia,serif}
*{box-sizing:border-box}html{scroll-padding-top:78px}body{margin:0;background:var(--bg);color:var(--paper);font:16px/1.55 "Segoe UI",system-ui,sans-serif}
a{color:inherit;text-decoration:none}a:hover{color:var(--accent)}button,select,input{font:inherit;color:inherit;border:1px solid #414340;border-radius:6px;background:#202221;padding:7px 11px;min-width:0}
button,select,summary{cursor:pointer}button:hover,button[aria-pressed=true]{color:var(--accent);background:#302522;border-color:#85503c}button:focus-visible,a:focus-visible,summary:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
button{font-size:13px;font-weight:500}button:disabled{opacity:.5}h1,h2,h3,p,figure{margin:0}b,strong{font-weight:600}
[hidden]{display:none!important}.page{max-width:1680px;margin:auto;padding:0 clamp(18px,3.7vw,72px)}
header{padding:34px 0 26px}.line,.bar,.mast,.tools,.intro{display:flex;align-items:center;justify-content:space-between;gap:14px}
.mast,.meta,h3,.watch,summary,.sidehead{font:600 12px/1.4 var(--mono);letter-spacing:.075em;text-transform:uppercase}
.mast,.meta b,.watch,summary,h3{color:var(--accent)}.mast a{color:var(--paper);letter-spacing:0;text-transform:none;font-size:14px}
.word{display:flex;align-items:center;gap:12px}.word:before{content:"";display:block;width:33px;height:15px;background:repeating-linear-gradient(105deg,var(--accent) 0 3px,transparent 3px 6px)}
h1,h2{font-family:var(--serif);font-weight:400;letter-spacing:-.04em;line-height:1.05}h1{font-size:clamp(44px,5vw,82px);margin:25px 0 16px}h1 em{color:var(--accent);font-weight:400}header p{font-size:16px;color:var(--ink);max-width:830px}
details{font-size:14px;color:var(--ink);margin-top:14px}details p{margin-top:12px;font-size:14px}details a,footer a{text-decoration:underline}
.bar{position:sticky;top:0;background:#101111fa;z-index:5;border-block:1px solid var(--rule);padding:12px 0}.tools{gap:9px;font-size:14px}.bar input{width:clamp(210px,24vw,410px)}input::placeholder{color:#b8b9b5}
#count,small,.sidehead{color:var(--faint);font:13px var(--mono)}.shell{display:grid;grid-template-columns:clamp(215px,17vw,280px) minmax(0,1fr);gap:clamp(26px,3vw,62px)}
aside{position:sticky;top:82px;align-self:start;max-height:calc(100vh - 96px);overflow:auto;scrollbar-width:thin;scrollbar-color:#4a4c47 transparent;padding-right:8px}
.sidehead{padding:14px 9px}.index a{display:flex;gap:10px;color:#c4c5c0;padding:7px 9px;margin:1px 0;line-height:1.34;font-size:14px;border-radius:5px}
.index a span{font:12px/1.6 var(--mono);color:#969891}.index a:hover,.index a[aria-current=true]{background:#302420;color:var(--paper)}.index a[aria-current=true] span{color:var(--accent)}
main{min-width:0}article{padding:34px 0 48px;border-bottom:1px solid var(--rule)}article:last-child{border:0}.meta{color:var(--faint)}.compare{margin-left:12px;color:#97d9cf}.watch{letter-spacing:0;text-transform:none;color:#efc4af;white-space:nowrap;font-size:13px}
h2{font-size:clamp(34px,3.1vw,55px);margin:11px 0 22px}
.pair{display:grid;grid-template-columns:minmax(0,1.37fr) minmax(335px,1fr);gap:clamp(20px,2vw,42px);align-items:start}
.visual{position:relative;overflow:hidden;border-radius:9px;background:#202020}.shot{display:block;height:auto;width:100%}.js .shot{cursor:zoom-in}.js [data-show="0"] .shot1,.js [data-show="1"] .shot0{display:none}
.expand{position:absolute;right:11px;top:11px;background:#101111cf;color:white;font:22px/1 "Segoe UI Symbol",sans-serif;border-color:#ffffff50;padding:5px 8px}
.switch{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 17px}.switch button{font-size:13px;padding:7px 9px}.switch small{font-size:11px;margin-left:4px;color:inherit;opacity:.9}
figcaption{color:#c5c6c2;font-size:15px;line-height:1.55}figcaption strong{color:var(--paper);margin-right:6px}
.prompts{border:1px solid var(--rule);border-radius:10px;padding:14px clamp(16px,1.45vw,24px) 18px;background:var(--surface)}
h3{font-size:12px;letter-spacing:.04em}.prompts p{margin:10px 0 16px;color:var(--ink);font-size:15px;line-height:1.52}.prompts section:first-child p{font-size:17px;color:var(--paper)}
section+section{border-top:1px solid #383a39;padding-top:14px}.copy{background:transparent;padding:4px 9px}.both{width:100%;color:#ffc2a8;border-color:#704d3e;background:#2b221f}
footer{padding:25px 0 40px;color:var(--faint);font-size:14px;border-top:1px solid var(--rule)}dialog{padding:0;border:1px solid #444;background:#151616;border-radius:10px;max-width:98vw;max-height:98vh;width:fit-content}
dialog::backdrop{background:#000e}dialog .line{padding:10px 16px}#canvas{overflow:auto;max-height:82vh;max-width:96vw}#big{width:auto;max-width:96vw;max-height:81vh;display:block;cursor:zoom-in}#big.full{max-width:none;max-height:none;width:max(1920px,150vw);cursor:zoom-out}#empty{margin:40px 0}
#jump{display:none}#status{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);padding:9px 20px;background:#f5e8df;color:#151515;border-radius:6px;z-index:10}#status:empty{display:none}
@media(max-width:1180px){.shell{display:block}aside{display:none}#jump{display:block;max-width:210px}.bar input{width:23vw}}
@media(max-width:890px){.pair{grid-template-columns:1fr}.bar{flex-wrap:wrap}.bar .tools{flex:1}.bar input{width:100%}.bar #count{display:none}#jump{max-width:160px}header{padding-top:22px}.meta{line-height:1.65}.compare{display:block;margin:0}}
@media(max-width:680px){.bar{display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:9px 0}.bar .tools{display:contents}.bar input,#jump,.bar select{width:100%;max-width:none;font-size:14px;padding:7px}.bar input{grid-column:span 2}#reset{display:none}html{scroll-padding-top:110px}.mast,.watch,.meta{font-size:11px}.mast{align-items:start}.mast a{font-size:12px;text-align:right}.word:before{display:none}.intro{align-items:start;flex-direction:column}h1 em{display:block}header p{font-size:15px}.line{gap:7px}article{padding:24px 0 36px}.switch button{font-size:12px;flex:auto;padding:7px 4px}.switch small{display:block;margin:3px 0 0}.prompts{padding:13px 15px}h3{font-size:11px}#big{max-height:72vh}dialog .line{font-size:13px;flex-wrap:wrap}}
@media print{.bar,aside,button,.switch,dialog,footer{display:none!important}.shell,.pair{display:block}article{break-before:page;padding:0}figure{width:77%}body,.prompts{background:white!important;color:black!important}body *{color:black!important}.shot1{display:none!important}.prompts{margin-top:14px}.prompts p,.prompts section:first-child p,figcaption{font-size:12px}}
</style>
<noscript><style>button,.bar{display:none}.shot{margin-bottom:10px}</style></noscript>
</head>
<body id="top"><div class="page">
<header>
<div class="mast"><a class="word" href="index.html">← Astra Studies</a><span>Video field guide</span><a href="https://www.youtube.com/watch?v=9dtmORfyRyg" target="_blank" rel="noopener">Watch the original · 02:02 ↗</a></div>
<h1>Claude Opus 5.6 <em>in the Arena</em></h1>
<div class="intro"><p>21 showcases, each with two video frames and two reconstructed prompts. Start with the opening prompt, then use the follow-up to refine the result.</p><button id="export">Save all prompts (.txt)</button></div>
<details><summary>How the prompts were inferred</summary>
<p>Arena’s <a href="https://www.youtube.com/watch?v=9dtmORfyRyg">Claude Opus 5.6 is in the Arena</a> shows outputs without publishing the original prompts in the footage or description. Each “On screen” note describes what is visible. Both prompts are my reconstructions. They include suggested mechanics, tests and controls that may go beyond the clip. The footage cannot establish the underlying code, number of attempts or reproducibility.</p>
<p>I counted continuous projects once, including changes of view. The opening collage and closing logo are excluded. The reef, cockpit and asteroid comparisons show Opus on the left and Sonnet on the right. The prompts target the Opus side. A split screen alone cannot establish whether the models received identical instructions.</p>
<p>Frame times use the 24 fps video, rounded to hundredths of a second. Each time range links to a whole second inside the segment. Select a frame label to switch views and click the image to enlarge it. Displayed data, costs and scientific illustrations are evidence of the interface only. Verify the underlying sources before relying on them.</p></details>
</header>
<div class="bar"><div class="tools"><input id="q" type="search" aria-label="Search showcases and prompts" placeholder="Search titles, scenes and prompts"><select id="cat" aria-label="Filter by category"><option value="">All categories</option>@@FILTERS@@<option value="dual">Model comparisons</option></select><button id="reset">Clear</button></div><span id="count" aria-live="polite">21 of 21</span><select id="jump" aria-label="Jump to showcase"><option value="">Jump to…</option></select></div>
<div class="shell"><aside><div class="sidehead">Showcase index</div><nav class="index" aria-label="Showcase index">@@LINKS@@</nav></aside>
<main><p hidden id="empty">No matching showcase. <button id="clear">Clear filters</button></p>@@MAIN@@</main></div>
<footer class="line"><span>Frames from <a href="https://www.youtube.com/watch?v=9dtmORfyRyg">Arena’s video</a> · Independent prompt reconstructions</span><a href="#top">Back to top ↑</a></footer></div>
<dialog id="viewer" aria-label="Frame viewer"><div class="line"><span id="caption"></span><div class="tools"><button id="other">Other frame</button><button id="zoom">Zoom in</button><button id="close">Close</button></div></div><div id="canvas"><img id="big" alt=""></div></dialog><div id="status" role="status"></div>
<script>
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),cards=all('article'),nav=all('nav a'),query=$('#q'),cat=$('#cat'),jump=$('#jump'),viewer=$('#viewer'),big=$('#big');
const words=cards.map(a=>(a.textContent+' '+(a.dataset.dual==='1'?'Opus Sonnet comparison':'' )).toLowerCase());
const prompts=a=>Array.from(a.querySelectorAll('section p'),p=>p.textContent);
let current,idx,timer,active=-1;
function highlight(){
  const visible=cards.filter(a=>!a.hidden);
  const a=visible.filter(a=>a.getBoundingClientRect().top<innerHeight*.35).pop()||visible[0];
  const n=cards.indexOf(a);if(active===n)return;
  if(active>=0)nav[active].removeAttribute('aria-current');
  active=n;if(n<0)return;
  const item=nav[n],bar=$('aside');item.setAttribute('aria-current','true');
  const rect=item.getBoundingClientRect(),bounds=bar.getBoundingClientRect();
  if(rect.bottom>bounds.bottom||rect.top<bounds.top)bar.scrollTop+=rect.top-bounds.top-bounds.height*.4;
}
function filter(move=true){
 const terms=query.value.trim().toLowerCase().split(/\s+/);jump.length=1;
 let n=0;cards.forEach((a,i)=>{
 const ok=terms.every(t=>words[i].includes(t))&&(!cat.value||(cat.value==='dual'?a.dataset.dual==='1':a.dataset.cat===cat.value));
 a.hidden=nav[i].hidden=!ok;if(ok){n++;jump.add(new Option(nav[i].textContent.slice(0,2)+' · '+a.querySelector('h2').textContent,a.id))}
 });
 $('#count').textContent=n+' of 21';$('#empty').hidden=!!n;
 if(move){history.replaceState(null,'',location.href.split('#')[0]);window.scrollTo(0,Math.min(scrollY,$('header').offsetHeight))}
 highlight();
}
function reset(){query.value=cat.value='';filter();query.focus()}
query.oninput=()=>filter();cat.onchange=()=>filter();$('#reset').onclick=$('#clear').onclick=reset;
jump.onchange=()=>{if(jump.value)location.hash=jump.value;jump.selectedIndex=0};
window.addEventListener('scroll',highlight,{passive:true});window.addEventListener('resize',highlight);
function toast(s){$('#status').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#status').textContent='',2000)}
async function copy(text){
 try{await navigator.clipboard.writeText(text)}catch{
 const field=document.createElement('textarea');field.value=text;field.style.cssText='position:fixed;top:0;left:0';document.body.append(field);field.select();let ok=false;try{ok=document.execCommand('copy')}catch{}field.remove();if(!ok){window.prompt('Select and copy this prompt',text);return}
 }toast('Copied to clipboard')
}
function zoom(on){big.classList.toggle('full',on);$('#zoom').textContent=on?'Fit frame':'Zoom in'}
function show(a,i){
 current=a;idx=i;const img=a.querySelector('.shot'+i);
 zoom(false);big.src=img.src;big.alt=img.alt;$('#caption').textContent=img.alt;
 if(!viewer.open)viewer.showModal()
}
$('#zoom').onclick=()=>zoom(!big.classList.contains('full'));
big.onclick=e=>{const x=e.offsetX/big.width,y=e.offsetY/big.height;$('#zoom').click();const c=$('#canvas');c.scrollTo(big.width*x-c.clientWidth/2,big.height*y-c.clientHeight/2)};
$('#close').onclick=()=>viewer.close();$('#other').onclick=()=>show(current,1-idx);
viewer.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)&&!big.classList.contains('full'))$('#other').click()};
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
cards.forEach(a=>{
 const v=a.querySelector('.visual'),tabs=a.querySelectorAll('[data-view]');
 tabs.forEach(b=>b.onclick=()=>{v.dataset.show=b.dataset.view;tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)))});
 v.onclick=()=>show(a,Number(v.dataset.show));
 a.querySelectorAll('.copy').forEach((b,i)=>b.onclick=()=>copy(prompts(a)[i]));
 a.querySelector('.both').onclick=()=>copy(prompts(a).join('\n\n'));
});
$('#export').onclick=()=>{
 const lines=cards.map((a,i)=>[nav[i].textContent.slice(0,2)+' · '+a.querySelector('h2').textContent,a.querySelector('.watch').href,'','Opening prompt',prompts(a)[0],'','Implementation follow-up',prompts(a)[1]].join('\n'));
 const url=URL.createObjectURL(new Blob(['Claude Opus 5.6 in the Arena\nIndependent reconstructions inferred from the footage. Original prompts unavailable.\n\n'+lines.join('\n\n---------------------\n\n')],{type:'text/plain;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download='opus-5-6-prompts.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
};
document.documentElement.classList.add('js');filter(false);
</script></body></html>
