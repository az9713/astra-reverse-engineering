import * as T from 'three'
import {kit,paint,paper,clamp,TAU} from './flight-kit.js'

export default function mount(env){
 const {g,on,button,rnd,pick,group,mesh,block:B,tube:C,rod,ball:S,light,bake,tex,api,draw}=kit(env,41,2700)
 const {camera,scene}=api,{sin,cos,abs,PI}=Math
 camera.near=1;scene.fog=new T.FogExp2(0xffdbab,.00158)
 let sky=paper(512,512),pen=paint(sky)
 pen.box(0,0,512,512,pen.shade(133,146,'#7595ad','#c8b9ae','#ffd9a4','#fff1b2'))
 for(let j=0;j<740;j++){let x=512*rnd(),y=185+53*rnd();pen.oval(x,y+sin(x/44)*2,8+24*rnd(),pick(['#fff5e414','#84696709']),.6+rnd()*1.3)}
 S(scene,new T.MeshBasicMaterial({map:tex(sky),side:T.BackSide,fog:false}),0,0,0,1780,1780,1780,64)
 light(0xffecd8,0xdcb792,0xffd38c,9,5,1.8,1.52,2.68)
 let waterMat=new T.ShaderMaterial({
  uniforms:{t:{value:0}},vertexShader:'varying vec3 wp; void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform float t;varying vec3 wp;
   float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
   void main(){vec2 p=wp.xz;float d=length(cameraPosition-wp);
   float f=noise(p*.048+vec2(.14*t,0.));float n=noise(p*vec2(.73,2.81)+vec2(.47*t,f*4.))*.6+noise(p*vec2(.25,1.2)-t*.35+f*2.)*.4;
   float k=clamp((d-105.)*.0027+n*.32+f*.12,0.,1.);
   vec3 c=mix(vec3(.033,.219,.254),vec3(.89,.698,.512),k);
   c+=vec3(.98,.8,.62)*(.15*(n-.45)+smoothstep(.762,.95,n)*(.4+.5*smoothstep(-30.,110.,p.x)));
   if(abs(p.x+.93*p.y+58.)<23.+6.*n && p.x<94.)c*=.64;
   gl_FragColor=vec4(c,1.);}`})
 let water=mesh(scene,new T.PlaneGeometry(1900,1900),waterMat,0,0,-120);water.rotation.x=-PI/2
 const city=group(),dark=0x383237,stone=0xe5c797,roof=0x655d61,black=0x242227,red=0xc41022,gold=0xffbf19,cream=0xffedd5,bronze=0x8a4a2c
 const lit=new T.MeshBasicMaterial({color:0xffcc6f}),facades=[0xbf804c,0xb97749,0xdb9254,0xefbd8c,0xedd6ad,0xc38a6e]
 const hill=(x,z)=>Math.max(0,(-z-155)*.213)+Math.max(0,11*sin(x*.034)+7*cos(z*.046))*clamp((-z-154)/45,0,1)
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
 mosque(-104,-361,1.09,4);mosque(32,-450,1.06,6);mosque(189,-338,1.28,4);mosque(92,-187,.54,4)
 B(city,stone,79,.8,-166,414,3,23);B(city,roof,79,2.35,-166,414,.5,23)
 for(let k=0;k<9;k++){
  B(city,stone,-127-3*k,1,-162-k*11,16,3,14)
  let x=-97+k*36
  B(city,stone,x,.5,-151,19,2.5,10+6*cos(k))
  for(let a of [-1,1])C(city,dark,x+a*8,1,-143,1,3)
 }
 for(let j=0;j<42;j++)C(city,dark,-123+10*j,2.8,-155,.37,1.2)
 for(let row=0;row<18;row++)for(let j=0;j<43;j++){
  let x=-258+j*13+rnd()*4,z=-182-row*15-rnd()*3,y=hill(x,z),h=6+rnd()*12,w=9+rnd()*3.6
  if(x< -125-row*1.75)continue
  let p=group(city,x,y,z);p.rotation.y=(rnd()-.5)*.56
  B(p,pick(facades),0,h*.5-9,0,w,h+18,15)
  B(p,stone,0,h-.8,0,w+.43,.61,15.44)
  C(p,pick([0xae4d2d,0x803728,0x864436,roof]),0,h+1.3,0,1,3,.14,4).scale.set(w*.77,3,11.5)
  p.children.at(-1).rotation.y=PI/4
  for(let a of [-1,0,1])for(let k=0;k<(row<6?3:1);k++){
   B(p,dark,a*2.68,h-2.62-k*3.45,7.58,1.31,2.07,.28)
   if(row<5)B(p,cream,a*2.68,h-3.68-k*3.45,7.72,1.71,.22,.45)
  }
  if(rnd()<.5)B(p,bronze,w*.25,h+2,-3,1,4.3,1)
 }
 for(let j=0;j<475;j++){
  let x=-230+rnd()*493,z=-170-rnd()*192,y=hill(x,z)
  if(j<190){x=-145+rnd()*58;z=-190-rnd()*114;y=hill(x,z)+13}
  if(x< -123+(z+154)*.10)continue
  let h=rnd()*8+4
  S(city,pick([0x455625,0x334129,0x656227,0x8c8031]),x,y+h*.72,z,3.6,h*.78,3.7,8)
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
 for(let j=0;j<15;j++)flag(city,-118+26*j,2.5,-159,2.5)
 const length=338,bridge=group(city,82,0,-159);bridge.rotation.y=-.759
 // Local +Z runs from the old quarter to the camera.
 B(bridge,stone,0,6.71,length/2,24,1.83,length)
 B(bridge,0x564544,0,7.71,length/2,21,.3,length)
 B(bridge,bronze,0,3.74,length/2,3,4.3,length)
 B(bridge,stone,0,1.83,length/2,24,.63,length)
 for(let a of [-1,1]){
  B(bridge,stone,a*10.6,7.94,length/2,2.8,.31,length)
  B(bridge,dark,a*11.85,9.09,length/2,.105,.108,length)
  for(let j=0;j<length;j+=5){
   B(bridge,stone,a*11.8,8.4,j,.23,1.64,.26);B(bridge,cream,a*4.1,7.879,j,.13,.03,2.6)
   B(bridge,stone,a*10.76,4,j,.58,4,.61)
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
  for(let a of [-1,1])B(p,black,0,.32,a*d*.32,w+.09,.54,.69)
  if(bus)for(let m=-3;m<=3;m++)B(p,col,0,2,m*1.14,w,.93,.095)
  p.rotation.y=bridge.rotation.y
  traffic.push({p,j,lane})
 }
 const boats=[]
 function ferry(size,route,speed,phase,canopy=false){
  let p=group(),s=group(p);s.scale.setScalar(size)
  // Rounded bow and low freeboard with overlapping coaming.
  for(let [y,c,w,d,h] of [[.54,red,4.68,16.6,1.16],[1.41,cream,4.57,16.4,1.18],[2.09,bronze,4.79,16.5,.29]]){
   B(s,c,0,y,0,2*w,h,1.52*d);S(s,c,0,y,-d*.737,w,h*.52,d*.34)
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
   fragmentShader:'varying vec2 v;void main(){float x=abs(v.x),n=fract(sin(dot(v,vec2(36.41,14.71)))*1059.61);float f=.18+pow(x,6.)*.6+.73*(1.-smoothstep(.02,.31,x));gl_FragColor=vec4(1.,.976,.864,f*(1.-v.y)*(.48+n));}'}))
  foam.frustumCulled=false;scene.add(foam)
  boats.push({p,size,route,speed,phase,attr})
 }
 ferry(.81,u=>[50-14*sin(u)+46*(1-cos(u)),2-62*sin(u)],.066,-.12)
 ferry(.63,u=>[7+8*sin(u)+21*(1-cos(u)),15-72*sin(u)],.077,.054,true)
 ferry(.78,u=>[145-100*sin(u),-97+11*sin(u*2)],.053,.54)
 ferry(.35,u=>[-18+54*sin(u),36-46*sin(u)],.11,0,true)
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
   p.position.set(x,.13*sin(t*2+phase),z);p.rotation.set(0,Math.atan2(x-x2,z-z2),.019*sin(t*1.83+phase),'YXZ')
   for(let j=0;j<384;j++){
    let d=j/384,u=a-speed*d*12,[b,c]=route(u),[m,n]=route(u+.001),angle=Math.atan2(b-m,c-n)
    for(let l=-1;l<=1;l++){
     let dx=(l*(4+9*d)+sin(j*2.39+l)*(.47+d))*size,dz=12.2*size
     attr.setXYZ(j*3+l+1,b+dx*cos(angle)+dz*sin(angle),.12+sin(j*7.24)*.064,c-dx*sin(angle)+dz*cos(angle))
    }
   }
   attr.needsUpdate=true
  }
  for(let {p,w,i} of gulls){let u=i*2.466+t*.116;p.position.set(sin(u)*(108+i),24+12*cos(u*4)+sin(i)*15,-26+72*cos(u)+sin(i)*56);p.rotation.y=u;w[0].rotation.x=.26+.56*sin(5*t+i);w[1].rotation.x=-w[0].rotation.x}
  camera.position.set(0,51,154);camera.rotation.set(-.105-(zoom-1)*(pan<0?.142:-.06),-pan,0,'YXZ');camera.zoom=zoom;camera.updateProjectionMatrix();draw()
 }
 return {...api,update,preset,stats:()=>({t,zoom,pan,ferry:boats[0].p.position.toArray()})}
}
