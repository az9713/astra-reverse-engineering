import * as T from 'three'
import {studio,group,box,mesh,cloth,pipe,PI,TAU,V,mix,clamp,round,plate,instances,drag,free,paint} from './models-common'

const names=['60%','60% Tsangan','65%','65% ISO','75%','Alice']
const subtitles=['Compact · 6.25u space','Split backspace · 7u space','Navigation and arrows','Tall return · short shift','Function row and knob','Split space · 10° halves']
function mapping(i){
 const ext=i>=2&&i<=4,iso=i===3,fn=i===4,alice=i===5,ts=i===1
 let map=[],W=ext?16.35:alice?17.42:15,D=fn?6.32:alice?6.53:5
 function row(z,str){
  let x=0
  for(let word of str.split(' ')){
   let [key,width,depth]=word.split(':'),w=+width||1,d=+depth||1
   let u=x+w/2-7.5,v=z+.5-2.5+(fn?.66:0)+(d-1)/2
   if(key!=='_'){
    let a=0
    if(alice){
     let side=u<0?-1:1;a=side*PI/18
     let pivot=side*3.75,dx=u-pivot
     u=pivot+dx*Math.cos(a)+v*Math.sin(a)+side*.78
     v=v*Math.cos(a)-dx*Math.sin(a)
    }
    map.push({x:u-(ext?.675:0),z:v,a,key,w,d})
   }
   x+=w
  }
 }
 if(fn)row(-1.32,'Esc _:.31 F1 F2 F3 F4 _:.21 F5 F6 F7 F8 _:.21 F9 F10 F11 F12 _:.3 Del')
 row(0,(fn?'~':'Esc')+' 1 2 3 4 5 6 7 8 9 0 - = '+(ts?'⌫ ~':'Backspace:2')+(ext?' _:.35 Home':''))
 row(1,'Tab:1.5 Q W E R T Y U I O P [ ] '+(iso?'Enter:1.5:2':'\\:1.5')+(ext?' _:.35 PgUp':''))
 row(2,(ts?'Ctrl':'Caps')+':1.75 A S D F G H J K L ; ’ '+(iso?'#:.75 _:1.5':'Enter:2.25')+(ext?' _:.35 PgDn':''))
 row(3,(iso?'Shift:1.25 \\':'Shift:2.25')+' Z X C V B N M , . / '+(ext?'Shift:1.75 _:.35 ↑'+(fn?' End':''):ts?'Shift:1.75 Fn':'Shift:2.75'))
 row(4,ts?'Ctrl:1.5 Super Alt:1.5 Space:7 Alt:1.5 Super Ctrl:1.5':alice?'Ctrl:1.25 Super:1.25 Alt:1.25 Space:3.75 Space:2.5 Alt:1.25 Fn:1.25 Menu:1.25 Ctrl:1.25':'Ctrl:1.25 Super:1.25 Alt:1.25 Space:6.25 '+(ext?'Alt Fn Ctrl _:.35 ← ↓ →':'Alt:1.25 Fn:1.25 Menu:1.25 Ctrl:1.25'))
 return {map,W,D}
}
export default function mount({canvas,ui,play,resume}){
 const app=studio(canvas,0,'linear-gradient(165deg,#80a5bb,#b3d9e9)','color:#101f23')
 const {scene,camera,renderer,cover,sun,listen}=app
 scene.add(new T.HemisphereLight(0xfffbf4,0x9ca8c4,1.6))
 sun(-10,22,7,1.86,0xfff5eb,12);sun(10,11,-9,1.13,0xe4efff)
 const ground=mesh(scene,new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.34,color:0x182d48}),0,-.03,0);ground.rotation.x=-PI/2;ground.receiveShadow=true
 let board,layers,keys=[],callouts=[],target=1,open=1,az=-.44,el=.397,zoom=1,spin=false,typing=false
 const original=[4,0,0,0,0,0,0,0],undo=[],redo=[]
 let config=[...original]
 const parts=['Layout','Case','PCB','Plate','Switches','Stabs','Keycaps','Cable']
 const options=[names,['Slab','Graphite','Pearl'],['Relay','Jade'],['FR4','Brass','PC'],['Barley','Rose','Mint'],['Stillwater','Slate'],['Ferry','Orchard','Ink'],['Coil','Ocean','Ivory']]
 const fees=[[0,0,0,0,0,0],[189,204,195],[59,64],[22,49,26],[.42,.56,.49],[32,24],[124,105,138],[32,36,29]]
 const toUSD=n=>'$'+n.toFixed(2)
 let total,prices
 cover.innerHTML=`<style>
 .kb{font:500 1.05cqw/1.25 "Segoe UI",sans-serif;position:absolute;inset:0}
 .kb button,.kb select{font:inherit;display:block;color:#101f23;border:none;border-radius:.52cqw;background:#f5faf9;padding:.48cqw .72cqw;pointer-events:auto}
 .kb button:hover{background:white;box-shadow:inset 0 0 0 .08cqw #254759}.kb button.on,.kb .ink{background:#0e2226;color:white}.kb button:disabled{opacity:.52}
 .kb .card{display:flex;align-items:center;gap:.55cqw;background:#f5faf9;border-radius:.65cqw;padding:.33cqw}
 .kb .layouts{position:absolute;right:0;top:0;width:24.5%;height:89%;background:#f4f9f9;padding:1.15cqw;box-shadow:-.55cqw 0 1.5cqw #11262c25;display:flex;flex-direction:column;gap:.45cqw}
 .kb .layouts button{display:flex;align-items:center;text-align:left;flex:1;gap:.74cqw;width:100%;background:#fff;border:.08cqw solid #10233521}
 .kb .layouts button.selected{border:.18cqw solid #193857;background:#f9fcff}
 .kb small{font-size:.8em}.kb b{font-size:1.21em;font-weight:600}.kb .labels{position:absolute;inset:0}.kb .labels div{font-size:.83cqw;position:absolute;line-height:1.2;white-space:nowrap;background:#badae688;padding:.15cqw .33cqw;border-radius:.26cqw}
 .kb .labels div:before{content:"";position:absolute;top:50%;left:-2cqw;width:2cqw;border-top:.08cqw solid #16333e}
 .kb .parts{display:flex;position:absolute;inset:89% 0 0;background:#d3dfde;gap:.45cqw;padding:.6cqw;box-shadow:0 -.35cqw 1.2cqw #192d4a26}
 .kb .parts button{flex:1;text-align:left;font-size:.88em;border-bottom:.2cqw solid #849595;padding:.35cqw .7cqw}
 .kb .parts button:first-child{flex:3.2;background:#ec653c;border-color:#ab3f27;font-size:1.3cqw}
 .kb .dialog{position:absolute;top:12%;left:13%;width:46%;padding:2cqw;background:white;border-radius:.9cqw;box-shadow:0 1cqw 5cqw #14314055;pointer-events:auto}
 </style><div class=kb>
 <div class=card style="position:absolute;left:1%;top:1.5%;font-size:1.35em;padding:.35em .75em">Bottom Row</div>
 <div class="card history" style="position:absolute;right:25.5%;top:1.5%"><button>↶ Undo</button><button>↷ Redo</button><button>Reset</button></div>
 <div class=labels></div><div class=layouts><b style="font-size:1.8em">Layout</b><small>Choose a footprint. All seven parts adapt to fit.</small></div>
 <div class=card style="position:absolute;left:1%;bottom:12.1%;padding:.72cqw"><div class=cost></div><button class="ink sheet">Build sheet</button></div>
 <div class="card views" style="position:absolute;right:25.5%;bottom:12.1%"><button>Layout</button><button>Exploded</button><button>Top</button><button>Front</button><button>Type on it</button></div>
 <div class=parts></div><div class=dialog hidden></div>
 <div class="card typing" style="position:absolute;left:9%;top:8%;width:58%;padding:.45cqw 1cqw" hidden><input placeholder="Try the keyboard…" style="background:white;color:#102233;width:100%;font-size:1.3cqw;border:0;padding:.7cqw;pointer-events:auto"><button>Done</button></div></div>`
 const $=s=>cover.querySelector(s),all=s=>[...cover.querySelectorAll(s)]
 const dlg=$('.dialog'),out=$('.typing input')
 names.forEach((name,i)=>{
  let btn=document.createElement('button'),{map,W,D}=mapping(i)
  btn.innerHTML='<svg viewBox="-9 -4 18 8" style="width:6.65cqw;background:#8fb7cd;border-radius:.38cqw;padding:.35cqw">'+map.map(({x,z,w,d,a,key},j)=>'<rect fill="'+(j===0||key==='Enter'?'#ee5a30':w>1&&key!=='Space'?'#294674':'#faf8e8')+'" x="'+(-w/2+.04)+'" y="'+(-d/2+.04)+'" width="'+(w-.08)+'" height="'+(d-.08)+'" rx=".12" transform="translate('+x+' '+z+') rotate('+(-a*180/PI+180)+')"/>').join('')+'</svg><span><b>'+name+'</b><br><small>'+subtitles[i]+'<br>'+map.length+' keys</small></span>'
  btn.onclick=()=>change(0,i);$('.layouts').append(btn)
 })
 const fx=()=>play('keyboardfx',.8)
 function change(index,value){
  if(config[index]===value)return
  undo.push([...config]);redo.length=0;config[index]=value;fx();build()
 }
 const [prev,next,reset]=all('.history button')
 prev.onclick=()=>{if(undo.length){redo.push(config);config=undo.pop();fx();build()}}
 next.onclick=()=>{if(redo.length){undo.push(config);config=redo.pop();fx();build()}}
 reset.onclick=()=>{undo.push(config);redo.length=0;config=[...original];setView(0);build();fx()}
 function bill(){
  dlg.hidden=false
  const text=parts.map((n,i)=>n+' — '+options[i][config[i]]+'   '+toUSD(prices[i])).join('\n')+'\nTotal   '+toUSD(total)
  dlg.innerHTML='<b style="font-size:1.65em">Build sheet · '+names[config[0]]+' · '+keys.length+' keys</b><p>Matched to this layout. Prices are illustrative.</p>'+parts.map((n,i)=>'<div style="display:flex;justify-content:space-between;border-bottom:1px solid #cdd;padding:.45cqw"><span>'+n+'</span><b>'+options[i][config[i]]+'</b>'+toUSD(prices[i])+'</div>').join('')+'<p><b>'+toUSD(total)+'</b></p><div style="display:flex;gap:.6cqw"><button class=ink>Download list</button><button>Close</button></div>'
  dlg.querySelector('button').onclick=()=>{let a=document.createElement('a');a.download='Bottom-Row.txt';a.href='data:text/plain;charset=utf-8,'+encodeURIComponent('Bottom Row · '+keys.length+' keys · Illustrative prices\n'+text);a.click()}
  dlg.querySelectorAll('button')[1].onclick=()=>dlg.hidden=true
 }
 $('.sheet').onclick=bill
 ui.innerHTML='<button>Assemble</button><label>Explode <input min=0 max=100 type=range></label><button>Spin</button><button>Typing test</button><span>Drag to orbit · Scroll to zoom · Select a part below the board to change it</span>'
 const [fold,rotate,type]=ui.querySelectorAll('button'),slider=ui.querySelector('input')
 function setView(v){
  az=v>=2?0:-.44;el=[.397,.776,1.568,.164][v];target=v?0:1;zoom=1;spin=false
  if(document.querySelector('#pause').textContent==='Resume')open=target
 }
 function test(a){typing=a;$('.typing').hidden=!a;dlg.hidden=true;if(a){setView(1);resume();out.value='';out.focus()}else out.blur()}
 fold.onclick=()=>{setView(target>.5?1:0);fx()};rotate.onclick=()=>{spin=!spin;if(spin)resume()};type.onclick=()=>test(!typing);$('.typing button').onclick=()=>test(false)
 slider.oninput=()=>{open=target=slider.value/100;el=mix(.78,.397,open)}
 all('.views button').forEach((b,i)=>b.onclick=()=>{if(i===4)test(!typing);else{test(false);setView([1,0,2,3][i])}fx()})
 function build(){
  test(false);if(board){scene.remove(board);free(board)}
  board=group(scene);layers=Array.from({length:7},(_,i)=>{let l=group(board);l.name=['Lower tray','PCB','Plate','Top frame','Stabilizers','Switches','Keycaps'][i];return l})
  const [tray,pcb,plateGroup,frame,stabs,switches,caps]=layers
  let [index,c,p,b,s,h,k,l]=config
  let {map,W,D}=mapping(index)
  keys=map
  prices=fees.map((list,i)=>list[config[i]]);prices[4]*=Math.ceil(keys.length/10)*10
  prices[1]+= [-42,-34,-18,-12,0,24][index];prices[2]+= [-11,-9,-6,-3,0,15][index]
  total=prices.reduce((a,b)=>a+b)
  prev.disabled=!undo.length;next.disabled=!redo.length
  all('.layouts button').forEach((bt,i)=>bt.classList.toggle('selected',i===index))
  $('.cost').innerHTML='<b style="font-size:1.6em">'+toUSD(total)+'</b><br><small>'+keys.length+' keys · matched</small>'
  $('.parts').replaceChildren()
  parts.forEach((name,i)=>{
   let bt=document.createElement('button');bt.innerHTML='<b>'+name+'</b> '+(i?'<br>':'')+options[i][config[i]]+'<br><small>'+(i?toUSD(prices[i]):keys.length+' keys · All parts fit')+'</small>'
   bt.title='Choose '+name.toLowerCase();bt.onclick=()=>{change(i,(config[i]+1)%options[i].length)};$('.parts').append(bt)
  })
  const metal=cloth([0xbac3ca,0x26394b,0xf5eedc][c],{metalness:.32,roughness:.34}),rubber=cloth(0x1a2028),gold=cloth(0xe2ac44,{metalness:.34}),base=cloth(0xffffff)
  const shape=(r=0)=>round(W+.77+r,D+.77+r,.17)
  function panel(parent,path,thick,mat,y,r=.014){
   let g=plate(path,thick,r,4);g.rotateX(-PI/2);return mesh(parent,g,mat,0,y,0)
  }
  function rim(parent,y,height,inset){
   let a=shape();a.holes.push(round(W+inset,D+inset,.09));panel(parent,a,height,metal,y,.028)
  }
  panel(tray,shape(),.16,metal,.195,.034)
  rim(tray,.35,.19,.42);rim(frame,.61,.24,.14)
  for(let x of [-1,1])for(let z of [-1,1]){
   box(tray,rubber,1.18,.11,.38,x*(W/2-.65),.059,z*(D/2-.22),.053)
   for(let t of [.26,.82])box(tray,rubber,1,.064,.17,t*x*W/2,.455,z*(D/2+.284),.021)
   mesh(frame,new T.CylinderGeometry(.06,.06,.015,16),rubber,x*(W/2+.192),.76,z*(D/2+.19))
  }
  panel(pcb,round(W+.1,D+.1,.12),.081,cloth([0x222631,0x195749][p]),.396)
  let grid=round(W+.076,D+.076,.095)
  const pads=[],vias=[],tops=[],bottoms=[],bars=[],cross=[],stabil=[],wires=[]
  let palette=[[0xfffcec,0x153761,0xe44d2c],[0xffefcf,0x186354,0xeb9850],[0xbcc7d4,0x252e42,0x86aaaf]][k]
  const capMat=palette.map(v=>cloth(v,{roughness:.385})),capCache=new Map()
  function cap(w,d){
   let id=w+','+d;if(capCache.has(id))return capCache.get(id)
   const g=plate(round(w-.147,d-.147,.073),.346,.036,4).rotateX(-PI/2),a=g.attributes.position
   for(let i=0;i<a.count;i++){
    const f=clamp((a.getY(i)+.143)/.34)
    a.setX(i,a.getX(i)*(1-.209*f/w));a.setZ(i,a.getZ(i)*(1-.209*f/d))
   }
   g.computeVertexNormals();capCache.set(id,g);return g
  }
  const legend=paint(2048,2048,c=>{
   map.forEach(({key,w},i)=>{if(key==='Space')return
    c.textAlign='center';c.textBaseline='middle';c.font='600 '+(key.length>1?69:83)+'px Arial';c.fillStyle=tint(key,w)?'#fff':'#213149';c.fillText(key,i%8*256+128,Math.floor(i/8)*128+68,234)
   })
  })
  function tint(key,w){return ['Esc','Enter','←','↓','↑','→'].includes(key)?2:(w>1&&key!=='Space')||/^(F[5-8]|Alt|Ctrl|Fn|Del|End|Home|PgUp|PgDn)$/.test(key)?1:0}
  const ink=new T.MeshBasicMaterial({map:legend,transparent:true,depthWrite:false})
  for(let [i,item] of keys.entries()){
   const {key,w,d,a,x,z}=item,C=Math.cos(a),S=Math.sin(a)
   const part=(arr,dx,y,dz,u,h,q,col=0xffffff)=>arr.push([x+C*dx+S*dz,y,z-S*dx+C*dz,u,h,q,col,0,a])
   let path=round(.732,.732,.025)
   let hole=new T.Path(path.getPoints(2).map(p=>p.rotateAround(new T.Vector2(),a).add(new T.Vector2(x,-z))))
   grid.holes.push(hole)
   part(pads,0,.444,0,.51,.013,.55,0x111717)
   for(let side of [-1,1]){
    part(vias,.198*side,.456,.165*side,.085,.018,.085)
    part(pads,.379*side,.45,.26,.096,.015,.04,0xf4e5c0)
    part(pads,.28*side,.445,-.28,.027,.01,.47,0x6b6c51)
   }
   part(bottoms,0,.56,0,.688,.243,.692,0xd7d9cf)
   part(tops,0,.731,0,.716,.189,.71,0xfffbec)
   let stem=[0xcc9128,0xeb7c79,0x54b8ad][s]
   part(bars,0,.833,0,.349,.046,.345,stem)
   part(cross,0,.918,0,.243,.157,.077,stem);part(cross,0,.918,0,.077,.157,.243,stem)
   if(w>=2||d>=2){
    let u=d>=2?0:w>=6?2.56:.6,v=d>=2?.59:0
    for(let side of [-1,1]){
     part(stabil,side*u,.652,side*v,.199,.422,.196,h?0x495661:0xf0eee0)
     part(stabil,side*u,.9,side*v,.127,.135,.112,0xdbdedd)
    }
    part(wires,0,.528,.058,u*2+.035,.036,v*2+.035)
   }
   const g=item.cap=group(caps,x,1.157,z);g.rotation.y=a;g.name='Key '+key;item.pressed=0
   mesh(g,cap(w,d),capMat[tint(key,w)])
   if(key!=='Space'){
    let t=new T.PlaneGeometry(key.length===1?.97:Math.min(w-.22,key.length*.162+.24),key.length===1?.53:.487)
    let uv=t.attributes.uv
    for(let j=0;j<4;j++)uv.setXY(j,(uv.getX(j)+i%8)/8,1-(1+Math.floor(i/8)-uv.getY(j))/16)
    mesh(g,t,ink,0,.212,-.052).rotation.x=-PI/2
   }
  }
  panel(plateGroup,grid,.078,cloth([0x35414d,0xbda068,0xbed5df][b]),.617,.005)
  for(let [host,items,mat,name] of [[pcb,pads,base,'SMT'],[pcb,vias,gold,'Contacts'],[switches,bottoms,base,'Lower switch'],[switches,tops,base,'Switch housing'],[switches,bars,base,'Stem collar'],[switches,cross,base,'Cross stem'],[stabs,stabil,base,'Stabilizer'],[stabs,wires,metal,'Balance wire']]){
   instances(host,new T.BoxGeometry(1,1,1),mat,items,name)
  }
  if(index===4){
   const knob=group(caps,7.63,1.06,-2.65)
   mesh(knob,new T.CylinderGeometry(.395,.398,.58,48),metal)
   mesh(knob,new T.CylinderGeometry(.352,.36,.057,48),metal,0,.302,0)
   for(let i=0;i<32;i++)box(knob,metal,.022,.452,.022,.395*Math.sin(i*PI/16),0,.395*Math.cos(i*PI/16),0)
   box(knob,rubber,.035,.021,.167,0,.333,-.219);mesh(switches,new T.CylinderGeometry(.146,.146,.31,12),metal,7.63,.78,-2.65)
  }
  const cord=group(tray,0,.33,-D/2-.38)
  box(cord,rubber,.478,.305,.56,0,0,-.18,.048)
  const path=[[0,0,-.38],[0,0,-.81],[.32,0,-1.12],[.7,0,-1.1]]
  for(let j=0;j<=432;j++){let t=36*PI*j/432;path.push([.89+j/72,.35*Math.sin(t),-1.4+.35*Math.cos(t)])}
  path.push([7.29,0,-1.06],[8.3,0,-1.75],[8.6,0,-5],[7,0,-14])
  mesh(cord,pipe(path,.078,750,8),cloth([0xde4822,0x17679d,0xf8ead6][l]),0,0,0,'Coiled cable')
  board.traverse(o=>{if(o.isMesh&&o.material!==ink){o.castShadow=true;o.receiveShadow=true}})
  $('.labels').replaceChildren()
  callouts=layers.map((layer,i)=>{
   let e=document.createElement('div');e.innerHTML=layer.name+'<br><b>'+options[[1,2,3,1,5,4,6][i]][config[[1,2,3,1,5,4,6][i]]]+'</b>';$('.labels').append(e);return e
  })
 }
 let pointer=null
 const ray=new T.Raycaster()
 function hit(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
  let obj=ray.intersectObjects(layers[6].children,true)[0]?.object
  return keys.find(k=>k.cap===obj?.parent)
 }
 function press(item){if(item){item.pressed=.17;item.cap.position.y=1.01;fx()}}
 drag(canvas,(dx,dy)=>{az-=dx*5;el=clamp(el+dy*2,.06,1.569);spin=false;pointer=null},e=>{pointer=hit(e);press(pointer);if(typing&&pointer){out.value+=pointer.key==='Space'?' ':pointer.key==='Backspace'?'':pointer.key.length===1?pointer.key:'';if(pointer.key==='Backspace')out.value=out.value.slice(0,-1)}})
 listen(canvas,'wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.65,2.3)})
 listen(window,'keydown',e=>{
  if(!typing||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'){test(false);return}
  let s=({' ':'Space',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Control:'Ctrl',CapsLock:'Caps',PageDown:'PgDn',PageUp:'PgUp',Delete:'Del',"'":'’'})[e.key]||e.key
  press(keys.find(k=>k.key.toUpperCase()===s.toUpperCase()))
 })
 function update(dt){
  open+=clamp(target-open,-dt*1.4,dt*1.4)
  if(spin)az+=dt*.48
  slider.value=open*100;rotate.classList.toggle('active',spin);fold.textContent=target>.5?'Assemble':'Explode'
  all('.views button').forEach((b,i)=>b.classList.toggle('on',i===(typing?4:el>1.55?2:el<.2?3:target>.5?1:0)))
  layers.forEach((layer,i)=>layer.position.y=[0,1.35,2.85,4.18,4.99,6.41,8.16][i]*open)
  for(let k of keys){k.pressed=Math.max(0,k.pressed-dt);k.cap.position.y=1.157-.134*clamp(k.pressed*12)}
  const center=V(0,.655+4.05*open,0)
  camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(37).add(center);camera.lookAt(center)
  const width=(26.1+9.64*open)/zoom
  camera.left=-width*(.367-.036*open);camera.right=camera.left+width;camera.top=width*.25;camera.bottom=camera.top-width*.5625;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  let last=78
  for(let i=0;i<7;i++){
   const p=V((config[0]===5?8.6:8.28)*Math.sign(Math.cos(az)),layers[i].position.y+[.2,.4,.6,.72,.82,.83,1.38][i],3.3*Math.sign(-Math.sin(az))).project(camera)
   let e=callouts[i];e.hidden=open<.76||zoom>1.27||el>1.27
   let y=Math.min(last,(1-p.y)*50-1.65);last=y-4.8;e.style.left=clamp((p.x+1)*50+2.3,41,65)+'%';e.style.top=y+'%'
  }
  ground.visible=!scene.overrideMaterial;renderer.render(scene,camera)
 }
 function preset(i){config=[...original];undo.length=redo.length=0;setView(i);open=target;build()}
 build()
 return {...app,update,preset}
}




