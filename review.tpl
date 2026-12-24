<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Before and after · Astra Studies</title>
<style>
:root{color-scheme:dark;--line:#334040;--muted:#b1bebe;--mint:#a6f3dd}
*{box-sizing:border-box}
body{background:#0d1011;color:#f3f4ee;font:16px/1.5 "Segoe UI",system-ui,sans-serif;margin:0 auto;width:min(94%,1910px)}
a{color:var(--mint);text-decoration:none}
a:hover{text-decoration:underline}
header,nav,.controls,.heading,footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 20px}
header,footer{padding:18px 0;font-size:14px}
header{border-bottom:1px solid var(--line)}
header>a,small,figcaption{font:13px/1.6 Consolas,monospace;letter-spacing:.045em}
.heading{margin:24px 0 10px}
h1{font:400 clamp(36px,4vw,68px)/1.08 Georgia,serif;letter-spacing:-.04em;margin:0}
i{color:var(--mint)}
select,button{font:inherit;background:#171f20;border:1px solid #425150;border-radius:6px;color:inherit;cursor:pointer;padding:8px 13px;max-width:100%}
.controls{gap:6px}
button:hover{border-color:var(--mint)}
p{color:var(--muted);margin:12px 0 18px;max-width:100ch}
section{border-top:1px solid var(--line);padding:12px 0 18px}
.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
figure{margin:0}
figcaption{padding:0 0 7px;color:var(--muted)}
figure:last-child figcaption{color:var(--mint)}
.frame{display:block;width:100%;position:relative;overflow:hidden;aspect-ratio:16/9;padding:0;border:0;cursor:zoom-in}
.frame img{position:absolute;bottom:0;right:0;width:202.15%;height:auto}
.frame.ref img{left:0;right:auto}
footer{border-top:1px solid var(--line);color:var(--muted)}
dialog{padding:12px;background:#0c1011;border:1px solid var(--line);border-radius:10px;width:min(96vw,146vh);max-width:96vw}
dialog::backdrop{background:#020406e8}
dialog nav{margin-bottom:10px;gap:7px}
dialog .frame{cursor:zoom-out}
button[aria-pressed=true]{color:#112722;background:var(--mint)}
@media(max-width:760px){.row{grid-template-columns:1fr;gap:17px}.heading{margin-top:17px}header,footer{font-size:13px}nav{gap:10px}.controls,dialog nav{font-size:13px}select{max-width:calc(100vw - 140px)}button{padding:8px 10px}}
</style>
</head>
<body>
<header><a href="index.html">← ASTRA STUDIES</a><nav><a id="live" href="index.html">Live comparison ↗</a><a id="guide" href="opus-5-6-showcases.html">Prompt guide ↗</a></nav></header>
<main>
<div class="heading"><h1>Before <i>&amp; after</i></h1>
<div class="controls"><button id="prev" aria-label="Previous study">←</button><select aria-label="Choose a revised study" id="scene"></select><button id="next" aria-label="Next study">→</button></div></div>
<p id="note"></p>
<div id="grid"></div>
</main>
<footer><span>Two moments per study. Select a still to enlarge it and use the arrow keys to switch versions.</span><a href="https://www.youtube.com/watch?v=9dtmORfyRyg">Arena’s original video ↗</a></footer>
<dialog aria-label="Enlarged comparison"><nav><div id="switches"></div><button id="dismiss">Close</button></nav><div id="zoom"></div></dialog>
<script>
const scenes=@@SCENES@@
const $=s=>document.querySelector(s),ids=Object.keys(scenes),picker=$('#scene'),dialog=$('dialog'),names=['Arena','Previous','Revised']
let key,row=0,col=0
for(let s of ids)picker.add(new Option(scenes[s].file.slice(0,2)+'  '+scenes[s].props[0],s))
const caption=['Arena · Opus 5.6','Astra · Previous build','Astra · Revised build']
function still(i,j){
 const btn=document.createElement('button')
 btn.className='frame'+(j===0?' ref':'')
 const img=new Image()
 img.alt=scenes[key].props[0]+' · '+caption[j]+' · moment '+(i+1)
 img.src='review/'+key+(j===1?'-before':'-after')+i+'.jpg'
 btn.append(img)
 btn.onclick=()=>dialog.open?dialog.close():show(i,j)
 return btn
}
function show(i,j){
 row=i;col=(j+3)%3
 $('#zoom').replaceChildren(still(i,col))
 Array.from($('#switches').children,(b,k)=>b.setAttribute('aria-pressed',String(k===col)))
 if(!dialog.open)dialog.showModal()
}
names.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>show(row,i);$('#switches').append(b)})
$('#dismiss').onclick=()=>dialog.close()
function view(id){
 key=Object.hasOwn(scenes,id)?id:'saturn'
 const {props,file,note}=scenes[key]
 picker.value=key
 $('#note').textContent=note
 $('#live').href='Studies/'+file+'.html?compare=1'
 $('#guide').href='opus-5-6-showcases.html#s'+props[1]
 const board=$('#grid')
 board.replaceChildren()
 for(let i=0;i<2;i++){
   let set=document.createElement('section');set.className='row'
   const secs=Number(props[2+i]),stamp=String(Math.floor(secs/60)).padStart(2,'0')+':'+(secs%60).toFixed(2).padStart(5,'0')
   for(let j=0;j<3;j++){
     const f=document.createElement('figure'),cap=document.createElement('figcaption')
     cap.textContent=caption[j]+(j?'':'  /  '+stamp)
     f.append(cap,still(i,j));set.append(f)
   }
   board.append(set)
 }
 history.replaceState(null,'','#'+key)
}
function cycle(d){if(dialog.open)show(row,col+d);else view(ids[(ids.indexOf(key)+d+ids.length)%ids.length])}
picker.onchange=()=>view(picker.value)
$('#prev').onclick=()=>cycle(-1)
$('#next').onclick=()=>cycle(1)
document.addEventListener('keydown',e=>{if(e.target===picker)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();cycle(e.key==='ArrowRight'?1:-1)}})
view(location.hash.slice(1))
</script>
</body>
</html>
