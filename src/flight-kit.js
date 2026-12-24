import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2
export function paper(w=1600,h=900){const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
export function paint(g){
 function ink(x,y,s,size=20,c='#fff',a='center',font='bold'){g.font=font+' '+size+'px '+(font.includes('italic')?'Arial':'Consolas, monospace');g.fillStyle=c;g.textAlign=a;g.textBaseline='middle';g.fillText(s,x,y)}
 function box(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function oval(x,y,r,c,h=r){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,TAU);g.fill()}
 function line(pts,c,d=1,fill=false){g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=d;g.stroke()}}
 function shade(y,h,...colors){let f=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f}
 return {ink,box,oval,line,shade}
}
export function kit({canvas,ui},fov=53,dist=600){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(fov,16/9,.1,dist),scene=new T.Scene(),g=paper(),hud=g.canvas
 hud.style.cssText='position:absolute;pointer-events:none;inset:0;margin:auto;';canvas.parentElement.append(hud)
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
 let seed=11598
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)]
 const mats=new Map(),geos=new Map(),events=new AbortController()
 function on(el,n,f){el.addEventListener(n,f,{signal:events.signal})}
 const keys={}
 function input(list,press=()=>{}){
  function handle(e){if(!list.split(' ').includes(e.code)||e.target.matches('input,select,textarea')||document.querySelector('dialog[open]'))return
   e.preventDefault();if(e.type==='keydown'){if(!e.repeat)press(e.code);keys[e.code]=1}else keys[e.code]=0}
  on(window,'keydown',handle);on(window,'keyup',e=>{keys[e.code]=0});on(window,'blur',()=>Object.keys(keys).forEach(k=>keys[k]=0))
 }
 function button(s,f){let b=document.createElement('button');b.textContent=s;b.onclick=()=>{f(b);b.blur()};ui.append(b);return b}
 function hold(s,k,press=()=>{}){let b=button(s,()=>{});b.dataset.hold='';b.style.touchAction='none';on(b,'pointerdown',e=>{b.setPointerCapture(e.pointerId);keys[k]=1;press(k)});on(b,'lostpointercapture',()=>keys[k]=0);return b}
 function place(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
 const group=(p=scene,...args)=>place(p,new T.Group(),...args)
 function material(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}));return mats.get(c)}
 function mesh(p,geo,c,x,y,z,w=1,h=1,d=1){let o=place(p,new T.Mesh(geo,material(c)),x,y,z);o.scale.set(w,h,d);return o}
 function geometry(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
 const block=(p,c,x,y,z,w,h,d,r=0)=>r?mesh(p,geometry([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z):mesh(p,geometry('B',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
 const ball=(p,c,x,y,z,w,h=w,d=w,n=12)=>mesh(p,geometry('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n*.65|0))),c,x,y,z,w,h,d)
 const tube=(p,c,x,y,z,r,h,r2=r,n=12)=>mesh(p,geometry('t'+n+'/'+r2/r,()=>new T.CylinderGeometry(r2/r,1,1,n)),c,x,y,z,r,h,r)
 function rod(p,c,a,b,r=.05,n=8){let A=new T.Vector3(...a),B=new T.Vector3(...b),o=tube(p,c,...A.clone().lerp(B,.5).toArray(),r,A.distanceTo(B),r,n);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o}
 function bake(p){p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert(),data=new Map(),base=material(0xffffff)
 p.traverse(o=>{if(!o.isMesh)return;let mat=(!o.material.map&&o.material.isMeshStandardMaterial&&!o.material.transparent&&!o.material.emissive.getHex())?base:o.material
 let key=o.geometry.id+'-'+mat.id;if(!data.has(key))data.set(key,{geo:o.geometry,mat,obs:[]});data.get(key).obs.push(o)})
 p.clear();for(let {geo,mat,obs} of data.values()){const im=new T.InstancedMesh(geo,mat,obs.length)
 obs.forEach((o,i)=>{im.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));if(mat===base)im.setColorAt(i,o.material.color)});p.add(im)}return p}
 function light(sky,ground,sun,x,y,z,a=1.8,b=2.3){scene.add(new T.HemisphereLight(sky,ground,a));return place(scene,new T.DirectionalLight(sun,b),x,y,z)}
 function tex(q){let map=new T.CanvasTexture(q.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map}
 function resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 function dispose(){events.abort();hud.remove();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});renderer.dispose()}
 function draw(){hud.hidden=!!scene.overrideMaterial;hud.style.display=hud.hidden?'none':'block';renderer.render(scene,camera)}
 function cabin(air){
  if(!camera.parent)scene.add(camera)
  const panel=group(camera,0,0,-9),scale=9*Math.tan(camera.fov*Math.PI/360)/450
  panel.scale.setScalar(scale);panel.name=air?'Twin yoke flight deck':'Tern cockpit'
  const shell=air?0x455561:0x172535,edge=0x667585
  function rail(a,b,r=15){rod(panel,shell,a,b,r,10);ball(panel,edge,...b,r*1.04)}
  let path=air?[[-442,-174,8],[-520,154,-12],[-566,329,-20],[-541,394,-16],[-420,429,-10],[534,429,-10],[731,418,0],[765,299,0],[660,-104,0]]:[[-765,-260,8],[-680,322,0],[-519,416,-8],[511,416,-8],[680,322,0],[765,-260,8]]
  path.slice(1).forEach((b,i)=>rail(path[i],b,air?19:16))
  if(air){
   block(panel,shell,95,-311,-47,1136,433,46,19)
   for(let j=0;j<8;j++){
    let x=-362+117*(j%4),y=-167-117*Math.floor(j/4)
    tube(panel,edge,x,y,-17,51,24,51,28).rotation.x=Math.PI/2
    mesh(panel,new T.TorusGeometry(46,5,6,32),shell,x,y,0)
   }
   for(let x of [-215,485]){
    rail([x,-333,-28],[x,-410,12],11)
    for(let a of [-1,1]){
     rail([x,-410,12],[x+134*a,-430,14],12)
     rail([x+134*a,-430,14],[x+144*a,-377,15],17)
    }
   }
  }else{
   block(panel,shell,0,-365,-32,1550,323,46,15)
   for(let x of [-415,0,415]){
    block(panel,edge,x,-343,0,400,241,34,14)
    block(panel,shell,x,-343,17,375,219,10,5)
    for(let i=-3;i<=3;i++)block(panel,edge,x+i*47,-209,0,32,9,12,2)
   }
  }
  bake(panel);panel.children.forEach((o,i)=>o.name=panel.name+' housing '+i)
 }
 return {g,on,keys,input,button,hold,rnd,pick,place,group,material,mesh,block,ball,tube,rod,bake,light,tex,draw,cabin,api:{renderer,scene,camera,resize,dispose}}
}
