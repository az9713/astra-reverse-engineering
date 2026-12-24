import * as T from 'three'
import {kit,paint,paper,clamp,TAU} from './flight-kit.js'

export default function mount(env){
 const {g,on,button,rnd,pick,group,mesh,block:B,tube:C,rod,ball:S,light,bake,tex,api,draw}=kit(env,41,2700)
 const {camera,scene}=api,{sin,cos,abs,PI}=Math
 camera.near=1;scene.fog=new T.FogExp2(0xf7d9af,.00118)
 let sky=paper(2048,512),pen=paint(sky)
 pen.box(0,0,2048,512,pen.shade(136,131,'#7093ac','#ae999a','#ecd2ac','#ffecb5'))
 // Fine, wind-stretched banks of alto-stratus above the evening haze.
 for(let j=0;j<375;j++){
  let x=2048*rnd(),y=192+46*rnd()
  for(let k=0;k<16;k++){
   let a=x+rnd()*54,b=y+rnd()*4+sin(a*.066)*1.4
   let f=sky.createRadialGradient(a,b,0,a,b,25)
   f.addColorStop(0,j%3?'#704f700a':'#ffffd913');f.addColorStop(1,'#fff0')
   sky.save();sky.translate(a,b);sky.rotate(-.018);sky.scale(1.6,.13);sky.translate(-a,-b)
   pen.oval(a,b,26,f);sky.restore()
  }
 }
 S(scene,new T.MeshBasicMaterial({map:tex(sky),side:T.BackSide,fog:false}),0,0,0,1780,1780,1780,64)
 light(0xfff2e9,0xb59685,0xffdc9f,9,5,2.5,1.14,3.26)
 let waterMat=new T.ShaderMaterial({
  uniforms:{t:{value:0}},vertexShader:'varying vec3 wp; void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform float t;varying vec3 wp;
   float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
   void main(){vec2 p=wp.xz;float d=length(cameraPosition-wp);
   float f=noise(p*.048+vec2(.14*t,0.));float n=noise(p*vec2(.73,2.81)+vec2(.47*t,f*4.))*.6+noise(p*vec2(.25,1.2)-t*.35+f*2.)*.4;
   float swell=noise(p*vec2(.035,.13)-vec2(.08,.27)*t+f*1.4);
   float k=clamp((d-113.)*.0039+(swell-.5)*.29+(n-.48)*.47+f*.18,0.,1.);
   vec3 c=mix(vec3(.078,.234,.257),vec3(.83,.677,.53),k);
   float bank=1.-smoothstep(0.,80.,p.y+155.+10.*n);
   c=mix(c,vec3(.27,.218,.196),bank*smoothstep(-202.,-155.,p.x)*(.25+.64*noise(vec2(p.x*.21+n*.32,p.y*.04))));
   c+=vec3(.98,.85,.69)*(.10*(n-.45)+smoothstep(.812,.99,n)*(.23+.53*smoothstep(-30.,110.,p.x)));
   float bridge=abs(p.x+.93*p.y+62.+n*7.);
   if(p.x<94.) c*=.69+.31*smoothstep(14.,36.,bridge);
   c=mix(c,vec3(.89,.745,.556),bank*(1.-smoothstep(-245.,-163.,p.x))*.45);
   c=mix(c,vec3(.98,.823,.626),smoothstep(250.,850.,d)*.9);
   c=mix(c,vec3(.38,.28,.24),.22+.06*swell);
   gl_FragColor=vec4(c,1.);}`})
 let water=mesh(scene,new T.PlaneGeometry(1900,1900),waterMat,0,0,-120);water.rotation.x=-PI/2
 const city=group(),dark=0x383237,stone=0xe5c797,roof=0x655d61,black=0x242227,red=0xc41022,gold=0xffbf19,cream=0xffedd5,bronze=0x8a4a2c
 const lit=new T.MeshBasicMaterial({color:0xffcc6f}),facades=[0xb57f6e,0x9b7358,0xcb8f6c,0xc6b58e,0xf4d6b9,0xa5927f,0xe5c093,0x997b68,0xffe0b2]
 const hill=(x,z)=>Math.max(0,(-z-155)*.146)+(5.5*sin(x*.042)+4.6*cos(z*.046)+5)*clamp((-z-154)/75,0,1)
 function minaret(p,x,z,h){
  C(p,stone,x,h*.408,z,2.18,h*.82,1.1)
  C(p,roof,x,h*.898,z,1.55,h*.2,.05)
  C(p,gold,x,h*1.02,z,.19,2.5)
  for(let j of [.47,.62,.76]){C(p,stone,x,h*j,z,1.3,2.1,2.48);C(p,stone,x,h*j+1.36,z,2.51,.82);C(p,bronze,x,h*j+1.95,z,2.32,.35)}
 }
 function dome(p,x,y,z,r){
  C(p,stone,x,y,z,r*1.06,r*.55,r,24)
  for(let j=0;j<20;j++){
   let a=TAU*j/20;B(p,dark,x+r*1.022*cos(a),y,z+r*1.022*sin(a),r*.067,r*.304,r*.089).rotation.y=-a
  }
  S(p,roof,x,y+r*.27,z,r*1.03,r*.91,r*1.03,28)
  C(p,gold,x,y+r*1.23,z,r*.037,r*.31,.04)
  S(p,gold,x,y+r*1.345,z,r*.065)
 }
 function mosque(x,z,s,n){
  let p=group(city,x,hill(x,z)-1,z)
  p.scale.setScalar(s)
  B(p,stone,0,4,0,85,20,58);B(p,roof,0,14,0,86,2,59);B(p,stone,0,21,0,52,14,43)
  for(let j=-5;j<=5;j++){B(p,bronze,j*7,6,29.2,3,9,.52);S(p,bronze,j*7,10,29.4,1.55,1.86,.33);B(p,stone,j*7+3.45,6,30,1.13,14,2)}
  for(let j=-4;j<=4;j++)dome(p,j*9,15,24,4)
  for(let a of [-1,1]){dome(p,a*22,23,3,11);for(let b of [-1,1])minaret(p,a*40,b*24,74+b*3);if(n===6)minaret(p,a*51,0,67)}
  dome(p,0,28,0,18);dome(p,0,21,17,10)
 }
 mosque(-93,-360,.82,4);mosque(34,-424,.65,6);mosque(241,-358,.95,4);mosque(92,-194,.49,4)
 // Sloping, tapered headland. The ferry terminals run along a projecting quay.
 const ground=new T.PlaneGeometry(547,324,48,29)
 ground.rotateX(-PI/2)
 let verts=ground.attributes.position
 for(let i=0;i<verts.count;i++){
   let x=verts.getX(i)+61,z=verts.getZ(i)-317
   z-=Math.max(0,-x-121)*.7
   verts.setXYZ(i,x,hill(x,z)*clamp((x+228)/67,.03,1)-.4,z)
 }
 ground.computeVertexNormals();mesh(city,ground,0x807443)
 B(city,0x8b735f,78,.8,-167,427,3,23);B(city,0x79685e,78,2.35,-167,427,.5,23)
 for(let j=0;j<22;j++){
   S(city,0x535126,-137-j*3.2,4.75+sin(j*1.34)*1.51,-174-j*2.14,9.51,6.1,7.2,7)
   B(city,0x927f67,-136-j*3,.25,-165-j*2.3,4,3,19)
   B(city,0x786049,-136-j*3,1.93,-165-j*2.3,4,.26,19)
 }
 for(let j=0;j<46;j++){
  let x=-800+j*15,z=-635-rnd()*198
   S(city,0x9b8975,x,-8,z,68,11+rnd()*19,56,8)
 }
 for(let k=0;k<9;k++){
  B(city,stone,-127-3*k,1,-162-k*11,16,3,14)
  let x=-97+k*36
  B(city,stone,x,.5,-151,19,2.5,10+6*cos(k))
  for(let a of [-1,1])C(city,dark,x+a*8,1,-143,1,3)
 }
 for(let j=0;j<42;j++)C(city,dark,-123+10*j,2.8,-155,.37,1.2)
 for(let row=0;row<23;row++)for(let j=0;j<52;j++){
  let x=-198+j*10+rnd()*4,z=-181-row*11-rnd()*6,y=hill(x,z),h=5.4+rnd()*10,w=6.8+rnd()*3.6
  if(x< -144-row*1.75||rnd()<.1||x< -80&&row<9&&rnd()<.61||row>18&&rnd()<.5)continue
  let p=group(city,x,y,z);p.rotation.y=(rnd()-.5)*.78
  let base=pick(facades)
  B(p,base,0,h*.5-3,0,w,h+6,11)
  B(p,pick([stone,roof,bronze]),0,h-.48,0,w+.43,.45,11.44)
  C(p,pick([0xae563b,0x803728,0x864436,roof,0x994f37]),0,h+.81,0,1,2,.14,4).scale.set(w*.77,2,8.7)
  p.children.at(-1).rotation.y=PI/4
  if(row<5){
   B(p,pick([stone,bronze,dark]),0,1.72,5.6,2,3.44,.28)
   if(h>8){B(p,pick([cream,stone,base]),0,h-2.42,5.98,w*.73,3.5,1.1);B(p,dark,0,h-.91,6,w*.79,.24,1.57)}
   B(p,pick([red,bronze,stone]),0,3.74,6,w,.43,1.47).rotation.x=.15
  }
  for(let a of [-1,0,1])for(let k=0;k<(row<6?Math.max(1,Math.floor((h-.9)/3)):1);k++){
   let front=row<5&&h>8&&k===0?6.64:5.58
   B(p,pick([dark,0x615457,0x514743,0x232329]),a*w*.262,h-2.5-k*3.1,front,1.25,1.93,.28)
   if(row<5)B(p,cream,a*w*.262,h-3.49-k*3.1,front+.14,1.53,.22,.45)
  }
  if(rnd()<.5)B(p,bronze,w*.25,h+2,-3,1,4.3,1)
 }
 for(let j=0;j<984;j++){
  let x=-196+rnd()*493,z=-173-rnd()*209,y=hill(x,z)
  if(j<318){x=-192+rnd()*99;z=-185-rnd()*122;y=hill(x,z)+5*clamp((-z-190)/70,0,1)}
  if(x< -132+(z+154)*.86)continue
  let h=rnd()*5+4
  if(j%11===0)S(city,0x323c19,x,y+h*.8,z,1.18,h*.92,1.2,6)
  else for(let k=0;k<3;k++)S(city,pick([0x455625,0x334129,0x656227,0x8c8031]),x+3*sin(2.1*k),y+h*(.61+.25*k),z+2.6*cos(2.1*k),4.36,h*(.24+rnd()*.25),3.97,6)
 }
 // Boulevard, low warehouses and the imperial quays.
 for(let j=0;j<90;j++){
  let x=j*4.65-138,z=-163+2*sin(j*.65),h=2.24+1.24*sin(j*6.473)
  if(j%11<6){
   B(city,pick(facades),x,h*.5+2.5,z,4.68,h,5)
   B(city,pick([roof,bronze]),x,h+2.54,z,4.74,.46,5.2)
   for(let a of [-1,1])B(city,dark,x+a,3.24,z+2.55,1.41,1.45,.24)
  }else{
   C(city,bronze,x,3.52,z,.19,3.78,.18,6)
   S(city,0x425326,x,5.52,z,2.41,1.97,2.28,6)
  }
  B(city,pick([cream,bronze,gold,red,roof]),x,2.93,-157,2.63,.92,1.36)
 }
 let flagMat=(()=>{let m=paper(128,82),{box,oval,line}=paint(m);box(0,0,128,82,'#ed1728');oval(54,41,24,'white');oval(61,41,19.7,'#ed1728')
  let pts=[];for(let j=0;j<10;j++){let r=j%2?5:12;pts.push(85+r*cos(TAU*j/10),41+r*sin(TAU*j/10))}line(pts,'white',1,true)
  return new T.MeshBasicMaterial({map:tex(m),side:T.DoubleSide})})()
 function flag(p,x,y,z,s){
  C(p,dark,x,y+s,z,.043,2.15*s)
  B(p,red,x+s*.63,y+s*1.64,z,s*1.26,s*.82,.066)
  for(let a of [-1,1])mesh(p,flagPlane,flagMat,x+s*.63,y+s*1.64,z+a*.04,s*1.26,s*.82)
 }
 let flagPlane=new T.PlaneGeometry(1,1)
 flag(city,-193,.8,-200,4.2)
 C(city,stone,-193,4.03,-200,.14,8)
 for(let j=0;j<13;j++){
  B(city,0x786354,-206+j*4,1.08,-196+j*2.46,5.8,2.3,4.1)
  C(city,0x584738,-206+j*4,1.14,-193+j*2.46,.46,2.68,.44,6)
 }
 for(let j=0;j<15;j++)flag(city,-118+26*j,2.5,-159,2.5)
 const length=338,bridge=group(city,82,0,-159);bridge.rotation.y=-.759
 // Local +Z runs from the old quarter to the camera.
 B(bridge,0x7c7772,0,6.71,length/2,24,1.83,length)
 B(bridge,0x564544,0,7.71,length/2,21,.3,length)
 B(bridge,bronze,0,3.74,length/2,3,4.3,length)
 B(bridge,stone,0,1.83,length/2,24,.63,length)
 for(let a of [-1,1]){
  B(bridge,stone,a*10.6,7.94,length/2,2.8,.31,length)
  B(bridge,dark,a*11.85,9.09,length/2,.105,.108,length)
  for(let j=0;j<length;j+=5){
   B(bridge,stone,a*11.8,8.4,j,.23,1.64,.26);B(bridge,cream,a*4.1,7.879,j,.13,.03,2.6)
   B(bridge,stone,a*10.76,4,j,.58,4,.61)
   B(bridge,0x682f19,a*11.5,3.6,j,1.22,2.62,4.96)
   B(bridge,lit,a*12.14,3.65,j,.11,1.83,4.27)
   B(bridge,0xaf411e,a*12.3,4.91,j,1.31,.61,4.72).rotation.z=a*-.38
   B(bridge,dark,a*12.37,3.01,j,.1,.15,5.03)
   rod(bridge,0x525151,[a*12.04,5.86,j-2.43],[a*12.04,7.55,j+2.43],.11,5)
   B(bridge,lit,a*8.2,4.6,j+2.49,.13,.7,4.2);B(bridge,bronze,a*10.2,4,j+2.49,.15,2.85,.36)
   B(bridge,bronze,a*10.4,4,j+2.49,1,.17,4.5)
   if(j%20===0){C(bridge,dark,a*9.5,11.24,j,.07,6.36);S(bridge,lit,a*9.5,14.62,j,.28,.46,.28);flag(bridge,a*9.5,10.8,j,1.62)}
   if(j%30===0){B(bridge,stone,a*9,.75,j,5.4,3.9,5.2);B(bridge,dark,a*9,.25,j,5.8,.56,5.7)}
   if(j%105===50){C(bridge,stone,a*11,7,j,2.24,14,1.61,8);C(bridge,dark,a*11,14,j,2.16,3.6,2,8);C(bridge,roof,a*11,17,j,2.56,2.84,0,8)}
  }
  for(let j=0;j<219;j++){let z=rnd()*length,x=a*(10.14+rnd()*1.49)
   C(bridge,pick([dark,red,cream,bronze]),x,8.69,z,.18,1.26,.29,5);S(bridge,bronze,x,9.52,z,.22,.23,.22,6)
  }
 }
 bake(city);city.name='Golden Horn waterfront';city.children.forEach((o,j)=>o.name='Bridge or waterfront '+j)
 let traffic=[]
 for(let lane=0;lane<4;lane++)for(let j=0;j<28;j++){
  let bus=j%7===1,p=group(scene),w=bus?2.65:1.98,d=bus?9.4:4.3,h=bus?2.86:1.34,col=pick([red,gold,gold,cream,dark,0x4c677a])
  B(p,col,0,h*.36,0,w,h*.49,d);B(p,dark,0,h*.745,0,w*.94,h*.44,d*(bus?.95:.62))
  B(p,bus?cream:col,0,h,0,w*.98,.15,d*(bus?.99:.67))
  for(let a of [-1,1])for(let b of [-1,1]){
   C(p,black,b*w*.47,.32,a*d*.32,.33,.25,.33,8).rotation.z=PI/2
   B(p,a===1?red:lit,b*w*.31,.61,a*d*.502,.4,.17,.041)
  }
  if(bus)for(let m=-3;m<=3;m++)B(p,col,0,2,m*1.14,w,.93,.095)
  bake(p);p.rotation.y=bridge.rotation.y
  traffic.push({p,j,lane})
 }
 const boats=[]
 function ferry(size,route,speed,phase,canopy=false){
  let p=group(),s=group(p);s.scale.setScalar(size)
  // Lofted gunwales narrow at the stem and sweep around the transom.
  for(let [y,c,w,h] of [[.38,red,4.36,1.03],[1.29,cream,4.53,1.18],[1.89,dark,4.68,.27],[2.13,bronze,4.61,.23]]){
   const section=new T.Shape()
   section.moveTo(0,17);section.bezierCurveTo(w*.65,14,w,11,w,6);section.lineTo(w,-8);section.quadraticCurveTo(w,-13,w*.62,-13)
   section.lineTo(-w*.62,-13);section.quadraticCurveTo(-w,-13,-w,-8);section.lineTo(-w,6);section.bezierCurveTo(-w,11,-w*.65,14,0,17)
   mesh(s,new T.ExtrudeGeometry(section,{depth:h,bevelEnabled:false,curveSegments:6}),c,0,y-h/2,0).rotation.x=-PI/2
  }
  for(let a of [-1,1]){
   for(let i=0;i<9;i++){B(s,cream,a*4.01,2.34+i*.27,9-i*.41,.94,.19,.43);S(s,black,a*4.58,1.96,i*2.14-8,.23,.59,.35,6)}
   rod(s,bronze,[a*4.42,3.08,9.3],[a*4.42,5.41,5.5],.06)
   for(let i=0;i<5;i++)C(s,cream,a*4.42,2.78+i*.53,9-i*.82,.06,.97)
   rod(s,cream,[a*4,3.08,-8],[0,3.08,-16],.063)
  }
  for(let j=0;j<(canopy?1:2);j++){
   let y=3.35+2.28*j,l=21-4*j
   B(s,cream,0,y,0,7.43,2.32,l)
   for(let a of [-1,1]){
    for(let k=0;k<9;k++)B(s,dark,a*3.74,y+.14,(k-4)*l*.106,.09,1.12,l*.071)
    for(let k=-2;k<=2;k++)B(s,dark,k*1.34,y+.14,a*(l*.5+.03),.96,1.12,.1)
    B(s,bronze,a*4.05,y-.14,0,.079,.11,l+1)
    for(let k=-4;k<=4;k++)C(s,bronze,a*4.05,y-.64,k*l*.113,.059,1)
   }
   B(s,canopy?0x224c9b:bronze,0,y+1.12,0,8.32,.23,l+1)
  }
  if(!canopy){
   C(s,gold,0,8.48,2,1.44,3.9);C(s,black,0,10.22,2,1.48,1.24)
   B(s,cream,0,7.73,-5,6,2.25,4);B(s,dark,0,8,-5,6.13,.86,4.11);B(s,cream,0,8.97,-5,6.3,.27,4.36)
  }
  C(s,cream,0,8,-9,.085,11.69);flag(s,0,2.18,12.12,2.34)
  // Shrouds and antenna supports on the forward mast.
  rod(s,dark,[0,12.67,-9],[0,2.37,-15.5],.045,6)
  rod(s,cream,[-2.4,11.12,-9],[2.4,11.12,-9],.079,6)
  for(let a of [-1,1]){
   rod(s,dark,[0,12.26,-9],[a*4.04,3.31,3.4],.039,6)
   rod(s,cream,[a*3.83,3.38,9],[a*3.28,3.38,12.2],.065,6)
   for(let k=0;k<6;k++)C(s,cream,a*3.38,2.81,9+k*.6,.043,1.14)
  }
  bake(s);p.name='Ferry '+boats.length;s.children.forEach((o,i)=>o.name='Cabin, spar or hull '+i)
  let points=new Float32Array(384*3*3),geo=new T.BufferGeometry(),attr=new T.BufferAttribute(points,3)
  geo.setAttribute('position',attr)
  let idx=[],uv=[]
  for(let j=0;j<384;j++)for(let k=0;k<3;k++){
   let m=3*j+k;uv.push(k-1,j/383)
   if(j&&k)idx.push(m-4,m-3,m,m-4,m,m-1)
  }
  geo.setIndex(idx);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  let foam=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){float x=abs(v.x),n=fract(sin(dot(v,vec2(36.41,14.71)))*1059.61);float f=.16+pow(x,9.)*.68+1.48*(1.-smoothstep(.17,.86,x));gl_FragColor=vec4(1.,.978,.882,f*(1.-v.y*v.y)*(.52+n));}'}))
  foam.frustumCulled=false;scene.add(foam)
  boats.push({p,size,route,speed,phase,attr})
 }
 ferry(.89,u=>[50-14*sin(u)+36*(1-cos(u)),2-62*sin(u)],.055,-.012)
 ferry(.72,u=>[12+9*sin(u)-46*(1-cos(u)),4-72*sin(u)],.063,.042,true)
 ferry(.78,u=>[145-100*sin(u),-97+11*sin(u*2)],.053,.54)
 ferry(.36,u=>[-21+16*sin(u),26-46*sin(u)],-.075,.21,true)
 ferry(.64,u=>[-105+67*sin(u),-111+15*cos(u)],.041,.38)
 ferry(.53,u=>[-183+58*cos(u),-69-16*sin(u)],.055,.43,true)
 let gulls=[]
 for(let i=0;i<27;i++){let p=group(),w=[]
  S(p,cream,0,0,0,.63,.216,.21,7)
  for(let a of [-1,1]){let wing=group(p);S(wing,cream,0,0,.72*a,.34,.058,.88,7);S(wing,dark,.051,0,1.47*a,.219,.061,.46,7);w.push(wing)}
  gulls.push({p,w,i})
 }
 let t=0,rate=1,zoom=1,pan=0,start=null
 function preset(i){t=i?3.2:0;pan=0;zoom=1;rate=1;scale.value=1}
 button('Ferry horn',()=>env.play('istanbulfx',.87))
 button('Harbor view',()=>{zoom=1;pan=0});button('Bridge detail',()=>{zoom=1.85;pan=-.14});button('Old city',()=>{zoom=2.18;pan=.19})
 let label=document.createElement('label');label.textContent='Time scale';let scale=document.createElement('input');scale.type='range';scale.min=.25;scale.max=2;scale.step=.25;scale.value=1;label.append(scale);env.ui.append(label);scale.oninput=()=>rate=+scale.value
 on(env.canvas,'pointerdown',e=>{start=[e.clientX,pan];env.canvas.setPointerCapture(e.pointerId)})
 on(env.canvas,'pointermove',e=>{if(start)pan=clamp(start[1]+(start[0]-e.clientX)/env.canvas.clientWidth,-.37,.37)})
 on(env.canvas,'lostpointercapture',()=>start=null)
 function update(dt){
  t+=dt*rate;waterMat.uniforms.t.value=t
  for(let {p,j,lane} of traffic){
   let u=(j*length/28+lane*7+t*(6+lane*.67)*(lane<2?1:-1)+length*999)%length
   p.position.copy(bridge.localToWorld(new T.Vector3((lane-1.5)*4.35,7.86,u)))
  }
  for(let {p,size,route,speed,phase,attr} of boats){
   let a=phase+t*speed,[x,z]=route(a),[x2,z2]=route(a+.001)
   p.position.set(x,.13*sin(t*2+phase),z);p.rotation.set(0,Math.atan2(x-x2,z-z2)+(speed<0?PI:0),.019*sin(t*1.83+phase),'YXZ')
   for(let j=0;j<384;j++){
    let d=j/384,u=a-speed*d*(size<.45?3:17),[b,c]=route(u),[m,n]=route(u+.001),angle=Math.atan2(b-m,c-n)+(speed<0?PI:0)
    for(let l=-1;l<=1;l++){
     let dx=(l*(4+4*d)+sin(j*2.39+l)*(.52+d))*size,dz=12.2*size
     attr.setXYZ(j*3+l+1,b+dx*cos(angle)+dz*sin(angle),.12+sin(j*7.24)*.064,c-dx*sin(angle)+dz*cos(angle))
    }
   }
   attr.needsUpdate=true
  }
  for(let {p,w,i} of gulls){let u=i*2.466+t*.116;p.position.set(sin(u)*(108+i),24+12*cos(u*4)+sin(i)*15,-26+72*cos(u)+sin(i)*56);p.rotation.y=u;w[0].rotation.x=.26+.56*sin(5*t+i);w[1].rotation.x=-w[0].rotation.x}
  camera.position.set(0,48,165);camera.rotation.set(-.105-(zoom-1)*(pan<0?.142:-.06),-pan,0,'YXZ');camera.zoom=zoom;camera.updateProjectionMatrix();draw()
 }
 return {...api,update,preset,stats:()=>({t,zoom,pan,ferry:boats[0].p.position.toArray()})}
}
