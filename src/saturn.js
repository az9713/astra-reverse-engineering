import * as T from 'three'
import {kit,paint,paper,clamp,TAU} from './flight-kit.js'

export default function mount(env){
 const {g,on,input,keys:k,hold,button,rnd,pick,group,mesh,block:B,tube:C,ball:S,rod,light,bake,tex,draw,cabin,api}=kit(env,61,28000)
 const {camera,scene}=api,{ink,box,oval,line,shade}=paint(g),{sin,cos,abs,round,max,min}=Math
 cabin(false);scene.background=new T.Color(0x010205);light(0xa5d4ff,0x714353,0xffebca,9,5,3,.74,3.8)
 let stars=[]
 for(let i=0;i<7900;i++)stars.push(...new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(18500).toArray())
 scene.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({color:0xc9dbff,opacity:.46,transparent:true,size:1.03,sizeAttenuation:false})))
 let globe=group(scene,1130,36,-7050);globe.rotation.z=-.154;globe.rotation.x=.106
 let q=paper(1536,1024),col=0
 for(let y=-5;y<1035;y++){
  col=col*.91+.09*rnd()
  let tone=65+sin(y*.02)*8+sin(y*.155)*6+sin(y*.46)*2.7+cos(y*.062)*3+col*21+rnd()*4
  q.fillStyle='hsl('+(35+sin(y*.09)*6)+',52%,'+tone+'%)'
  for(let x=0;x<1536;x+=3)q.fillRect(x,y+sin(x*.018+y*.07)*1.65+sin(x*.003+y*.12)*2.5,3,5)
 }
 // A shallow, warm cloud layer falls off rapidly across the terminator.
 const saturn=new T.MeshBasicMaterial({map:tex(q)})
 saturn.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vN; varying vec3 vV;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vN=normalize(mat3(modelMatrix)*normal); vV=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;`)
  s.fragmentShader='varying vec3 vN; varying vec3 vV;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 N=normalize(vN); float day=dot(N,normalize(vec3(1.,0.25,.46)));
   float haze=pow(1.-max(0.,dot(N,normalize(vV))),3.);
   diffuseColor.rgb*= (.006+smoothstep(-.18,.37,day)*.9);
   diffuseColor.rgb+=haze*vec3(.27,.21,.14)*smoothstep(-.2,.5,day);`)
 }
 S(globe,saturn,0,0,0,2800,2570,2800,120)
 const belt=paper(2048,4)
 for(let i=0;i<2048;i++){
  let u=i/2048,k=.68+.065*sin(i*.041)+.047*sin(i*.27)+.13*rnd()
  k*=u<.14?.19+u*3:u>.57&&u<.604||abs(u-.893)<.005?.08:u>.604?.78:1
  belt.fillStyle='rgba(233,214,188,'+k+')';belt.fillRect(i,0,1,4)
 }
 const ring=new T.RingGeometry(3220,6720,256,16),ps=ring.attributes.position
 let colors=[]
 for(let i=0;i<ps.count;i++){
  let x=ps.getX(i),y=ps.getY(i),u=(Math.hypot(x,y)-3220)/3500
  ring.attributes.uv.setXY(i,u,.5)
  let f=x<0?clamp((abs(y-.47*x)-2410)/390,.045,1):1
  colors.push(f,f,f)
 }
 ring.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const ringTex=tex(belt);ringTex.anisotropy=12
 mesh(globe,ring,new T.MeshBasicMaterial({side:T.DoubleSide,map:ringTex,transparent:true,vertexColors:true,depthWrite:false})).rotation.x=-Math.PI/2
 const ardent=group(scene,349,-13,-675),metal=0x515b61,dark=0x1d2527,ochre=0xb07636
 const bright=c=>new T.MeshBasicMaterial({color:c}),shine=bright(0xaeffff),amber=bright(0xffbb4b)
 ardent.name='Ardent';ardent.rotation.set(.057,.49,-.08)
 B(ardent,dark,0,0,0,440,58,129,8)
 for(let j=-5;j<=5;j++){
  B(ardent,pick([metal,0x52687a,0x3f5068]),j*37,0,0,35,66,137,4)
  B(ardent,metal,j*37,35,0,36,4,135);B(ardent,ochre,j*37,37.5,-29,32,1,2)
  for(let m=-2;m<3;m++){B(ardent,dark,j*37,m*8,69,32,5,2)
   for(let l=-2;l<=2;l++)B(ardent,pick([dark,dark,amber,shine]),j*37+l*5,m*8,70.5,3,1.8,1)}
 }
 for(let i=0;i<4;i++){
  B(ardent,metal,12,47+i*16,-26,114-20*i,17,69-i*10,3)
  B(ardent,dark,12,54+i*16,-26,118-i*20,5,74-i*10)
  for(let j=-3;j<=3;j++)B(ardent,shine,13+j*7,54+i*16,11.4-i*5,5,2,1)
 }
 for(let j=0;j<6;j++){C(ardent,dark,-13+j*9,117,-26,1,43+rnd()*40);S(ardent,amber,-13+j*9,131,-26,2)}
 // Radiator banks, docking cradles, aft service tunnels and wedge bow.
 for(let a of [-1,1]){
  const deck=group(ardent,209,0,45*a);deck.rotation.y=.235*a
  B(deck,metal,0,0,0,161,48,37,6)
  for(let l=0;l<5;l++)B(deck,dark,0,15-l*7,19*a,139,3,2)
  for(let i=-5;i<=5;i++){
   B(ardent,dark,i*37,43,a*50,34,9,26)
   for(let d=0;d<8;d++)B(ardent,metal,i*37-14+d*4,48,a*50,2,3,25)
   for(let k=0;k<3;k++){
    B(ardent,pick([dark,metal,0x626566]),i*37+k*11-12,23,a*71,9,13,9)
    B(ardent,metal,i*37+k*11-12,-21,a*71,10,15,7)
   }
   rod(ardent,metal,[i*37-18,31,a*74],[i*37+16,-30,a*74],1.2)
  }
  B(ardent,metal,-219,a*21,0,11,15,128,2)
  for(let j=-5;j<=5;j++)B(ardent,dark,-225,a*21,j*10,3,9,7)
  for(let j=0;j<8;j++)B(ardent,pick([dark,metal]),-161+j*24,39,a*26,20,3+10*rnd(),18)
  B(ardent,dark,0,-38,a*62,428,7,9)
  for(let j=0;j<3;j++)C(ardent,j?metal:ochre,-79,29+j*3,a*76,1.2,288).rotation.z=Math.PI/2
 }
 B(ardent,dark,225,0,0,142,38,67,5);B(ardent,metal,261,22,0,70,9,44)
 B(ardent,metal,-219,0,0,9,28,90)
 for(let i=-3;i<4;i++)B(ardent,i%2?dark:amber,-225,i*3,0,3,1.8,72)
 const engines=[]
 for(let a of [-1,1]){
  for(let x of [-164,-112]){
   rod(ardent,metal,[x,0,a*43],[x,-a*66,a*91],12)
   rod(ardent,ochre,[x+18,0,a*42],[x-23,-a*61,a*91],5)
  }
  for(let j=0;j<3;j++){
   let r=38-3*j
   mesh(ardent,new T.TorusGeometry(r,3,8,36),j===0?ochre:metal,-272+j*5,-a*67,a*90).rotation.y=Math.PI/2
  }
  mesh(ardent,new T.CylinderGeometry(37,30,14,32,1,true),new T.MeshStandardMaterial({color:dark,side:T.DoubleSide}),-268,-a*67,a*90).rotation.z=Math.PI/2
  for(let j=0;j<10;j++){
   let c=C(ardent,j===8?ochre:j%2?dark:metal,-100-j*17,-a*67,a*90,j===9?31:38,17,36,24);c.rotation.z=Math.PI/2
   for(let i=0;i<10;i++)B(ardent,metal,-100-j*17,-a*67+38*cos(i*TAU/10),a*90+38*sin(i*TAU/10),12,3,8)
  }
  S(ardent,shine,-262,-a*67,a*90,5,21,21);engines.push(new T.Vector3(-277,-a*67,a*90))
 }
 ardent.scale.set(1.21,.80,.82);bake(ardent);ardent.children.forEach((o,j)=>o.name='Carrier shell and propulsion '+j);engines.forEach(v=>ardent.localToWorld(v))
 let missiles=Array.from({length:3},()=>{let p=group();p.name='Torpedo';C(p,metal,0,0,0,3,24);C(p,ochre,0,14,0,3,6,.08)
  B(p,ochre,0,-7,0,11,6,1);C(p,amber,0,-30,0,.1,38,2);return {p}})
 let x,y,z,rx,ry,roll,speed,throttle,holdTime,hp,t,cool,left,wave,selected,running,over,boost,hit,lock,kills,vx,vy,fx,shield
 function launch(){
  missiles.forEach((m,i)=>{
   m.p.visible=true;m.engine=(i+wave+1)%2;m.start=new T.Vector3([-285,39,345][i]*cos(wave*2.9),[32,143,85][i],-486)
   m.eta=m.duration=4.8+i*1.92;m.p.position.copy(m.start)
  });selected=-1
 }
 function reset(i=0){x=y=z=rx=ry=roll=t=holdTime=cool=wave=kills=vx=vy=0;speed=104;throttle=.55;hp=[100,100];left=384;running=over=false;boost=shield=100;hit=-1;fx=[];launch()
  if(i===1){running=true;hp[1]=66;holdTime=2;hit=1;missiles[0].p.visible=false;left=360;z=-155;x=-74;rx=.056;ry=-.089}
 }
 reset()
 function targets(){return missiles.filter(m=>m.p.visible)}
 function act(code){
  if(code==='KeyR'){reset();return}
  if(over)return
  running=true
  if(code==='KeyT'){let list=targets(),m=list[(list.indexOf(missiles[selected])+1)%list.length];selected=missiles.indexOf(m)}
  if(code==='Space')k.burst=true
 }
 input('KeyR Space KeyT KeyW KeyS KeyA KeyD ArrowLeft ArrowRight ArrowUp ArrowDown ShiftLeft ShiftRight KeyC',act)
 hold('Fire · Space','Space',act);button('Track · T',()=>act('KeyT'));hold('Boost · Shift','ShiftLeft',act);hold('Drift · C','KeyC',act);button('Reset · R',()=>reset())
 let cursor=false
 function steer(e){
  let rect=env.canvas.getBoundingClientRect()
  rx=clamp(((e.clientX-rect.left)/rect.width-.5)*1.12,-.68,.68);ry=clamp((.5-(e.clientY-rect.top)/rect.height)*.7,-.45,.45)
  selected=-1
 }
 on(env.canvas,'pointermove',e=>{if(e.buttons||running&&e.pointerType==='mouse')steer(e)})
 on(env.canvas,'pointerdown',e=>{env.canvas.setPointerCapture(e.pointerId);cursor=true;steer(e);act(e.button===2?'KeyC':'Space');k[e.button===2?'KeyC':'Space']=1})
 on(env.canvas,'lostpointercapture',()=>{cursor=false;k.KeyC=k.Space=0});on(env.canvas,'contextmenu',e=>e.preventDefault())
 const axis=(a,b)=>(k[a]||0)-(k[b]||0)
 const project=v=>{let p=v.clone().project(camera);return [800+800*p.x,450-450*p.y]}
 function tick(dt){
  if(!running||over)dt=0
  let drift=k.KeyC,boosting=!drift&&(k.ShiftLeft||k.ShiftRight)&&boost>1
  t+=dt;cool=max(0,cool-dt);holdTime=max(0,holdTime-dt)
  throttle=clamp(throttle+axis('KeyW','KeyS')*.44*dt,0,1);boost=clamp(boost+dt*(boosting?-29:8),0,100)
  if(!drift){speed+=((boosting?298:160*throttle+16)-speed)*dt*3;vx+=(rx*speed-vx)*dt*4;vy+=(ry*speed-vy)*dt*4}
  x=clamp(x+vx*dt,-78,78);y=clamp(y+vy*dt,-58,58);z=clamp(z-(speed-104)*dt,-155,130)
  let ax=axis('ArrowRight','ArrowLeft'),ay=axis('ArrowUp','ArrowDown')
  if(ax||ay)selected=-1
  rx=clamp(rx+ax*dt*.81,-.86,.86);ry=clamp(ry+ay*dt*.72,-.56,.56);roll+=axis('KeyD','KeyA')*dt
  if(!holdTime)left=max(0,left-dt*12)
  for(let m of targets()){
   m.eta-=dt
   let end=engines[m.engine],dir=end.clone().sub(m.start).normalize()
   m.p.position.copy(m.start).lerp(end,1-m.eta/m.duration)
   m.p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir)
   if(m.eta<=0){
    hit=m.engine;hp[hit]=max(0,hp[hit]-34);holdTime=2.6;m.p.visible=false;shield=max(0,shield-26)
    fx.push({v:end.clone(),life:1})
   }
  }
  if(selected>=0&&missiles[selected].p.visible){
   let a=missiles[selected].p.position;rx=Math.atan2(a.x-x,z-a.z);ry=Math.atan2(a.y-y,Math.hypot(a.x-x,z-a.z))
  }
  camera.position.set(x,y,z);camera.rotation.set(ry,-rx,-roll,'YXZ');camera.zoom=1+holdTime*.112;camera.children[0].position.z=-9*camera.zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  lock=null;let closest=103
  for(let m of targets()){let [a,b]=project(m.p.position),d=Math.hypot(a-800,b-450);if(d<closest){closest=d;lock=m}}
  if(dt>0&&(k.Space||k.burst)&&cool<=0){
   env.play('saturnfx',.75);cool=.37;k.burst=false
   if(lock){lock.p.visible=false;fx.push({v:lock.p.position.clone(),life:.86});kills++;selected=-1}
  }
  if(!targets().length&&wave<3){wave++;launch()}
  fx=fx.filter(f=>(f.life-=dt)>0)
  if(hp.includes(0)||left<=0)over=true
  shield=min(100,shield+dt*1.5)
 }
 function flare(x,y,r,c){
  let f=g.createRadialGradient(x,y,1,x,y,r);f.addColorStop(0,'#ffffff');f.addColorStop(.16,c+'dd');f.addColorStop(.5,c+'48');f.addColorStop(1,c+'00');oval(x,y,r,f)
 }
 function hud(){
  let ice='#92ebff',red='#ff7560',gold='#ffce68',mint='#95fbd0',white='#f1fffc',panel='#040e16'
  g.clearRect(0,0,1600,900)
  const visor=g.createRadialGradient(800,410,340,800,450,860)
  visor.addColorStop(0,'#02131a00');visor.addColorStop(1,'#01040ab0')
  box(0,0,1600,900,visor)
  for(let m of targets()){
   let [a,b]=project(m.p.position)
   g.save();g.globalAlpha=.69;flare(a,b,47,'#ff9b36');g.restore()
  }
  engines.forEach((v,i)=>{
   let [a,b]=project(v),damaged=i===hit&&holdTime>0
   const light=damaged?red:"#c5eeff",r=109+6*sin(t*21+i)
   g.save()
   g.translate(a,b)
   const aft=v.clone().add(new T.Vector3(-90,0,48))
   let [xx,yy]=project(aft)
   g.save();g.rotate(Math.atan2(yy-b,xx-a))
   const len=clamp(Math.hypot(xx-a,yy-b),88,260)*(1+.038*sin(t*65+i))
   const jet=g.createLinearGradient(-6,0,len,0)
   jet.addColorStop(0,'#fff');jet.addColorStop(.37,damaged?'#ffdb93':'#e6ffff')
   jet.addColorStop(.67,light+'88');jet.addColorStop(1,light+'00')
   for(let n=0;n<5;n++){g.globalAlpha=.24;const spread=22+n*6
    line([-4,-spread,len,-spread*.65,len,spread*.65,-4,spread],jet,1,true)}
   g.globalAlpha=1
   line([-4,-17,len*.9,0,-4,17],jet,1,true)
   g.restore()
   g.globalAlpha=.7
   flare(0,0,r*2.15,light)
   g.scale(2.5,.32)
   flare(0,0,r,light)
   g.restore()
   flare(a,b,r,light);flare(a,b,r*.86,damaged?'#ffdaa6':'#f9ffff')
   if(damaged)for(let j=0;j<32;j++){
    const f=(t*1.42+j*.273)%1,angle=j*2.4,dx=cos(angle)*(64+j*3),dy=sin(angle)*(64+j*3)
    line([a+dx*f,b+dy*f,a+dx*(f+.07),b+dy*(f+.07)],j%3?gold:red,2.5*(1-f))
   }
  })
  for(let f of fx){let [a,b]=project(f.v);flare(a,b,f.life*129,'#ff7720');for(let j=0;j<36;j++)oval(a+sin(j*4)*(1-f.life)*127,b+cos(j*4)*(1-f.life)*127,3*f.life,gold)}
  for(let a of [-1,1]){
   line([800+a*375,650,800+a*285,552,800+a*334,569,800+a*524,676],'#192530',2,true)
   if(cool>.25){line([800+a*290,555,800,450],ice,4);flare(800+a*290,555,60,ice)}
  }
  g.shadowColor='#000';g.shadowBlur=4
  for(let m of targets()){
   let [a,b]=project(m.p.position),c=m===lock?mint:m.eta<2?red:gold
   let x1=clamp(a,185,1415),y1=clamp(b,188,559)
   line([x1-22,y1,x1,y1-22,x1+22,y1,x1,y1+22,x1-22,y1],'#261907',5);line([x1-22,y1,x1,y1-22,x1+22,y1,x1,y1+22,x1-22,y1],c,2)
   box(x1-43,y1-51,86,23,'#090c13de',4);ink(x1,y1-39,m.eta.toFixed(1)+' s',17,c)
  }
  for(let i=0;i<4;i++)line([800+13*sin(i*1.571),450+13*cos(i*1.571),800+31*sin(i*1.571),450+31*cos(i*1.571)],lock?mint:white,2.4)
  g.shadowBlur=0
  line([25,757,121,106,280,24,1311,24,1480,106,1575,757],'#070a10',48)
  line([45,757,136,117,282,41,1309,41,1463,121,1554,757],'#2e4049',7)
  line([0,900,0,680,280,615,1318,615,1600,680,1600,900],shade(615,270,'#0a131c','#30404c','#06090f'),1,true)
  for(let m of [-1,1]){
   g.save();g.translate(m===1?1426:12,705)
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    let a=15+35*i,b=8+42*j
    box(a,b,32,32,'#070c11',5);box(a+4,b+4,24,23,shade(b,23,'#485359','#182127','#070a0e'),3)
    box(a+7,b+6,17,4,(i+j)%4?'#0f1618':'#d49840')
   }
   g.restore()
  }
  for(let [x0,w] of [[175,405],[600,400],[1020,405]]){
   box(x0-9,652,w+18,248,shade(652,242,'#617078','#131e28','#212f37'),10)
   box(x0-6,655,w+12,245,'#05070b',9);box(x0,664,w,236,shade(664,236,'#0c202a',panel,'#01090c'),7)
   for(let x of [x0+11,x0+w-11])for(let y of [676,889]){
    oval(x,y,5,'#172129');line([x-3,y-2,x+3,y+2],'#647070',1.2)
   }
   for(let i=0;i<7;i++)box(x0+23+i*49,639,40,8,'#495b67',2)
  }
  g.save();g.transform(1,-.043,0,1,0,18)
  ink(206,706,round(speed)+' M/S',36,white,'left','bold italic');ink(494,706,k.KeyC?'DRIFT':speed>171?'BOOST':'TERN',22,ice)
  let i=0
  for(let [name,v] of [['SHIELD',shield],['BOOST',boost],['THRUST',throttle*100]]){
   let j=757+i++*44;ink(198,j,name,20,white,'left');box(292,j-8,255,16,'#233441');box(292,j-8,255*v/100,16,name==='BOOST'?mint:ice)
  }
  g.restore();for(let i=0;i<3;i++){oval(800,782,178-45*i,'#255360',99-27*i);oval(800,782,176-45*i,panel,97-27*i)}
  line([633,782,967,782],'#224554');line([800,679,800,887],'#224554');line([793,789,800,769,807,789],white,1,true)
  for(let m of targets()){let [a,b]=project(m.p.position);oval(800+clamp((a-800)*.21,-159,159),782+clamp((b-450)*.3,-84,84),6,m===lock?mint:red)}
  g.save();g.transform(1,.043,0,1,0,-53);ink(1104,699,'ARDENT',23,white);ink(1316,699,'HITS  '+kills,20,gold)
  box(1166,769,177,44,'#295465');line([1342,768,1388,790,1342,813],'#295465',1,true)
  hp.forEach((h,j)=>{box(1130,744+j*64,100,28,h===100?ice:red,6);ink(1083,758+j*64,h+'%',20,h===100?white:red)})
  ink(1223,867,holdTime?'BOARDING ON HOLD':round(left)+' REMAINING',19,holdTime?red:mint)
  g.restore();for(let y=666;y<900;y+=4)box(177,y,1242,1,'#06161e47')
  if(!running) {ink(149,238,'TERN   /   01',20,ice,'left')
   ;['ARROWS   AIM','W / S    THRUST','SHIFT    BOOST','C        DRIFT'].forEach((s,i)=>ink(149,277+29*i,s,17,white,'left'))}
  let msg=over?(left<=0?'EVACUATION COMPLETE':'ENGINE LOST')+'   /   R TO RESET':!running?'T  TRACK     /     SPACE  INTERCEPT':holdTime?'IMPACT   /   BOARDING PAUSED':Math.ceil(left)+' STILL TO BOARD WREN'
  box(525,63,550,68,'#020910dd',8);ink(800,89,msg,22,holdTime?red:white)
  box(554,114,492,5,'#3b504d');box(554,114,492*(1-left/384),5,mint)
 }
 function update(dt){tick(dt);draw();hud()}
 return {...api,update,preset:reset,stats:()=>({over,left,hold:holdTime,hp,kills,selected,x,y,z,rx,ry,roll,speed,throttle})}
}
