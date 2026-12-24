import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI,min,max,abs,sqrt,hypot}=Math,TAU=PI*2
const V=(...v)=>new T.Vector3(...v),clamp=x=>max(0,min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const cream=0xfff5d3,honey=0xffc407,wood=0xbf7044,teal=0x008d85,purple=0x891564,red=0xca133e,blue=0x67bee5,linen=0xffdf95
const colors=[honey,red,teal,purple,blue,0xfd91a6]
export default function mount({canvas,ui,play}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,16/9,.1,100)
 scene.background=new T.Color(0xb4d8dc)
 renderer.setPixelRatio(min(1.55,max(devicePixelRatio,1.22)))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const lamp=new T.DirectionalLight(0xfff3e3,2.21);lamp.position.set(-5,13,8)
 Object.assign(lamp.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:1,far:38})
 lamp.castShadow=true;lamp.shadow.mapSize.set(1536,1536);lamp.shadow.normalBias=.018;lamp.shadow.bias=-.0002
 scene.add(lamp,new T.HemisphereLight(0xfffaff,0xe4effe,1.27))
 let seed=135
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const materials=new Map(),geometries=new Map()
 const surface=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.83}));return materials.get(c)}
 function geo(id,create){if(!geometries.has(id))geometries.set(id,create());return geometries.get(id)}
 function add(parent,obj,x,y,z){obj.position.set(x,y,z);parent.add(obj);return obj}
 function group(parent,x=0,y=0,z=0){return add(parent,new T.Group(),x,y,z)}
 function mesh(p,g,c,x,y,z){const m=add(p,new T.Mesh(g,surface(c)),x,y,z);m.castShadow=m.receiveShadow=true;return m}
 const ballGeo=new T.SphereGeometry(1,12,9)
 function ball(p,c,x,y,z,a,b=a,d=a){const m=mesh(p,ballGeo,c,x,y,z);m.scale.set(a,b,d);return m}
 function stick(p,c,x,y,z,r,h,r2=r){return mesh(p,geo('s'+[r,h,r2],()=>new T.CylinderGeometry(r2,r,h,20)),c,x,y,z)}
 function box(p,c,x,y,z,w,h,d){return mesh(p,geo('b'+[w,h,d],()=>new RoundedBoxGeometry(w,h,d,1,.02)),c,x,y,z)}
 function tube(p,c,pts,r,n,closed=false){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),n,r,6,closed),c,0,0,0)}
 // A raised crossing slides under the crown of the row above.
 function knit(low=false){
   const pts=[[-.5,-.5,-.05],[-.13,-.46,.18],[-.17,-.11,.17],[-.32,.42,-.06],[-.23,.68,-.2],[0,.74,-.19],[.23,.68,-.2],[.32,.42,-.06],[.17,-.11,.17],[.13,-.46,.18],[.5,-.5,-.05]]
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),low?9:16,low?.207:.202,low?5:7)
   const color=[]
   for(let i=0;i<g.attributes.position.count;i++){
     const s=.68+g.attributes.position.getZ(i)*1.34+.075*sin(i*3.1)
     color.push(s,s,s)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(color,3))
   return g
 }
 const knitGeo=knit(),turfGeo=knit(true),wool=new T.MeshStandardMaterial({vertexColors:true,roughness:1})
 // The twist runs along tubular UVs. Scattered fibres catch light at grazing angles.
 wool.defines={USE_UV:''}
 wool.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float ply = 6.283185 * (vUv.x * 2.5 + vUv.y * 3.0);
   float nap = fract(sin(dot(vUv,vec2(12.9898,78.233)))*43758.5453);
   float swale=pow(.5+.5*sin(ply+nap*.24),3.);
   float wisps=sin(ply*6.+nap*1.65);
   diffuseColor.rgb *= .85 + .27*swale + .32*nap + .10*wisps;
   diffuseColor.rgb += vec3(.047,.043,.035)*pow(nap,6.0);
 `)}
 const fixed=[],ground=[],loose=[]
 function stitch(list,c,x,y,z,yaw,pitch,w,h,d=w){
   let mat=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')),V(w,h,d))
   list.push({mat,color:new T.Color(c).multiplyScalar(.82+.31*rand()),pos:V(x,y,z)})
 }
 function batch(list,parent=scene,g=knitGeo){
   let m=new T.InstancedMesh(g,wool,list.length);list.forEach(({mat,color},i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,color)})
   parent.add(m);m.receiveShadow=true;m.castShadow=g===knitGeo;m.frustumCulled=false
   return m
 }
 stick(scene,0x689930,0,-.19,0,9.8,.32)
 scene.fog=new T.Fog(0xb4d8dc,20,36)
 stick(scene,0xbcd8da,0,-.48,0,60,.2)
 for(let i=-52;i<=52;i++)for(let j=-52;j<=52;j++){
   let x=i*.222,z=j*.222
   if(x*x+z*z>94)continue
   let c=[0x78b737,0x82cd47,0x80bf30,0x70b333][Math.floor(rand()*4)]
   const pond=hypot((x-2.6)/2.3,(z-2.1)/1.23)
   if(abs(x-1.2*sin((z-2)*.94))<.63||abs(z-.5-.5*sin(x*.78))<.58||abs(z-3.45-.22*x)<.52||abs(x-4.8)<.54)c=0xffecb1
   if(pond<1.13)c=pond>1?cream:rand()<.07?0xb8f6f4:[0x4dd4e3,0x88dbe6,0x30a7c1][Math.floor(rand()*3)]
   if(abs(x+3.72)<1.9&&abs(z-3.12)<.73)c=0x8a4226
   stitch(ground,c,x,.008+.015*rand(),z,0,-PI/2,.224,.23,.29)
 }
 batch(ground,scene,turfGeo)
 for(let k=0;k<3;k++){
   const pts=Array.from({length:550},(_,i)=>{let a=i/550*TAU,r=9.78+.123*cos(54*a+k*TAU/3);return V(r*sin(a),-.12+.123*sin(54*a+k*TAU/3),r*cos(a))})
   tube(scene,[cream,red,linen][k],pts,.123,970,true)
 }
 // Fine stray fibres along the front cord. A separate sequence keeps scenery deterministic.
 const fibres=[],fibreColors=[]
 let fibreSeed=273
 const fuzz=()=>{fibreSeed=fibreSeed*16807%2147483647;return fibreSeed/2147483647}
 for(let i=0;i<16000;i++){
    const a=-1.65+fuzz()*1.88,k=i%3,phase=54*a+k*TAU/3
    const radial=9.78+.123*cos(phase),height=-.12+.123*sin(phase)
    const tilt=fuzz()*TAU,r=radial+.107*cos(tilt),y=height+.107*sin(tilt)
    const x=r*sin(a),z=r*cos(a),len=.028+fuzz()*.075
    fibres.push(x,y,z,x+len*(sin(a)*cos(tilt)+fuzz()-.5),y+len*(sin(tilt)+fuzz()-.5),z+len*(cos(a)*cos(tilt)+fuzz()-.5))
    const tint=new T.Color([cream,red,linen][k])
    fibreColors.push(...tint.toArray(),...tint.toArray())
 }
 const fleece=new T.BufferGeometry()
 fleece.setAttribute('position',new T.Float32BufferAttribute(fibres,3));fleece.setAttribute('color',new T.Float32BufferAttribute(fibreColors,3))
 scene.add(new T.LineSegments(fleece,new T.LineBasicMaterial({transparent:true,opacity:.25,depthWrite:false,vertexColors:true})))
 function fence(x,z,n,angle,live=false){
   const width=1.08,ex=cos(angle),ez=-sin(angle)
   for(let i=0;i<=n;i++){
     const p=group(scene,x+ex*i*width,0,z+ez*i*width)
     stick(p,linen,0,.53,0,.055,.94);ball(p,colors[i%4],0,1.03,0,.115)
   }
   for(let row=4;row>=0;row--)for(let i=0;i<n*7;i++){
     const c=row%2?cream:[teal,red,0x8fc7da][Math.floor(i/7)%3],d=((row%2?n*7-1-i:i)+.5)*width/7
     stitch(live?loose:fixed,c,x+d*ex,.22+row*.15,z+d*ez,angle,0,.155,.151)
   }
 }
 fence(-6.35,5.68,5,-.21,true);fence(-8,-1.52,4,.97);fence(-8,-1.52,4,.18)
 const fenceCount=loose.length,fenceMesh=batch([...loose].reverse())
 let heroCore,heroDoor,roofGroup,heroWall,heroRoof,blades,heroGroup
 const chimneys=[]
 function house(x,z,r,wall,roof,trim,hero=false,mill=false){
   const H=mill?3.45:1.65,top=mill?1:1.35,root=group(scene,x,0,z)
   const body=group(root),hat=group(root,0,H,0),n=Math.round(TAU*r/.182),rows=Math.round(H/.178)
   const inner=stick(body,new T.Color(wall).multiplyScalar(.32).getHex(),0,H/2,0,r-.11,H,(mill?r-.24:r)-.114),wallList=[],roofList=[]
   for(let j=0;j<rows;j++){
     let R=r-(mill?.24*j/rows:0)
     for(let i=0;i<n;i++){
       const a=TAU*i/n
       let c=wall
       if(mill)c=j%5<2?red:cream
       else if((j===0||j===rows-1)||((j===rows-3||j===1)&&(i%4===0))||((j===rows-2||j===2)&&(i%4===1||i%4===3)))c=hero?purple:cream
       stitch(wallList,c,R*sin(a),.18+j*H/rows,R*cos(a),a,0,TAU*R/n,H/rows,.2)
     }
   }
   let eave=r+(mill?.01:.18),peak=eave*(mill?.25:.52)
   stick(hat,new T.Color(roof).multiplyScalar(.23).getHex(),0,top/2,0,eave-.125,top,peak-.10)
   for(let j=0;j<8;j++){
     let R=eave-(eave-peak)*j/8,cols=Math.round(TAU*R/.185)
     for(let i=0;i<cols;i++){
       const a=TAU*i/cols
       stitch(roofList,mill&&j%4===0?honey:roof,R*sin(a),.06+top*j/8,R*cos(a),a,-Math.atan((eave-peak)/top),TAU*R/cols,hypot(top,eave-peak)/8,.234)
     }
   }
   let wallMesh=batch(wallList.reverse(),body),roofMesh=batch(roofList.reverse(),hat)
   ball(hat,roof,0,top-.025,0,peak,.109,peak)
   for(const s of [-1,1])ball(hat,mill?cream:roof,s*peak*.76,top+.09,.19,.152)
   if(!mill){
     const flue=group(hat,.68*eave,top-.27,-.21)
     stick(flue,roof,0,0,0,.168,.68);stick(flue,cream,0,.35,0,.207,.085);stick(flue,0x6e3640,0,.398,0,.12,.02)
     const clouds=Array.from({length:4},(_,i)=>ball(root,cream,0,0,0,.105))
     chimneys.push({flue,root,clouds})
   }
   const door=group(root,0,0,r+.043)
   box(door,trim,0,.537,0,.625,.78,.154);ball(door,trim,0,.905,0,.313,.303,.078)
   ball(door,hero?purple:linen,0,.858,.076,.211,.211,.042);ball(door,cream,0,.858,.106,.152,.152,.032)
   ball(door,honey,.198,.472,.117,.043);box(door,wood,0,.162,.077,.72,.115,.35)
   for(let sign of [-1,1]){
     const angle=sign*.913,window=group(body,sin(angle)*(r+.052),.819,cos(angle)*(r+.052))
     window.rotation.y=angle
     box(window,hero?purple:cream,0,0,0,.585,.587,.117);box(window,0xffe38d,0,0,.062,.49,.484,.054)
     box(window,hero?purple:cream,0,0,.094,.037,.51,.05);box(window,hero?purple:cream,0,0,.094,.51,.036,.05)
     box(window,trim,0,-.299,.07,.628,.112,.184)
     for(let j=-2;j<=2;j++)ball(window,j%2?0x55ab47:0xff509e,j*.104,-.197,.135,.061)
   }
   if(hero){heroWall=wallMesh;heroRoof=roofMesh;heroCore=inner;heroDoor=door;roofGroup=hat;heroGroup=body
     loose.push(...wallList.slice().reverse(),...roofList.slice().reverse().map(o=>({...o,pos:o.pos.clone().add(V(0,H,0))})))
   }
   if(mill){
      blades=group(root,0,2.95,r+.267)
      stick(blades,wood,0,0,-.287,.11,.7).rotation.x=PI/2;ball(blades,honey,0,0,.079,.165)
      colors.slice(0,4).forEach((c,i)=>{
        const arm=group(blades);arm.rotation.z=i*PI/2
        box(arm,wood,0,.96,0,.046,1.98,.054)
        box(arm,c,.179,1.218,0,.341,1.253,.058)
        box(arm,cream,.172,1.22,.04,.026,1.28,.027)
        for(let i=0;i<=5;i++)box(arm,cream,.174,.6+i*.249,.044,.349,.026,.026)
      })
   }
 }
 const hx=-3.39,hz=.16
 house(hx,hz,1.435,honey,purple,0xd71057,true)
 house(0,-2.41,1.37,red,honey,teal)
 house(3.3,-5.55,1.31,blue,0xcf421b,honey)
 house(4.48,-1.72,1.17,cream,red,teal,false,true)
 function pine(x,z,s){
   stick(scene,wood,x,.39*s,z,.105*s,.67*s)
   for(let k=0;k<2;k++){
     let R=s*(1-.3*k),H=1.52*s
     stick(scene,0x199250,x,(.47+k*.93)*s+H*.5,z,R*.93,H,.04)
     for(let j=0;j<8;j++){
       let r=R*(1-j/8),n=Math.ceil(TAU*r/(.17*s))
       for(let i=0;i<n;i++){
         let a=TAU*i/n
         stitch(fixed,!j?0x7dd740:(rand()<.05?cream:0x0c8845),x+r*sin(a),(.47+k*.93)*s+j*H/8,z+r*cos(a),a,-Math.atan(R/H),TAU*r/n,hypot(R,H)/8,.185*s)
       }
     }
   }
 }
 pine(-7.83,.56,1.03);pine(-1.73,-6.21,.85);pine(6.61,-4.56,.92)
 function flags(x,y,z,x2,y2,z2,n){
    const point=u=>V(x+(x2-x)*u,y+(y2-y)*u-.58*sin(PI*u),z+(z2-z)*u)
    tube(scene,cream,Array.from({length:13},(_,i)=>point(i/12)),.019,23)
    for(let i=1;i<n;i++){
      const p=point(i/n)
      const a=mesh(scene,geo('flag',()=>new T.CylinderGeometry(.008,.253,.398,3)),colors[i%6],p.x,p.y-.19,p.z)
      a.rotation.z=.18*cos(i*2)
    }
 }
 flags(-4,2.8,0,-.39,2.95,-2.25,6);flags(.16,2.95,-2.4,5.05,3.53,-1,8);flags(5,3.53,-1,9.5,2.8,-2,6)
 // Skein and knitting needles at the edge of the table.
 const skein=group(scene,-3.1,-.37,-11.1)
 ball(skein,0xea315b,0,1.41,0,1.45)
 for(let i=0;i<44;i++){
    const a=mesh(skein,geo('wrap',()=>new T.TorusGeometry(1.46,.048,5,40)),i%3?0xfc4267:0xcd1a43,0,1.41,0)
    a.rotation.set(rand()*PI,rand()*PI,rand()*PI)
 }
 for(let i=0;i<2;i++){
   const needle=group(skein,-.8+i*1.45,1.8,1.29);needle.rotation.z=.35-.05*i
   stick(needle,linen,0,0,0,.113,6.41);ball(needle,red,0,3.2,0,.229)
 }
 // Instanced flower petals and sewn-on leaves
 const beads=[]
 function bean(c,x,y,z,w,h,d,angle=0){
    beads.push({mat:new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,0,1),angle),V(w,h,d)),color:new T.Color(c)})
 }
 const clover=0x6bba23
 function flower(x,z,h,c,r){
    bean(0x4fa32e,x,h/2,z,.025,h/2,.023)
    for(let i=0;i<7;i++){let a=i*TAU/7;bean(c,x+r*sin(a),h+r*cos(a),z,r*.46,r*.74,r*.25,-a)}
    bean(0x83411c,x,h,z+.02,r*.67,r*.67,r*.48)
    bean(clover,x+.061,h*.47,z,.042,.11,.043,-.75)
 }
 for(let i=0;i<21;i++)flower(-4.98+rand()*2.25,2.08+rand()*.26,.35+rand()*.35,i%4?honey:cream,.086)
 for(let i=0;i<48;i++)flower(rand()*12-6,rand()*5-4,.18+rand()*.12,colors[i%6],.058)
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){
   let x=-5.32+i*.439,z=2.78+j*.38
   bean(j===0?0x97ca27:j===1?0xf47d1b:0xd92163,x,.164,z,.117,.146,.115)
   for(let k=-1;k<=1;k++)bean(clover,x+k*.077,.293,z,.061,.139,.068,-k*.87)
 }
 for(let i=0;i<17;i++){
   let x=-6.75+i*.58,z=-1+rand()*5
   if(hypot(x-2.6,z-2.1)<2.25)continue
   bean(linen,x,.194,z,.053,.109,.053);bean(red,x,.283,z,.103,.076,.098)
 }
 batch(beads,scene,ballGeo).material=surface(0xffffff)
 batch(fixed)
 const people=[]
 function doll(x,z,i){
    const p=group(scene,x,.1,z),top=colors[i%6],hat=colors[(i+3)%6]
    ball(p,top,0,.287,0,.162,.193,.149);ball(p,0xf8c69d,0,.524,0,.144)
    stick(p,hat,0,.75,0,.168,.28,.009);ball(p,hat,0,.89,0,.038)
    stick(p,hat,0,.61,0,.175,.058)
    stick(p,colors[(i+2)%6],0,.406,0,.156,.066)
    const boots=[]
    for(let s of [-1,1]){
      ball(p,0x32252a,s*.052,.522,.135,.017,.026,.019)
      ball(p,top,s*.155,.304,0,.06,.105,.055).rotation.z=s*.46
      ball(p,linen,s*.192,.237,0,.042)
      boots.push(ball(p,0x573736,s*.07,.071,.01,.066,.078,.096))
    }
    people.push({p,x,z,i,boots})
 }
 doll(-.16,2.17,5);doll(-1.21,.716,2);doll(.64,.03,4);doll(3.45,.13,1);doll(2.72,4.63,3)
 const ducks=[]
 for(let i=0;i<3;i++){
    const p=group(scene,3.25-i*.44,.173,2.5+i*.112)
    ball(p,cream,0,0,0,.171,.093,.116);ball(p,cream,.092,.127,0,.099)
    ball(p,honey,.192,.107,0,.055,.027,.044)
    ball(p,0x342112,.131,.159,.077,.017)
    if(i)p.scale.setScalar(.71)
    ducks.push(p)
 }
 const total=loose.length,wallN=heroWall.count,roofN=heroRoof.count
 const threadMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
 let cord=add(scene,new T.Mesh(new T.BufferGeometry(),threadMaterial),0,0,0)
 cord.castShadow=true
 const plyMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
 const ply=add(scene,new T.Mesh(new T.BufferGeometry(),plyMaterial),0,0,0)
 const grip=ball(scene,teal,0,0,0,.181)
 const folds=[]
 for(let i=0;i<4;i++){
    const pts=Array.from({length:46},(_,j)=>{
      const a=j/45*TAU,r=1.34-i*.164+.138*sin(5*a+i*.25)+.115*cos(3*a)
      return V(r*sin(a),.171+i*.063+.15*sin(4*a+i*.14)+.056*cos(8*a),r*cos(a))
    })
    folds.push(tube(scene,0x921267,pts,.102,93,true))
 }
 const scrap=[]
 for(let i=0;i<26;i++){
   const a=i*TAU/26,pts=Array.from({length:13},(_,k)=>V(.244*cos(k*.68),.064*sin(k*.8),.204*sin(k*1.64)))
   let piece=tube(scene,i%3?purple:honey,pts,.039,25)
   piece.position.set(hx+1.32*cos(a),.184,hz+1.26*sin(a));piece.rotation.y=i*3
   scrap.push(piece)
 }
 const eyes=[V(.27,4.06,12.1),V(-10.07,3.47,11.44),V(-3.84,1.74,7.42),V(-4.2,11.85,17.4)]
 const targets=[V(-.015,.68,-.56),V(-7.48,.92,.76),V(-3.77,1.33,0),V(0,.68,0)]
 let amount=0,mode=0,auto=false,lastFoley=-1,lastStep=-1,drag=null
 ui.innerHTML='<button data-v="0">Street</button><button data-v="1">Fence</button><button data-v="2">Cottage</button><button data-v="3">Village</button><label>Pull yarn <input type=range min=0 max='+total+' step=1 value=0></label><button data-auto>Auto pull</button><button data-clear>Restitch</button><output></output>'
 const buttons=Array.from(ui.querySelectorAll('[data-v]')),slider=ui.querySelector('input'),toggle=ui.querySelector('[data-auto]'),out=ui.querySelector('output')
 function changeView(i){mode=i;buttons.forEach((b,n)=>b.classList.toggle('active',n===i));camera.position.copy(eyes[i]);camera.lookAt(targets[i]);camera.updateMatrixWorld()}
 function stepTo(value,foley=true){
   let current=amount;amount=min(total,max(0,Math.round(value)));slider.value=amount
   if(amount!==current&&foley){
     let now=performance.now()*.001
     if(now-lastFoley>.88){lastFoley=now;play('thread',.88,rand()*9,.9)}
   }
   out.textContent=(amount===total?'Undone':amount<fenceCount?'Fence':amount<fenceCount+wallN?'Walls':'Roof')+' · '+amount+' / '+total
 }
 function autoplay(on){auto=on;toggle.textContent=auto?'Stop pull':'Auto pull';toggle.classList.toggle('active',auto)}
 function preset(i){autoplay(false);changeView(i);stepTo(i?Math.floor(total*.783):0,false)}
 buttons.forEach((b,i)=>b.onclick=()=>changeView(i))
 slider.oninput=()=>{autoplay(false);stepTo(+slider.value)}
 toggle.onclick=()=>{if(amount===total)stepTo(0,false);if(!auto)changeView(1);autoplay(!auto)}
 ui.querySelector('[data-clear]').onclick=()=>preset(0)
 canvas.style.cursor='grab'
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';autoplay(false);drag={x:e.clientX,start:amount};if(mode===0)changeView(1)}
 canvas.onpointermove=e=>{if(!drag)return;stepTo(drag.start+(drag.x-e.clientX)*total/(canvas.clientWidth*.75))}
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;canvas.style.cursor='grab'}
 function unravel(){
   if(lastStep===amount)return
   lastStep=amount
   const n=min(fenceCount,amount),m=min(wallN,max(0,amount-fenceCount)),l=max(0,amount-fenceCount-wallN)
   fenceMesh.count=fenceCount-n;heroWall.count=wallN-m;heroRoof.count=roofN-l
   const collapse=m/wallN,crush=l/roofN
   heroGroup.position.y=-1.65*collapse;heroGroup.visible=collapse<1
   roofGroup.position.y=1.65*(1-collapse)+.092*collapse
   roofGroup.scale.set(1-.38*crush,1-.9*crush,1-.38*crush)
   roofGroup.rotation.z=sin(collapse*PI)*.125+.087*collapse
   roofGroup.visible=crush<1
   folds.forEach((fold,i)=>{
     fold.visible=collapse>.67&&crush<1-i*.13
     const scale=ease((collapse-.67)*3.1)
     fold.position.set(hx,scale*.15,hz)
     fold.scale.set(1-crush*.3,scale,1-crush*.3)
   })
   heroDoor.rotation.x=-ease((collapse-.21)*1.4)*1.45;heroDoor.rotation.z=-collapse*.61
   heroDoor.position.y=.21*collapse
   scrap.forEach((s,i)=>s.visible=i/26<collapse*.52+crush*.48)
   const anchor=loose[min(amount,total-1)].pos.clone()
   if(m||l||n===fenceCount){
     if(l){anchor.y=.09+(anchor.y-1.65)*roofGroup.scale.y;anchor.x*=roofGroup.scale.x;anchor.z*=roofGroup.scale.z}
     else anchor.y=max(.21,anchor.y-1.65*collapse)
     anchor.add(V(hx,0,hz))
   }
   // Link each active stitch to the loose end at the table's edge.
   const pulled=ease(amount/total)
   const tip=V(-10.58-3.57*pulled,-.208,2.10+.39*pulled)
   grip.position.copy(tip)
   const arm=anchor.clone().lerp(V(-7.9,.25,3.14),.35);arm.y=max(.47,anchor.y+.31)
   const curve=new T.CatmullRomCurve3([
     anchor,arm,V(-7.75,.25,3.45),V(-9.22,.18,3.32),
     V(-9.53,.055,3.29),V(-9.74,-.291,3.24),V(-10.65,-.288,3.36),
     V(-11.11,-.29,3.04),V(-10.78,-.294,2.68),V(-10.18,-.29,2.67),
     V(-10.01,-.28,2.32),V(-10.34,-.27,2.07),tip])
   const pts=Array.from({length:122},(_,i)=>{
     let p=curve.getPoint(i/121)
     p.y+=(i<44?.034:.009)*sin(i*1.46);p.z+=.035*cos(i*1.64);return p
   })
   const knot=.035+.136*(1-amount%7/7)
   for(let i=15;i>=0;i--){
      const a=TAU*i/15
      pts.unshift(anchor.clone().add(V(sin(a)*knot-knot*.2,(1-cos(a))*knot*1.45,.28*knot*a)))
   }
   // Counterphase strands coil about the paid-out yarn's centerline.
   const curveAxis=new T.CatmullRomCurve3(pts)
   const frames=curveAxis.computeFrenetFrames(228,false)
   const along=curveAxis.getSpacedPoints(228)
   function twist(sign){
     const path=along.map((v,i)=>{
       const phi=i*.98
       return v.clone().addScaledVector(frames.normals[i],sign*.022*sin(phi)).addScaledVector(frames.binormals[i],sign*.022*cos(phi))
     })
     return new T.TubeGeometry(new T.CatmullRomCurve3(path),228,.031,6)
   }
   const g=twist(1),second=twist(-1),cs=[]
   for(let i=0;i<g.attributes.position.count;i++){
     const index=max(0,amount-Math.round(i/1599*amount))
     cs.push(...loose[min(total-1,index)].color.toArray())
   }
   g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
   second.setAttribute('color',new T.Float32BufferAttribute(cs.map(c=>c*.66),3))
   ply.geometry.dispose();ply.geometry=second
   cord.geometry.dispose();cord.geometry=g
 }
 let winding=0,lastRender=""
 function update(dt,t){
   if(auto&&dt){winding+=dt*total/8;let steps=Math.floor(winding);winding-=steps;stepTo(amount+steps);if(amount===total)autoplay(false)}
   const key=[amount,mode,t,canvas.width,canvas.height,scene.overrideMaterial?.uuid].join("|")
   if(key===lastRender)return
   lastRender=key
   unravel()
   blades.rotation.z=.31+t*.59
   for(let {p,x,z,i,boots} of people){
     p.position.x=x+sin(t*.61+i)*.33;p.position.y=.104+abs(sin(t*4+i))*.029
     p.rotation.y=.75*cos(t*.61+i)
     boots[0].position.z=.063*sin(t*4+i);boots[1].position.z=-boots[0].position.z
   }
   ducks.forEach((p,i)=>{p.position.x=3.25-i*.44+sin(t*.47)*.48;p.position.y=.193+sin(t*2+i)*.028})
   chimneys.forEach(({flue,root,clouds},j)=>clouds.forEach((p,i)=>{
     let q=(i*.25+t*.19+j*.06)%1;p.visible=j!==0||amount<fenceCount
     p.position.set(flue.position.x+q*q*.82,3.17+q*2.1,flue.position.z)
     p.scale.setScalar(.038+sin(q*PI)*.062)
   }))
   renderer.render(scene,camera)
 }
 preset(0)
 return {renderer,scene,camera,preset,update,resize(w,h){if(w>0&&h>0&&(Math.floor(w*renderer.getPixelRatio())!==canvas.width||Math.floor(h*renderer.getPixelRatio())!==canvas.height)){renderer.setSize(w,h,false);lastRender=""};camera.aspect=w/h;camera.updateProjectionMatrix()},
 dispose(){canvas.onpointerdown=canvas.onpointermove=canvas.onpointercancel=canvas.onpointerup=null
   const items=new Set()
   scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)items.add(o.geometry);if(o.material)items.add(o.material)})
   items.forEach(m=>m.dispose());lamp.shadow.dispose();renderer.dispose()
 }}
}
