import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export default function mount({canvas,ui,play}) {
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,16/9,.1,110)
 const {sin,cos,PI,abs,max,min}=Math,V=T.Vector3,clamp=T.MathUtils.clamp
 let seed=6543
 function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const pick=a=>a[Math.floor(rnd()*a.length)],sides=[-1,1],cream=0xffeed1,white=0xf8f8f2,gold=0xfab335,green=0x07684a,ink=0x152535,red=0xeb283b
 scene.background=new T.Color(0x8cc6ef);scene.fog=new T.FogExp2(0xffefce,.013)
 const sun=new T.DirectionalLight(0xffefd8,2.02);sun.position.set(3,9,5)
 scene.add(new T.HemisphereLight(0xfff9f0,0xffe3cd,2.17),sun)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,9,7),ico=new T.IcosahedronGeometry(1,0),cy=new T.CylinderGeometry(1,1,1,10)
 const obj=new T.Object3D(),v=new V(),col=new T.Color(),nrm=new T.Matrix3()
 let xyz=[],normal=[],color=[],idx=[]
 function finish(name,material=mat){
  let g=new T.BufferGeometry()
  for(let [key,arr] of Object.entries({position:xyz,normal,color}))g.setAttribute(key,new T.Float32BufferAttribute(arr,3))
  g.setIndex(idx);xyz=[];normal=[];color=[];idx=[]
  const mesh=new T.Mesh(g,material);mesh.name=name;return mesh
 }
 function add(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,q){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz)
  if(q)obj.quaternion.copy(q)
  obj.updateMatrix();nrm.getNormalMatrix(obj.matrix);col.set(c)
  let {position:p,normal:n}=g.attributes,base=xyz.length/3
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(obj.matrix);xyz.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,i).applyNormalMatrix(nrm);normal.push(v.x,v.y,v.z);color.push(col.r,col.g,col.b)
  }
  if(g.index)for(let i of g.index.array)idx.push(i+base)
  else for(let i=0;i<p.count;i++)idx.push(i+base)
 }
 const box=(...a)=>add(cube,...a),ball=(...a)=>add(sphere,...a)
 function rod(c,a,b,r=.035){
  let A=new V(...a),B=new V(...b),u=B.clone().sub(A),m=A.lerp(B,.5),len=u.length()
  add(cy,c,m.x,m.y,m.z,r,len,r,0,0,0,new T.Quaternion().setFromUnitVectors(new V(0,1,0),u.normalize()))
 }
 function quad(c,a,b,d,e){
  const n=new V(...b).sub(new V(...a)).cross(new V(...d).sub(new V(...a))).normalize(),i=xyz.length/3
  col.set(c)
  for(const p of [a,b,d,e]){xyz.push(...p);normal.push(n.x,n.y,n.z);color.push(col.r,col.g,col.b)}
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function person(x,y,z,driver=false,hat=true){
  const shirt=driver?0x24497b:hat?red:pick([green,red,gold,ink,0x2489bc]),skin=0xc58259
  const rower=hat&&!driver,dir=x>0?-1:1,facing=driver?-1:1
  const hair=Math.cos(x+z)>0?0x4d2819:0x231b21
  const step=hat?.046:.17*sin(z*8)
  // Keep the two wrists on the shaft even when the guide mirrors to the other bank.
  const oar=t=>[x+dir*(-.24+1.51*t),y+1.279-1.793*t,z+.239+.796*t]
  if(rower){
   rod(0x72401f,oar(-.06),oar(1.067),.038)
   rod(0xdeac55,oar(.19),oar(.276),.041)
   rod(0x794221,oar(.862),oar(1.116),.082)
  }
  for(let s of sides){
   if(!driver){
    const knee=[x+s*.103,y+.413,z+.056+s*step*.49]
    rod(ink,[x+s*.094,y+.806,z],knee,.103)
    rod(ink,knee,[x+s*.142,y+.072,z+s*step],.083)
    ball(0x342623,x+s*.142,y+.069,z+s*step+.056,.1,.073,.179)
   }
   const elbow=[x+s*(hat?.284:.242),y+(rower?1.038:.991),z+(driver?-.04:rower?.108:-s*step*.69)]
   const grip=rower?oar(s===dir?.252:.037):[x+s*.231,y+(driver?.97:.732),z+(driver?-.4:.04-s*step)]
   rod(shirt,[x+s*.156,y+1.234,z],elbow,.074)
   rod(skin,elbow,grip,.057)
   ball(skin,...grip,.075,.082,.073)
   ball(ink,x+s*.057,y+1.508,z+.16*facing,.015,.021,.016)
  }
  for(let i=0;i<7;i++)add(cy,hat&&i%2?cream:shirt,x,y+.8+i*.086,z,.193+.033*sin(i*.43),.09,.145)
  add(cy,ink,x,y+.746,z,.193,.059,.15)
  add(cy,skin,x,y+1.346,z,.084,.164,.084)
  ball(skin,x,y+1.49,z,.17,.2,.17);ball(hair,x,y+1.57,z-.044*facing,.177,.165,.155)
  if(!hat&&sin(z*3)>.15)ball(hair,x,y+1.391,z-.128,.168,.283,.094)
  if(hat){
   add(cy,0xffdc8c,x,y+1.675,z,.302,.048,.302);add(cy,0xffd17a,x,y+1.762,z,.183,.157,.183);add(cy,red,x,y+1.73,z,.19,.052,.19)
   box(red,x,y+1.32,z+.14,.065,.34,.045,0,0,.16)
  }
 }
 const boat=new T.Group();scene.add(boat)
 const curves=[[-2.8,.018,.98],[-2.61,.315,.92],[-2.29,.579,.86],[-1.83,.798,.82],[-1.25,.921,.78],[-.45,1,.742],[.56,1,.724],[1.5,.977,.702],[2.44,.91,.678]]
 const woods=[0x782c1c,0x984226,0x80331e,0xac5329,0x8a3420]
 for(let i=1;i<curves.length;i++){
  let [z0,w0,h0]=curves[i-1],[z,w,h]=curves[i]
  for(let s of sides){
   for(let j=0;j<8;j++){
    let p=(z,w,h,a)=>[s*w*(.68+.32*a**.48),-.17+a*(h+.17),z]
    quad(j===2?cream:j<2?ink:woods[i%3],p(z0,w0,h0,j/8),p(z,w,h,j/8),p(z,w,h,(j+1)/8),p(z0,w0,h0,(j+1)/8))
   }
   rod(white,[s*w0,h0,z0],[s*w,h,z],.034)
   for(let j=0;j<11;j++){
    let p=(z,w,h,a)=>[s*w*a/11,h,z]
    quad(pick(woods),p(z0,w0,h0,j),p(z,w,h,j),p(z,w,h,j+1),p(z0,w0,h0,j+1))
    if(j)rod(0xe6a978,p(z0,w0,h0,j),p(z,w,h,j),.005)
   }
  }
 }
 box(0x793121,0,.352,2.435,1.765,.634,.043)
 box(white,0,.138,2.47,1.74,.049,.045);box(white,0,.679,2.47,1.85,.042,.04)
 box(0x48281f,0,.788,-.23,1.6,.18,2.08);box(0x783119,0,.95,-1.16,1.48,.38,.12)
 for(const s of sides){
  for(let i=0;i<5;i++){
   const c=i%2?cream:0x05b9a2,px=s*(.1+.156*i)
   add(new RoundedBoxGeometry(.158,.152,1.13,2,.055),c,px,.801,1.535)
   add(new RoundedBoxGeometry(.16,.44,.164,1,.04),c,px,1,.386,1,1,1,.16)
   add(new RoundedBoxGeometry(.16,.145,.55,1,.04),c,px,.9,.083)
  }
  add(new RoundedBoxGeometry(.8,.1,.23,2,.044),cream,s*.415,1.215,.404)
  rod(white,[s*.82,.789,.8],[s*.776,.836,-1.24],.025)
  rod(white,[s*.78,.82,-1.18],[s*.667,1.34,-1.31],.022)
  rod(white,[s*.667,1.34,-1.31],[0,1.406,-1.49],.024)
  add(cy,white,s*.51,.157,2.48,.09,.16,.09,PI/2);add(cy,ink,s*.51,.157,2.57,.056,.018,.056,PI/2)
  add(cy,gold,s*.184,1.005,-1.07,.077,.04,.077,PI/2);add(cy,cream,s*.184,1.005,-1.045,.063,.012,.063,PI/2)
 }
 person(-.375,.01,-.295,true)
 for(let s of sides){
  rod(cream,[s*.792,.866,-1.11],[s*.823,.971,-.512],.028)
  rod(white,[s*.864,.768,1.94],[s*.89,.793,.84],.018)
  for(let z of [.81,1.41,1.94])rod(white,[s*.87,.69,z],[s*.865,.78,z],.023)
  add(cy,gold,s*.888,.725,2.18,.052,.058,.053)
  box(0x391e14,s*.696,.482,2.47,.145,.041,.025)
  add(cy,white,s*.705,.264,2.47,.041,.049,.041,PI/2)
  add(cy,ink,s*.705,.264,2.5,.024,.017,.024,PI/2)
 }
 add(new T.TorusGeometry(.187,.018,7,16),white,-.37,1.013,-.862,1,1,1,-.34)
 rod(gold,[0,.67,2.256],[0,1.16,2.256],.015)
 for(let i=0;i<3;i++)box([green,cream,red][i],.04+i*.08,1.054,2.256,.081,.18,.014)
 boat.add(finish('Laguna · mahogany runabout',new T.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x333333,side:T.DoubleSide})))
 for(let s of sides)quad(0xa7e6fa,[0,.82,-1.38],[s*.78,.82,-1.18],[s*.667,1.34,-1.31],[0,1.406,-1.49])
 boat.add(finish('Bow windscreen',new T.MeshPhongMaterial({color:0xa8deec,transparent:true,opacity:.38,depthWrite:false,shininess:68,side:T.DoubleSide})))
 const name=document.createElement('canvas');name.width=512;name.height=88
 const pen=name.getContext('2d');pen.fillStyle='#ffe4a2';pen.font='bold 71px Georgia';pen.textAlign='center';pen.fillText('L A G U N A',256,71)
 let label=new T.Mesh(new T.PlaneGeometry(1.18,.214),new T.MeshBasicMaterial({map:new T.CanvasTexture(name),transparent:true}))
 label.position.set(0,.481,2.466);boat.add(label)
 // Build an entire two-bank street in sections. Vertical masonry is darker at the water line.
 const segments=[],palette=[0xd95c30,0xffad47,0xe7906a,0xffc063,0xc74628,0xf8bc89,0xf09445,0xc06447,0xffda90]
 const bend=z=>3.3*sin(z*PI/45)-2.15*sin(z*PI/30),center=d=>bend(-d)
 const brick=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 brick.onBeforeCompile=(shader)=>{
   shader.vertexShader='varying vec3 streetPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n streetPos=position;')
   shader.fragmentShader='varying vec3 streetPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p=streetPos;
     float light=.56+.44*smoothstep(-.04,3.4,p.y);
     float direction=.83+.17*smoothstep(.22,.56,p.x*.34+p.y*.31);
     float base=1.-smoothstep(1.12,4.25,p.y);
     float dust=fract(sin(dot(floor(p.yz*10.),vec2(6.821,12.6)))*2737.);
     float rough=fract(sin(dot(floor(p.yz*44.),vec2(8.62,2.11)))*8672.);
     vec2 mortar=fract(vec2(p.z*2.+.5*mod(floor(p.y*4.),2.),p.y*4.));
     float bright=(1.-smoothstep(.02,.072,min(mortar.x,mortar.y)))*base*step(4.,abs(p.x));
     float course=fract(sin(dot(floor(vec2(p.z*2.+.5*mod(floor(p.y*4.),2.),p.y*4.)),vec2(53.13,9.24)))*7554.);
     float weather=.86+.052*sin(p.y*5.1+sin(8.17*p.z))+.043*sin(p.z*21.+p.y*3.6)+.05*sin(p.z+p.y*4.);
     float soot=(1.-smoothstep(.04,.88,fract(p.y/3.01-.12)))*smoothstep(2.9,3.1,p.y);
     diffuseColor.rgb*=mix(weather,1.,dot(diffuseColor.rgb,vec3(.25)))*(.93+.12*course*base)*(1.-soot*.052);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.65,.51),bright*.26);
     diffuseColor.rgb*=light*direction*(.913+.088*dust+.092*rough);
     diffuseColor.rgb*=mix(vec3(.5,.635,.355),vec3(1.),smoothstep(.16,.61,p.y+.118*course));
   `)
 }
 function buildPalazzo(x,z,side,floors,hue,shutter,style,quay) {
  const X=d=>x-side*d,wall=(d,y,t,w,h,l,c)=>box(c,X(d),y,z+t,w,h,l)
  let H=3.25+floors*3.01
  wall(-2.5,H/2,0,5,H,10,hue)
  wall(.04,3.29,0,.3,.16,9.99,cream)
  wall(.015,3.15,0,.135,.127,9.99,0x854832)
  wall(.045,H-.096,0,.24,.22,10.01,cream)
  wall(.113,H+.08,0,.54,.14,10,0x8e4230)
  for(let j=-9;j<=9;j++)wall(.145,H-.34,j*.51,.26,.26,.15,cream)
  wall(.12,H-.22,0,.23,.18,9.99,0xf6c997)
  box(0xbb5935,X(-2.2),H+.47,z,5.43,.23,10,0,0,-side*.145)
  wall(-1.2,H+1.1,1,.63,2,.57,hue);wall(-1.2,H+2.1,1,.81,.21,.8,0x9d4430)
  const arched=(d,y,t,w,h,c)=>{
   wall(d,y-h*.5,t,.115,h,w,c)
   add(cy,c,X(d),y,z+t,w*.5,.116,w*.5,0,0,PI/2)
  }
  for(let k=-1;k<=1;k++){
   let t=k*3.07
   if(k===0||quay){
    arched(.074,2.29,t,1.85,2.05,cream);arched(.102,2.29,t,1.5,2.14,0x4b2a22)
    for(let s of sides){
     wall(.173,1.46,t+s*.346,.045,1.66,.62,0x653725)
     for(let j=0;j<2;j++){wall(.206,1.08+j*.76,t+s*.34,.04,.68,.51,0x9d5e3a);wall(.232,1.08+j*.76,t+s*.34,.023,.58,.42,0x54251a)}
     wall(.244,1.62,t+s*.104,.08,.13,.08,gold)
    }
    wall(.216,1.58,t,.07,.064,.07,gold)
   }else{
    wall(.076,1.953,t,.125,1.405,1.27,cream)
    wall(.146,1.96,t,.066,1.17,1.049,ink);wall(.187,1.96,t,.06,1.2,.06,cream)
   }
   if(quay){
    for(let n of [-1,1])rod(0x534133,[X(.25),2.16,z+t+n*1.21],[X(1.57),2.65,z+t+n*1.21],.026)
    for(let j=-4;j<=4;j++){
     let c=j%2===0?[red,green,0xe79817,0x1d65a4][style]:cream
     box(c,X(.84),2.94,z+t+j*.298,1.723,.061,.301,0,0,side*.32)
     wall(1.632,2.566,t+j*.298,.04,.216,.303,c)
    }
   }
   for(let f=0;f<floors;f++){
    let y=4.909+f*3.01,c=pick([0x123343,0x163e52,0x1f4656,0x1a3645])
    if(style===2 || (f===0&&k===0)){
     arched(.059,y+.469,t,1.442,1.577,cream);arched(.096,y+.466,t,1.13,1.44,c)
    }else{
     wall(.046,y,t,.133,2.02,1.423,cream);wall(.13,y,t,.065,1.8,1.185,c)
    }
    wall(.174,y,t,.064,1.885,.054,cream);wall(.17,y+.42,t,.065,.067,1.19,cream)
    wall(.186,y-1.047,t,.434,.133,1.659,cream)
    wall(.057,y-1.197,t,.101,.13,1.57,0x8f4735)
    if(style!==2)for(let s of sides){
     wall(.14,y,t+s*.938,.126,1.958,.48,shutter)
     wall(.215,y-.003,t+s*.938,.04,1.7,.351,0x0c4937)
     for(let a of [-1,1])wall(.244,y+a*.65,t+s*.938,.035,.066,.41,shutter)
    }
    if(f===0&&k===0){
     wall(.4,y-1.017,t,.906,.176,2.321,cream)
     wall(.814,y-.184,t,.12,.122,2.33,cream)
     for(let j=-4;j<=4;j++){
      wall(.81,y-.613,t+j*.266,.085,.799,.1,cream)
      add(cy,cream,X(.812),y-.78,z+t+j*.266,.067,.28,.093)
     }
     for(let a of [-1,1])wall(.3,y-1.218,t+a*.93,.43,.366,.149,cream)
     for(let s of sides)wall(.45,y-.206,t+1.12*s,.82,.13,.1,cream)
    }else if(rnd()<.38){
     wall(.319,y-.887,t,.31,.218,1.29,0x99392a)
     for(let j=0;j<10;j++)add(ico,j%2?pick([0xff1054,0xe91453,0xff75ac,0xef451f]):green,X(.411),y-.735+rnd()*.17,z+t+rnd()*1.2-.6,.16,.16,.159)
    }
   }
  }
  if(style===2)for(let i=0;i<H/.47;i++)wall(.077,i*.47+.216,4.816,.17,.42,.34+(i%2)*.21,cream)
  if(quay){
   let u=side*7.84
   add(cy,ink,u,2.086,z+4,.055,3.32,.055)
   add(cy,0xffdf92,u,3.95,z+4,.178,.444,.178)
   add(new T.ConeGeometry(.32,.216,6),ink,u,4.27,z+4)
   for(let j=0;j<2;j++)person(u+side*.72,.675,z-1.26+j*1.82,false,false)
   for(let j=0;j<10;j++)wall(1.54,.719,j-4.5,2.43,.013,.014,0x9f7b6e)
   for(let a of [-1,1]){
    let k=u+side*.63,t=z+3.48*a
    add(cy,0xaf5d3a,k,.95,t,.261,.47,.261)
    add(cy,0xe5844c,k,1.17,t,.301,.12,.301)
    for(let j=0;j<18;j++)add(ico,j%4?0x267348:0xe62c66,k+.26*sin(j*2),1.31+.51*Math.cos(j*.35)**2,t+.24*cos(j*2),.17,.19,.137)
   }
  } else if(style===1||style===3){
   for(let j=0;j<89;j++){
    let t=j/89,k=z-4.52+t*1.71+.5*sin(j*4),y=3.73-2.16*t+.49*cos(j*2.15)
    add(ico,j%4?pick([0xff337d,0xec2096,0x9a106b,0xff6dad]):0x227345,X(.34+.14*sin(4.87*j)),y,k,.139,.178,.125)
   }
  }
 }
 function pole(x,z,c){
  let y=3.84
  // Adjacent helical bands share edges, avoiding coincident surfaces in motion.
  function point(t,h){return [x+.135*cos(t),clamp(t*.129+h,-.15,y),z+.135*sin(t)]}
  for(let j=-5;j<61;j++){
   let a=j*PI/6,b=a+PI/6
   for(let k=0;k<2;k++){
    const h=k*PI*.129,k2=h+PI*.129
    quad(k?white:c,point(a,h),point(b,h),point(b,k2),point(a,k2))
   }
  }
  add(cy,gold,x,y,z,.158,.32,.158);ball(gold,x,y+.233,z,.198,.198,.198)
 }
 function gondola(x,z){
  let curve=t=>[.67*sin(t*PI),.45+.8*(2*t-1)**4,z+6.3*(t-.5)]
  for(let i=0;i<13;i++){
   let [w,h,a]=curve(i/13),[v,k,b]=curve((i+1)/13)
   for(let s of sides){
    quad(ink,[x+s*w,h,a],[x+s*v,k,b],[x+s*v*.72,-.14,b],[x+s*w*.72,-.14,a])
    rod(gold,[x+s*w,h,a],[x+s*v,k,b],.031)
   }
   quad(0x222737,[x-w,h,a],[x-v,k,b],[x+v,k,b],[x+w,h,a])
  }
  box(0xa51c32,x,.56,z-.5,.941,.24,1.61)
  box(0xc82b51,x,.831,z-.967,.957,.574,.133)
  rod(white,[x,.75,z+3.14],[x,1.63,z+3.14],.054)
  person(x,.535,z+1.34)
 }
 function bridge(z){
  // A voussoir arch with raised parapet and full depth soffit.
  let top=x=>5.95-.03*x*x,bottom=x=>5.037*Math.sqrt(max(0,1-(x/6.88)**2))
  for(let i=-20;i<20;i++){
   const a=i*.4,b=a+.4,c=i%2?0xdcb584:0xe5c399
   for(let s of sides){
    let f=z+s*1.31
    quad(c,[a,bottom(a),f],[b,bottom(b),f],[b,top(b),f],[a,top(a),f])
    rod(cream,[a,bottom(a),f],[b,bottom(b),f],.169)
    rod(cream,[a,top(a),f],[b,top(b),f],.107)
    rod(cream,[a,top(a)+.93,f],[b,top(b)+.93,f],.082)
    box(cream,a,top(a)+.46,f,.138,.921,.16)
   }
   quad(0x956c54,[a,bottom(a),z-1.31],[b,bottom(b),z-1.31],[b,bottom(b),z+1.31],[a,bottom(a),z+1.31])
  }
  for(let x of [-4.7,-3.4,2.14,3.71])person(x,top(x),z+1,false,false)
 }
 function laundry(z){
  const Y=x=>6.62+.011*x*x
  for(let i=-6;i<=6;i++)rod(ink,[i*1.6,Y(i*1.6),z],[(i+1)*1.6,Y((i+1)*1.6),z],.018)
  for(let k=-4;k<=4;k++){
   let x=k*1.74,y=Y(x),c=pick([red,green,0x1e8ed9,0xe24689,0x7839c1,0xf0bd26])
   if(k%2===0||rnd()<.6){
    box(c,x,y-.53,z,.814,1.094,.039)
    for(let s of sides)box(c,x+s*.46,y-.168,z,.486,.351,.046,0,0,-s*.48)
   }else for(let i=0;i<8;i++)box(i%2?c:cream,x,y-.167*i-.098,z+.08*sin(i*.55),1.13,.176,.05)
  }
 }
 function tower(x,z){
  box(0xbb4d32,x,8,z,3.463,16,3.463)
  box(cream,x,17,z,3.778,2.5,3.778)
  for(let s of sides)for(let i=-1;i<=1;i++){
   box(ink,x+i*.937,17,z+1.91*s,.67,1.723,.067)
   box(ink,x+1.91*s,17,z+i*.937,.067,1.723,.67)
  }
  box(cream,x,18.33,z,4.2,.3,4.2)
  add(new T.ConeGeometry(2.873,6.1,4),0x49b897,x,21.46,z,1,1,1,0,PI*.25)
  ball(gold,x,24.66,z,.25,.25,.25)
 }
 for(let i=0;i<9;i++){
  let z=-20*i
  for(let s of sides)for(let j=0;j<2;j++){
   let p=z+5-10*j,q=s===1?i%3===0:i%4===3
   buildPalazzo(s*(q?10.14:7.79),p,s,pick([2,2,3]),pick(palette),pick([green,green,0x552c21]),i===0&&s===1?0:Math.floor(rnd()*4),q)
   box(0xb49979,s*9.213,.233,p,3.644,.88,10)
   box(0xe6c9a4,s*9.224,.665,p,3.77,.11,10)
   box(0x5d6137,s*7.409,.073,p,.16,.17,10)
   pole(s*6.63,p-3,pick([red,green,0x084798]))
   if((i+j+(s+1)/2)%3===2)gondola(s*5.96,p+.4)
  }
  if(i%2===0)laundry(z-(i?8:13))
  if(i%3===1)bridge(z-8)
  if(i===2||i===5)tower(i===2?-8.43:13.3,i===2?z-14:z+7)
  if(i===4||i===7){
   // Return facades at the outside of the bend, seen between the nearer cornices.
   for(let j=0;j<3;j++)buildPalazzo((i===4?-1:1)*(13.3+j*3),z-6.1,i===4?-1:1,2,[0xed9252,0xdd6f42,0xe29e6f][j],green,0,false)
  }
  for(let j=0;j<xyz.length;j+=3){let s=xyz[j+2],a=Math.floor(s/10)*10;xyz[j]+=T.MathUtils.lerp(bend(a),bend(a+10),(s-a)/10)}
  const street=finish('Canal block '+(i+1),brick)
  segments.push({street,z});scene.add(street)
 }
 const mirror=new T.WebGLRenderTarget(640,360),mc=camera.clone()
 const waterMat=new T.ShaderMaterial({
  uniforms:{reflection:{value:mirror.texture},clock:{value:0},stern:{value:new T.Vector3()},motion:{value:1}},
  vertexShader:`varying vec3 world;varying vec4 clip;void main(){world=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=clip;}`,
  fragmentShader:`uniform sampler2D reflection;uniform float clock,motion;uniform vec3 stern;
  varying vec3 world;varying vec4 clip;
  float rand(vec2 q){vec3 v=fract(vec3(q.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
  float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);}
  void main(){
   vec2 st=clip.xy/clip.w*.5+.5;vec2 p=world.xz*vec2(1.51,2.51);
   float rip=noise(p+vec2(clock,-clock))+.53*noise(p*2.5-clock)+.19*noise(p*5.+clock*2.)-.86;
   float ripple2=noise(p.yx*.8+clock)+.45*noise(p.yx*3.+clock*2.)-.72;
   vec2 uv=vec2(st.x,1.-st.y)+vec2(rip*.015,ripple2*.029)*clamp(13./clip.w,.1,1.);
   vec3 refl=texture2D(reflection,uv).rgb;
   float fres=clamp(.75-(cameraPosition.y/clip.w)*.72,.18,.64);
   vec3 c=mix(vec3(.008,.341,.312)+vec3(.04,.062,.064)*rip,refl,fres);
   c*=.81+.23*noise(p*.17+clock*.08);
   c*=1.-.23*smoothstep(.19,.64,ripple2);
   float d=world.z-stern.z;float x=abs(world.x-stern.x+d*stern.y);
   float wave=noise(vec2(x*6.,d*4.-clock*11.))+.44*noise(vec2(x*16.,d*12.-clock*24.));
   float foam=1.-smoothstep(.19,1.68,abs(x-.45)-.112*d+.53*rip);
   foam*=smoothstep(1.66,2.59,d);foam+=.67*(1.-smoothstep(.04,.38,abs(x-(1.+.32*d))+.11*rip))*smoothstep(-1.2,.45,d);
   float edge=abs(world.x-3.3*sin(world.z*.069813)+2.15*sin(world.z*.10472));
   c*=1.-.49*smoothstep(3.7,7.4,edge); c*=1.-.33*smoothstep(1.4,7.,world.x);
   c*=.63+.37*smoothstep(1.1,4.1,abs(mod(world.z+58.,60.)-30.)+.28*rip);
   c=mix(c,vec3(.82,1.,.997),smoothstep(.29,.89,foam*wave)*motion);
   c+=vec3(.6,.8,.8)*smoothstep(.627,.713,rip)+vec3(.5,.61,.61)*smoothstep(7.25,7.42,edge+rip*.24);
   c=mix(c,vec3(.44,.472,.43),smoothstep(33.,81.,clip.w));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 })
 let sea=new T.Mesh(new T.PlaneGeometry(70,180),waterMat)
 sea.rotation.x=-PI/2;scene.add(sea)
 const lanes=[0,2.57,-2,-3.05,1.67,3.05,-2.48,2.96,0,-2.89,1.98,0]
 const gates=lanes.map((lane,i)=>{
  let distance=15+41*i,x=center(distance)+lane
  const mesh=new T.Group()
  const hoop=new T.Mesh(new T.TorusGeometry(2.44,.055,8,72),new T.MeshBasicMaterial({color:0xffce57,transparent:true,opacity:.76}))
  const halo=new T.Mesh(new T.PlaneGeometry(7.8,7.8),new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;void main(){float r=length(v-.5)*7.8;float a=.36*exp(-abs(r-2.44)*1.65)+.31*(1.-smoothstep(.5,3.32,r));gl_FragColor=vec4(1.,.52,.066,a);}`
  }))
  mesh.add(hoop,halo)
  for(let s of sides)box(0xffd970,s*.416,-.42,0,.197,1.369,.101,0,0,s*.749)
  mesh.add(finish('Gate direction chevron',new T.MeshBasicMaterial({vertexColors:true})))
  mesh.position.set(x,1.697,-distance);scene.add(mesh)
  return {mesh,x,distance,lane}
 })
 const spray=new T.InstancedMesh(ico,new T.MeshBasicMaterial({color:0xebffff,transparent:true,opacity:.72}),150)
 spray.frustumCulled=false;scene.add(spray)
 const spark=new T.InstancedMesh(ico,new T.MeshBasicMaterial({color:0xffd245}),94)
 spark.frustumCulled=false;scene.add(spark)
 const birds=new T.Group()
 for(let i=0;i<13;i++){
  let x=rnd()*19-9.5,y=9+rnd()*9,z=-25-rnd()*21
  for(let s of sides)box(white,x+s*.32,y,z,.73,.057,.111,0,0,s*.435)
 }
 birds.add(finish('Gulls'));scene.add(birds)
 const overlay=document.createElement('div')
 overlay.style.cssText='position:absolute;inset:0;pointer-events:none;container-type:inline-size;color:#241e18;user-select:none;'
 const panel='background:#fff9e8ee;border:.16cqw solid #251e14;box-shadow:0 0 0 .19cqw #fff4db,0 .25cqw .7cqw #311b1644;padding:.5cqw 1cqw;position:absolute;font:600 1.46cqw Georgia,serif;'
 overlay.innerHTML='<div style="'+panel+'left:1.35%;top:2%"></div><div style="'+panel+'left:50%;transform:translateX(-50%);top:2%;font-size:2.93cqw"></div><div style="'+panel+'right:1.35%;top:2%"></div><div style="'+panel+'bottom:4%;left:50%;transform:translateX(-50%);white-space:nowrap"></div>'
 canvas.parentElement.append(overlay)
 const [score,timer,speed,notice]=overlay.children
 ui.innerHTML='<button>Start race</button><span style="display:inline-flex;gap:6px"><button>← Port</button><button>Starboard →</button></span><span style="display:inline-flex;gap:6px"><button>Brake</button><button>Full speed</button></span><button>Reset</button>'
 const [start,left,right,down,up,reset]=ui.querySelectorAll('button')
 const keys=new Set(),ac=new AbortController(),listen=(target,key,fn)=>target.addEventListener(key,fn,{signal:ac.signal})
 let distance=0,x=0,vx=0,forward=10,count=0,remaining=36.1,status='ready',flash=0,misfire=0,hold=null,stamp=null
 function preset(i){
  distance=i?36.8:0;x=0;vx=0;forward=10;count=i?1:0;remaining=i?37.3:36.1
  status=i?'cleared':'ready';flash=i?.68:0;misfire=0;hold=null;keys.clear()
 }
 function run(){if(status==='win'||status==='lost')preset(0);status='race'}
 start.onclick=run;reset.onclick=()=>preset(0)
 const mapped={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'}
 listen(window,'keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  const code=mapped[e.code]||e.code
  if(code==='KeyR')preset(0)
  if(code.startsWith('Arrow')){e.preventDefault();run();keys.add(code)}
 })
 listen(window,'keyup',e=>keys.delete(mapped[e.code]||e.code))
 listen(window,'blur',()=>{keys.clear();hold=null})
 for(let [button,key] of [[left,'ArrowLeft'],[right,'ArrowRight'],[down,'ArrowDown'],[up,'ArrowUp']]){
  button.dataset.hold='';button.style.touchAction='none'
  listen(button,'pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);run();keys.add(key)})
  listen(button,'lostpointercapture',()=>keys.delete(key))
 }
 function steer(e){let b=canvas.getBoundingClientRect();hold=clamp((e.clientX-b.left)/b.width*2-1,-1,1)*4.4}
 listen(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);run();steer(e)})
 listen(canvas,'pointermove',e=>{if(hold!==null)steer(e)})
 listen(canvas,'lostpointercapture',()=>hold=null)
 function progress(dt){
  if(status!=='race')return
  remaining-=dt;flash=max(0,flash-dt);misfire=max(0,misfire-dt)
  const thrust=keys.has('ArrowDown')?2.25:keys.has('ArrowUp')?16:9.7
  forward+=(thrust-forward)*(1-Math.exp(-dt*3))
  const turn=hold===null?Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')):clamp((hold-x)*.91,-1,1)
  vx+=(5.61*turn-vx)*(1-Math.exp(-dt*8));x=clamp(x+vx*dt,-4.26,4.26)
  distance+=forward*dt
  if(remaining<=0){remaining=0;status='lost';return}
  if(distance>=gates[count].distance){
   if(abs(x-lanes[count])<=2.06){
    remaining+=3;count++;flash=1.1;play('gate',.75)
    if(count===12)status='win'
   }else{distance=gates[count].distance-17;misfire=1.1;vx=0}
  }
 }
 function update(dt,t){
  progress(dt)
  const px=x+center(distance),yaw=(center(distance+1)-center(distance-1))*.5+vx*.034
  boat.position.set(px,.014*sin(t*4),-distance);boat.rotation.set(.012*sin(t*3),-yaw,-vx*.016)
  const bridgeDistance=abs(T.MathUtils.euclideanModulo(distance-37.94+30,60)-30)
  const clearance=1-T.MathUtils.smoothstep(bridgeDistance,2,8)
  camera.position.set(center(distance-9)+x*.761,4.33-clearance*.73,-distance+10.45)
  camera.lookAt(center(distance)*1.17-.17*center(distance-9)+x*.56,.27,-distance-10)
  birds.position.set(1.74*sin(t*.467),sin(t*.422),-distance)
  for(let {street,z} of segments){
   const k=Math.floor((distance+z+150)/180)
   street.position.z=-k*180;street.visible=z+street.position.z+distance>-96&&z+street.position.z+distance<22
  }
  for(let [i,g] of gates.entries())g.mesh.visible=(i===count)
  for(let i=0;i<150;i++){
   let f=(i*.618+t*(1.27+(i%6)*.053))%1,d=.14+f*5.231
   obj.position.set(px+(i%2?1:-1)*(.904+f*(1.85+.91*sin(i*5)))-yaw*d,.101+sin(f*PI)*(.164+.82*(.5+.5*sin(i*7))),-distance+d)
   obj.rotation.set(f*12,0,0);obj.scale.setScalar(.017+.049*(1-f));obj.updateMatrix();spray.setMatrixAt(i,obj.matrix)
  }
  spray.instanceMatrix.needsUpdate=true;spray.visible=status!=='win'&&status!=='lost'
  spark.visible=flash>0
  if(flash>0)for(let i=0;i<94;i++){
   let f=1.1-flash,rad=2+f*(i%8)+sin(2*i)*.72
   obj.position.set(px+cos(i*1.81)*rad,2+sin(i*1.81)*rad,-distance+f*7-3)
   obj.scale.set(.038,.146,.043).multiplyScalar(flash*1.7);obj.rotation.set(0,0,t*6+i);obj.updateMatrix();spark.setMatrixAt(i,obj.matrix)
  }
  spark.instanceMatrix.needsUpdate=true
  score.textContent=count+' / 12 gates   '+('●'.repeat(count))+('○'.repeat(12-count));timer.textContent=remaining.toFixed(1)
  speed.textContent=status==='race'||status==='ready'||status==='cleared'?Math.round(forward*3.6)+' km/h':'Finish'
  notice.textContent=document.querySelector('#pause')?.textContent==='Resume'?'Resume to race':status==='win'?'All gates cleared  ·  '+remaining.toFixed(1)+' s left':status==='lost'?'Time expired  ·  Try again':misfire?'Missed gate  ·  Approach again':flash?'+3 seconds':status==='ready'?'Press ↑ or tap the water to race':''
  notice.style.display=notice.textContent?'':'none'
  start.textContent=status==='race'?'Racing':status==='cleared'?'Continue':'Start race';start.disabled=status==='race'
  canvas.dataset.progress=JSON.stringify({distance,x,count,status,remaining})
  sea.position.z=-distance-29
  waterMat.uniforms.clock.value=t;waterMat.uniforms.stern.value.set(px,yaw,-distance)
  waterMat.uniforms.motion.value=(status==='lost'||status==='win')?0:min(1,forward/8)
  mc.copy(camera);mc.position.y*=-1;mc.rotation.x*=-1;mc.rotation.z*=-1
  sea.visible=false;renderer.setRenderTarget(mirror);renderer.render(scene,mc)
  sea.visible=true;renderer.setRenderTarget(null);renderer.render(scene,camera)
 }
 function resize(w,h){renderer.setPixelRatio(min(devicePixelRatio,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 function dispose(){
  ac.abort();overlay.remove();mirror.dispose()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
  renderer.dispose()
 }
 return {update,resize,dispose,preset,renderer,scene,camera}
}

