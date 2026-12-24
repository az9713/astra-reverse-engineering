import * as THREE from 'three'
const $=s=>document.querySelector(s),live=$('#live'),ui=$('#controls'),stage=$('#stage'),frame=$('#frame')
let id,app,canvas,paused=false,compare=false,enabled=false,loop,t=0,last=0,handle,playing=new Set(),vol=.6
let redraw=true,lowMemory=false
for(const event of ['input','change','click','pointerdown','pointermove','wheel','keydown','pointerup']){
 document.addEventListener(event,e=>{if(event!=='pointermove'||e.buttons)redraw=true},true)
}
const ids=Object.keys(factories)
const multi=new URLSearchParams(location.search).has('compare')
const catalog=DATA.catalog
const toPage=(k,side)=>catalog[k].file+'.html'+(side?'?compare=1':'')
compare=multi
document.body.classList.toggle('multi',multi)
let openStudy=$('#openStudy')
openStudy.hidden=!multi
$('.brand').textContent='Astra Studies'
const select=document.createElement('select')
select.setAttribute('aria-label','Choose a study')
for(const [k,v] of Object.entries(catalog))select.add(new Option(v.file.slice(0,2)+'  '+v.props[0],k))
select.value=ids[0]
select.onchange=()=>{location.href=toPage(select.value,compare)}
$('nav').append(select)
let refZoom=$('#zoomRef')
$('#ref img').onclick=()=>{refZoom.querySelector('img').src=$('#ref img').src;refZoom.showModal()}
refZoom.onclick=()=>refZoom.close()
const message=msg=>$('#status').textContent=msg
window.addEventListener('error',e=>message(e.message))
window.addEventListener('unhandledrejection',e=>message(String(e.reason)))
function audio(name,gain){const a=new Audio(DATA.sound[name]);a.gain=gain;a.volume=Math.min(1,gain*vol);return a}
function play(name,gain=1,start=0,duration=0){
 if(!enabled||!DATA.sound[name]||document.hidden)return
 if(playing.size>=10)playing.values().next().value?.pause()
 if(playing.size>=10)playing.delete(playing.values().next().value)
 const a=audio(name,gain);a.currentTime=start;playing.add(a)
 const stop=()=>{a.pause();playing.delete(a)}
 a.onended=stop;a.play().then(()=>{if(duration)setTimeout(stop,duration*1000)}).catch(stop)
 return a
}
function mute(){loop?.pause();for(let a of playing)a.pause();playing.clear()}
function sync(){
 $('#pause').textContent=paused?'Resume':'Pause';$('#mode').textContent=paused?'Paused':'Live'
 $('#sound').textContent=enabled?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',enabled)
 $('#compare').setAttribute('aria-pressed',compare);stage.classList.toggle('side',compare);frame.hidden=!compare
 if(!enabled||paused||document.hidden)mute();else if(loop)loop.play().catch(()=>{})
 $('#mode').textContent=paused?'Paused · Resume to play':'Live'
 $('#compare').textContent=compare?'Solo view':'Compare'
}
function resize(){
 if(!app)return;let w=live.clientWidth,h=live.clientHeight
 if(document.fullscreenElement){w=Math.min(innerWidth,innerHeight*16/9);h=w*9/16}
 app.resize(Math.round(w),Math.round(h));draw(0)
}
function draw(dt){if(!app)return;t+=dt;app.update(dt,t)}
function tick(ms){
 let dt=Math.min(.06,(ms-last)/1000);last=ms
 if(!paused&&!document.hidden)draw(dt);else if(paused&&redraw){redraw=false;draw(0)}
 handle=requestAnimationFrame(tick)
}
function moment(){
 const {props,refs}=DATA.scenes[id],i=+frame.value
 $('#ref img').src=refs[i];$('#time').textContent=String(Math.floor(+props[i+2]/60)).padStart(2,'0')+':'+(+props[i+2]%60).toFixed(2).padStart(5,'0')+' ↗';$('#time').href='https://www.youtube.com/watch?v=9dtmORfyRyg&t='+Math.floor(+props[i+2])+'s'
 paused=true;sync();app.preset(i);resize()
}
function launch(key){
 mute();if(app){const renderer=app.renderer;app.dispose();renderer?.forceContextLoss();app=null}
 live.replaceChildren();ui.replaceChildren();message('');canvas=document.createElement('canvas');live.append(canvas)
 if(lowMemory&&!['seating','kyoto','asteroids','offsite'].includes(key))canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true})
 id=key;t=0;paused=false;history.replaceState(null,'','#'+key)
 for(let b of $('nav').children)b.classList.toggle('active',b.dataset.id===id)
 const {props}=DATA.scenes[id];$('#guide').href='../opus-5-6-showcases.html#s'+props[1];$('h1').textContent=props[0];$('.sub').textContent=' / '+props[6]
 openStudy.href=toPage(key,false)
 frame.replaceChildren(...[0,1].map(i=>new Option(props[i+4],i)))
 loop=catalog[id].loop&&DATA.sound[id]?audio(id,id==='venice'?.64:.8):null
 if(loop)loop.loop=true
 app=factories[id]({canvas,ui,play,resume:resumeOnAction,assets:DATA.assets})
 canvas.addEventListener('webglcontextlost',e=>{
   if(e.target!==canvas)return
   e.preventDefault();paused=true;sync()
   if(lowMemory){message('Graphics paused. Choose Restart to reload this study.');return}
   lowMemory=true
   const selected=frame.value
   setTimeout(()=>{
     if(e.target!==canvas)return
     const state=app.snapshot?.()
     launch(key)
     if(compare){frame.value=selected;moment()}
     if(state){app.restore(state);redraw=true}
   },250)
 })
 window.study=app
 $('#note').textContent=catalog[id].note
 if(compare)moment();else{sync();resize()}
 if(app.ready){
   const current=app
   const loading=document.createElement('div')
   loading.style.cssText='position:absolute;inset:0;z-index:20;display:grid;place-items:center;background:#15191a;color:#a6f3dd'
   loading.textContent='Loading '+props[0].toLowerCase()+'…';live.append(loading)
   app.ready.then(()=>{if(current===app){draw(0);loading.remove()}}).catch(e=>{loading.textContent='Could not load this scene. Choose Restart.';message(String(e))})
 }
 const credit=$('#credit')
 credit.replaceChildren()
 if(id==='starry')credit.innerHTML='<a href="https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg" target="_blank" rel="noopener">Vincent van Gogh · The Starry Night, 1889 · Google Art Project via Wikimedia Commons</a>'

 const sources=key==='savanna'?['african-elephant','walking-elephant','giraffe']:key==='portrait'?['latin-american-woman-head']:[]
 if(sources.length){credit.append('CC0 meshes from Mint  ');for(const source of sources){let a=document.createElement('a');a.href='https://mint.gg/free-3d-models/'+source;a.target='_blank';a.rel='noopener';a.textContent=source.replaceAll('-',' ');credit.append(a,'   ')}}
}
$('#pause').onclick=()=>{paused=!paused;sync()}
$('#restart').onclick=()=>{compare=false;launch(id)}
$('#compare').onclick=()=>{compare=!compare;if(compare)moment();else {paused=false;sync();resize()}}
frame.onchange=moment
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():live.requestFullscreen()
$('#sound').onclick=()=>{enabled=!enabled;sync();if(enabled&&!loop)play(DATA.sound[id]?id:id+'fx',.8,id==='portrait'?.45:0,1.1);else if(enabled&&paused)play(id,.72,0,1.8)}
$('#volume').oninput=e=>{vol=e.target.value/100;for(let a of [loop,...playing])if(a)a.volume=Math.min(1,a.gain*vol)}
document.addEventListener('visibilitychange',sync)
function resumeOnAction(){if(paused){paused=false;sync()}}
document.addEventListener('keydown',e=>{
 if(!['venice','rooftop','saturn','alpine'].includes(id))return
 if(e.target.matches('select,input')||refZoom.open){e.stopPropagation();return}
 if(id==='saturn'&&['KeyC','ShiftLeft','ShiftRight'].includes(e.code))resumeOnAction()
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','Space','KeyR','KeyT'].includes(e.code))resumeOnAction()
},true)
live.addEventListener('pointerdown',()=>{if(['venice','rooftop','saturn','alpine'].includes(id))resumeOnAction()},true)
ui.addEventListener('pointerdown',e=>{
 if(e.target.closest('button[data-hold]'))resumeOnAction()
})
ui.addEventListener('click',e=>{
 if(e.target.matches('[data-auto].active,[data-play],[data-toggle].active,[data-run]')||['venice','alpine','saturn','rooftop'].includes(id)&&e.target.matches('button'))resumeOnAction()
})
document.addEventListener('fullscreenchange',resize)
new ResizeObserver(resize).observe(live)
launch(ids.includes(location.hash.slice(1))?location.hash.slice(1):ids[0])
window.clay=()=>{const {scene,renderer,camera}=app;if(scene&&renderer&&camera){scene.traverse(o=>{if(o.isInstancedMesh)o.instanceColor=null});scene.overrideMaterial=new THREE.MeshStandardMaterial({color:0xaaaaaa,side:THREE.DoubleSide});draw(0)}}
handle=requestAnimationFrame(tick)
