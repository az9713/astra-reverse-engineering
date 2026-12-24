import * as T from 'three'
import {kit,paint,paper,clamp,TAU} from './flight-kit.js'

export default function mount(env){
 const {g,on,keys:k,input,hold,button,rnd,pick,place,group,mesh,block:B,ball:S,tube:C,rod,bake,light,tex,draw,api}=kit(env,57,320)
 const {camera,scene}=api,{ink,box,oval}=paint(g)
 const {sin,cos,abs}=Math, steel=0x282338,cream=0xffebcc,yellow=0xffbc13,red=0xe41936
 const flat=c=>new T.MeshBasicMaterial({color:c}),glow=flat(0xc5ff18),white=flat(0xffffff)
 const colors=[0xe87951,0x5485b8,0xea4b3a,0x19ab99,0xf5aa3d,0xa86185,0x9d3f44,0xffc390]
 scene.background=new T.Color(0x79dafa);scene.fog=new T.FogExp2(0xb4e4ff,.011)
 light(0xf3f5ff,0xceb6fe,0xffedc1,5,8,2,2.18,2.1)
 function decal(w,h,fn){let q=paper(w,h);fn(paint(q),q);return new T.MeshBasicMaterial({map:tex(q),transparent:true})}
 const staticCity=group()
 for(let i=0;i<32;i++)S(staticCity,white,(rnd()-.5)*140,8+rnd()*26,-rnd()*290,16,2+rnd(),5)
 const pitches=[0,29,58,87,116,145,174,203,232],pads=[0,0,2,-2,-.7,2.25,-1.9,2.1,0]
 const names=['Laundry Day','Hoops','High Line','Sky Garden','Press Box','Water Works','Grand Central','Broadway']
 const shadow=decal(128,128,({oval},q)=>{let f=q.createRadialGradient(64,64,5,64,64,64);f.addColorStop(0,'#141032b0');f.addColorStop(1,'#24154400');oval(64,64,64,f)})
 const disc=new T.PlaneGeometry()
 function stain(p,x,y,z,w,d){let m=mesh(p,disc,shadow,x,y,z,w,d);m.rotation.x=-Math.PI/2;return m}
 const sign=decal(1024,480,({ink,box,oval})=>{box(0,0,1024,480,'#033141');box(9,9,1006,462,'#009c9d');oval(774,230,188,'#fff7da');oval(774,230,145,'#ff9c20');oval(774,230,56,'#fff5c2')
 for(let j=0;j<35;j++){let a=rnd()*TAU,r=68+65*rnd();oval(774+r*cos(a),230+r*sin(a),8,'#fff2b1',4)}
 ink(300,100,'Brooklyn',85,'#ffe261','center','bold italic');ink(300,235,'BAGEL',155,'#fff');ink(300,375,'CLUB',130)})
 const takeoff=decal(512,512,({box,line})=>{box(0,0,512,512,'#181e39');for(let i of [26,180,334])line([30,i+90,256,i,482,i+90,482,i+148,256,i+58,30,i+148],'#d0ff16',1,true)})
 let windows=[]
 for(let i=0;i<8;i++){
  let q=paper(120,152),{box}=paint(q)
  box(0,0,120,152,'#2e223f55');box(13,15,94,125,'#fff0ca');box(20,21,80,112,pick(['#325279','#5dadce','#203854','#466699']));box(20,22,80,8,'#14213c88');box(20,21,80,rnd()*45,'#e8e9df77');box(20,74,80,4,'#ffebc9');box(4,133,112,11,'#ffecdb');box(8,5,104,11,'#ffecdb');if(i<4)box(58,22,4,111,'#ffeacc')
  windows.push(new T.MeshStandardMaterial({map:tex(q)}))
 }
 function tower(p,x,y,z){
  let s=group(p,x,y,z);s.name='Timber water tower'
  for(let a of [-1,1])for(let b of [-1,1]){B(s,steel,a*.98,.82,b*.98,.14,1.65,.14);rod(s,steel,[a,.1,b],[a,1.55,-b],.05)}
  C(s,0xa75635,0,3,0,1.67,3.1,1.57,24)
  for(let j=0;j<20;j++)rod(s,0x844130,[1.67*sin(j*TAU/20),1.5,1.67*cos(j*TAU/20)],[1.57*sin(j*TAU/20),4.5,1.57*cos(j*TAU/20)],.024)
  for(let j=0;j<4;j++)C(s,steel,0,1.65+j*.9,0,1.695-j*.03,.09,1.695-j*.03,24)
  C(s,pick([steel,red,yellow]),0,5.03,0,1.83,1.16,.05,24)
 }
 function building(x,z,w,d,h,facade=true){
  let p=group(staticCity,x,h,z),col=pick(colors)
  B(p,col,0,-(h+20)/2-.11,0,w,h+20,d);B(p,cream,0,-.25,0,w+.24,.3,d+.24);B(p,0xaf9bb1,0,-.055,0,w+.12,.11,d+.12)
  if(facade)for(let a of [0,-Math.sign(x)*Math.PI/2]){
   let s=group(p);s.rotation.y=a;let n=(a?d:w)/3|0,e=(a?w:d)*.5
   for(let i=0;i<n;i++)for(let j=0;j<(h+19)/3.6;j++)mesh(s,disc,pick(windows),(i-(n-1)*.5)*3,-2.2-j*3.6,e+.035,1.56,2.3)
   if(a&&rnd()<.92){for(let j=0;j<(h+16)/3.6;j++){
    let y=-3.48-j*3.6;B(s,steel,0,y,e+.7,4.3,.12,1.4);B(s,steel,0,y+1,e+1.4,4.3,.06,.06)
    for(let m=-2;m<=2;m+=.4)B(s,steel,m,y+.52,e+1.4,.05,1,.05)
    for(let m of [0,.45])rod(s,steel,[-2,y,e+m],[1,y-3.6,e+1+m],.07)
   }}
  }
  return p
 }
 for(let i=-1;i<19;i++)for(let a of [-1,1]){
  let h=rnd()*13-5,x=a>0?25:-17,z=6-i*17
  building(x,z,14,15,h);if(rnd()>.48)tower(staticCity,x-a*3,h,z)
  let y=13+22*rnd()
  building(x+a*21,z,18,16,y,false)
  for(let j=1;j<y;j+=2.1)B(staticCity,0x41799e,x+a*21,j,z,18.14,1,16.16)
  B(staticCity,steel,x+a*21,y+2,z,5,5,8)
 }
 for(let i=0;i<37;i++){let x=(rnd()-.5)*120,h=rnd()*35;building(x,-265-rnd()*21,9,10,h,false);if(i%3===0)C(staticCity,steel,x,h+4,-274,.3,13,0)}
 B(staticCity,0x424363,13,-20,-130,25,.1,330)
 const pizza=decal(256,768,({box,ink})=>{box(0,0,256,768,'#bf2230');box(8,8,240,752,'#135b48');'PIZZA'.split('').forEach((s,j)=>ink(126,89+j*148,s,142))})
 for(let j=0;j<8;j++){
  let z=-22-j*29
  B(staticCity,steel,17,-5,z,2.2,6.5,.4);mesh(staticCity,disc,pizza,17,-5,z+.22,2.1,6.4)
  for(let a of [-1,1])B(staticCity,steel,17.5,-5+a*2.3,z-.26,4,.24,.27)
  for(let i=0;i<9;i++)B(staticCity,cream,7.5+i*1.1,-19.9,z,.65,.12,2.6)
 }
 for(let i=0;i<115;i++){
  let z=-i*2.5;B(staticCity,cream,15,-19.93,z,.14,.03,1.6)
  if(i%2)continue
  let x=pick([8,10,14,16]);B(staticCity,pick([yellow,red,cream]),x,-19.3,z,1.7,1.1,3.6);B(staticCity,0x343346,x,-18.55,z,1.45,.55,2.1)
 }
 const marks=[]
 const roofTexture=paper(1024,1024),roofPaint=paint(roofTexture)
 roofPaint.box(0,0,1024,1024,'#b2a7be')
 for(let j=0;j<24000;j++)roofPaint.box(1024*rnd(),1024*rnd(),2+rnd()*3,1+rnd()*2,rnd()<.5?'#50446220':'#ffffff20')
 for(let j=0;j<=8;j++)roofPaint.line([0,j*128,1024,j*128],'#342b4140',1.9)
 for(let j=0;j<=5;j++)roofPaint.line([j*204.8,0,j*204.8,1024],'#36254938',2)
 let slab=new T.MeshStandardMaterial({map:tex(roofTexture)})
 for(let j=0;j<7;j++){
  let x=-10+6*j,h=12+rnd()*18,z=-268-rnd()*5
  B(staticCity,pick(colors),x,h/2-4,z,5.83,h+8,7)
  for(let i=1;i<h;i+=2.15)B(staticCity,0x43587c,x,i,z+3.54,5.76,1.25,.12)
  B(staticCity,cream,x,h+.3,z,6,.61,7.4)
 }
 for(let j=0;j<5;j++){
  let w=8-j*1.5,h=20+6*j
  B(staticCity,0xa49278,10,h,-246,w,7,w)
  for(let k=0;k<5;k++)B(staticCity,0x3e6791,10+w*(k-2)*.19,h,-245.98+w*.5,.28,6.6,.14)
 }
 C(staticCity,0x795949,10,54,-246,.35,16,.02)
 pitches.forEach((s,i)=>{
  let p=building(-1.35,-s,14,24.7,0,false),dx=pads[i]+1.35
  mesh(p,disc,slab,0,.009,0,14,24.69).rotation.x=-Math.PI/2
  stain(p,-6,.016,-4,6,14)
  for(let a of [-1,1]){B(p,cream,a*6.9,.16,0,.28,.32,24.7);B(p,0x50465d,0,-.58,a*12.38,14,.27,.15)}
  for(let m=-5;m<=5;m+=2)for(let j=0;j<5;j++)mesh(p,disc,pick(windows),m,-2.7-j*3.4,12.41,1.3,2.05)
  if(i<8){mesh(p,disc,takeoff,pads[i+1]+1.35,.02,-10.43,4,3.8).rotation.x=-Math.PI/2;B(p,glow,0,.02,-12.29,14,.045,.12)}
  if(i){
   let pad=group(p,dx,0,8);C(pad,steel,0,.04,0,3,.06,3,56)
   for(let r of [2.9,1.85,.72])mesh(pad,new T.RingGeometry(r-.24,r,64),glow,0,.08,0).rotation.x=-Math.PI/2
   for(let a of [-1,1]){C(pad,glow,3.05*a,1.08,3,.065,2.15);S(pad,white,3.05*a,2.15,3,.12)}
   B(p,glow,dx,.09,12.36,6.5,.25,.12)
   let num=decal(256,256,({oval,ink})=>{oval(128,128,127,'#fff');oval(128,128,116,'#e41037');ink(128,131,i,163)})
   marks.push(mesh(scene,disc,num,dx-1.35,3.4,-s+7,1.45,1.45))
   if(i%2){for(let a of [-1,1]){C(p,steel,a*6,1.65,2,.05,3.3);C(p,yellow,a*6,.22,2,.14,.44)}
    rod(p,steel,[-6,3.25,2],[6,3.25,2],.03);stain(p,-1,.019,1.5,13,1.7)
    for(let j=-5;j<=5;j++){let c=pick([...colors,cream]);B(p,c,j,2.76,2,.7,1,.04);B(p,c,j,3.07,2,1,.35,.04);B(p,yellow,j-.23,3.26,2,.05,.15,.07)}
   }else tower(p,-5,0,-3)
  }
  if(i%3===1){let b=group(p,-4.65,0,-5);b.rotation.y=.32
   for(let x of [-3,3]){B(b,steel,x,3.3,0,.14,6.6,.14);rod(b,steel,[x,0,-2],[x,5,0],.08)}
   B(b,steel,0,5,0,8.26,4.25,.26);mesh(b,disc,sign,0,5,.14,8,4)
  }
  for(let j=0;j<4;j++){let x=-4.75,z=-j*2.1
   B(p,0x796b85,x,.4,z,1.53,.8,1.5);B(p,cream,x,.82,z,1.61,.08,1.56);C(p,steel,x,.87,z,.55,.04)
   for(let m=-3;m<4;m++)B(p,0xaeafbb,x+m*.14,.91,z,.037,.035,.96)
   stain(p,x-.4,.025,z,3,2.6)
  }
 })
 bake(staticCity);staticCity.name='East side rooftops'
 staticCity.children.forEach((o,j)=>o.name='Facade, roof or street hardware '+j)
 const hero=group(),hips=group(hero),skin=0x91462f,hair=0x22152d,navy=0x26214b
 hero.name='Runner';hips.name='Hips';S(hips,navy,0,.01,0,.227,.196,.168)
 let torso=group(hips,0,.02,0)
 C(torso,red,0,.303,0,.211,.565,.25,24).scale.z*=.76
 S(torso,red,0,.54,0,.275,.14,.194)
 for(let y of [.05,.1])C(torso,cream,0,y,0,.219,.024,.22,24).scale.z*=.78
 C(torso,skin,0,.72,0,.108,.23);C(torso,yellow,0,.67,0,.158,.085)
 let badge=decal(256,256,({ink,oval})=>{oval(128,128,127,'#fff6db');ink(128,132,'7',194,'#ec2636')})
 mesh(torso,disc,badge,0,.395,.215,.292,.29)
 S(torso,skin,0,.9,-.038,.192,.218,.2);S(torso,hair,0,.965,-.004,.208,.205,.213)
 C(torso,yellow,0,.986,-.002,.216,.045,.216,24)
 for(let j=0;j<9;j++)S(torso,hair,.091*cos(j*2.4),1.196+.051*sin(j*3),.085+.075*sin(j*2.4),.128)
 const limbs=[]
 for(let a of [-1,1]){
  S(torso,skin,a*.181,.87,-.036,.048,.065,.04)
  let arm=group(torso,a*.255,.53),fore=group(arm,0,-.325),leg=group(hips,a*.127,0),calf=group(leg,0,-.435)
  arm.name='Sleeve '+a;leg.name='Thigh '+a;calf.name='Calf and shoe '+a
  arm.rotation.z=a*.196
  for(let [p,c,r,h] of [[arm,cream,.089,.325],[fore,cream,.078,.312],[leg,navy,.117,.435],[calf,navy,.09,.392]]){
   C(p,c,0,-h*.5,0,r*.77,h,r);S(p,c,0,0,0,r)
  }
  C(arm,red,0,-.087,0,.091,.038);C(fore,red,0,-.28,0,.069,.046);S(fore,skin,0,-.35,0,.066,.089,.064)
  C(calf,cream,0,-.392,0,.068,.135);S(calf,red,0,-.443,-.053,.105,.089,.187)
  B(calf,yellow,0,-.496,-.05,.2,.052,.36,.023);B(calf,cream,0,-.44,.122,.138,.035,.018)
  limbs.push({arm,fore,leg,calf,a})
 }
 let shade=stain(scene,0,.093,0,1.17,.8)
 let birds=Array.from({length:12},(_,j)=>{
  let p=group(),w=[];S(p,0x525271,0,0,0,.12,.127,.216);S(p,steel,0,.13,-.153,.092);S(p,yellow,0,.116,-.24,.035,.028,.06)
  for(let a of [-1,1]){let t=group(p);S(t,0x898cab,a*.169,0,0,.215,.036,.123);S(t,steel,a*.354,0,.041,.101,.025,.089);w.push(t)}
  return {p,w,x:(rnd()-.5)*9,z:-9-rnd()*3,j}
 })
 const bits=Array.from({length:28},(_,i)=>S(scene,pick([white,cream,white]),0,0,0,.072))
 let d,x,v,y,vy,side,time,n,state,clock,last,phase,stamp,queue,best
 function reset(){d=-5;x=y=vy=side=clock=phase=n=queue=0;time=60;state='ready';v=7.5;last=-2;stamp=''}
 reset()
 function preset(i){reset();n=i;state='race';d=i?21:12.6;x=-.56;y=i?0:1.66;vy=i?0:1.7;clock=i?3.5:2.58;time-=clock;last=i?clock-.12:-2;phase=1.5}
 function act(code){if(code==='KeyR'){reset();return}if(state==='ready')state='race'
  else if(code==='Space')queue=.17
 }
 input('ArrowLeft ArrowRight ArrowUp ArrowDown Space KeyR',act)
 button('Run',()=>act('ArrowUp'));for(let [s,key] of [['←','ArrowLeft'],['→','ArrowRight'],['Push ↑','ArrowUp'],['Brake ↓','ArrowDown'],['Jump · Space','Space']])hold(s,key,act)
 button('Reset · R',reset);on(env.canvas,'pointerdown',()=>act('Space'))
 function move(dt){
  if(state!=='race'||dt===0)return
  clock+=dt;time=Math.max(0,time-dt);if(time===0){state='timeout';return}
  v+=((k.ArrowUp?9:k.ArrowDown?3.6:7.5)-v)*dt*6
  side+=(((k.ArrowRight||0)-(k.ArrowLeft||0))*6.2-side)*dt*11
  let end=n*29+12.35
  if(queue>0&&y===0&&d<end+.85){vy=6.6;env.play('rooftopfx',.75);queue=0}
  queue-=dt;phase+=dt*v*2.38;d+=dt*v;x=clamp(x+side*dt,-6.45,6.45)
  y+=vy*dt-6*dt*dt;vy-=12*dt
  if(y<=0&&d<=end+.83){if(vy< -2)last=clock;y=vy=0}
  if(y<=0&&d>=end+4.3&&y>-.6&&abs(x-pads[n+1])<=3.04){
   n++;last=clock;stamp=names[n-1];vy=y=0;if(n===8){state='win';if(!best||time>best)best=time}
  }
  if(y< -2.25){stamp='Missed pad';x=pads[n];d=n*29;v=7.5;y=vy=side=0;last=clock}
 }
 function update(dt){
  move(dt)
  let air=y>.01||vy>1,compress=Math.max(0,1-(clock-last)*5)
  hero.position.set(x,y,-d);hero.rotation.y=-side*.065
  hips.position.y=.94+(air?-.08:.035*cos(phase*2))-.154*compress;torso.rotation.x=-.168-compress*.37
  for(let {leg,calf,arm,fore,a} of limbs){
   let stride=a*sin(phase)
   leg.rotation.x=(air?.57+a*.73:state==='ready'?.1:.36+stride*.79)+.5*compress
   calf.rotation.x=-(air?1.09:state==='ready'?.18:.42+.8*Math.max(0,-a*cos(phase)))-.74*compress
   arm.rotation.x=air?-.26-a*1.25:-.36-stride*.98;fore.rotation.x=air?.7:1.06
  }
  shade.visible=y>=0&& (d<=29*n+12.36||d>29*n+16.65);shade.position.set(x-.16,.097,-d)
  birds.forEach(({p,x:bx,z,w,j})=>{let a=Math.max(0,clock-1.12-j*.027);p.position.set(bx+Math.sign(bx)*a*2,.178+2.79*a,z-a*5);w[0].rotation.z=a?sin(a*23):-1.34;w[1].rotation.z=-w[0].rotation.z;p.visible=a<6})
  bits.forEach((b,i)=>{let t=clock-last;b.visible=t<.36;b.scale.setScalar(.112*(1-t/.4));b.position.set(x+cos(i*8)*(.17+t*1.4),.12+t*.48+sin(i)*.06,-d+v*t*.74+sin(i*8)*(.33+t*.6))})
  marks.forEach((m,i)=>m.visible=n<=i)
  camera.position.set(x+2.46,3.57+Math.max(0,y)*.51,5.57-d)
  camera.lookAt(x+1.69,1.21+Math.max(0,y)*.38,-d-3.6);draw()
  g.clearRect(0,0,1600,900);box(24,24,534,89,'#15132aef',13)
  ink(45,70,time.toFixed(1),54,time<10?'#ff5972':'#fff','left');ink(224,53,n+'/8  '+(names[n]||'Finish'),23,'#fff','left')
  for(let i=0;i<8;i++)oval(234+i*41,87,8,i<n?'#fb3453':i===n?'#ccff1a':'#6e697b')
  let t=state==='ready'?'SPACE TO RUN   /   Jump at the arrows':state==='win'?'FINISH   '+(60-time).toFixed(1)+' s   /   R to retry':state==='timeout'?'TIME UP   /   R to retry':clock-last<.8?stamp:d-n*29>8&&d-n*29<13&&!air?'JUMP':null
  if(t){box(800-9*t.length-30,771,18*t.length+60,66,'#141427e8',10);ink(800,805,t,29,'#ceff27')}
 }
 return {...api,preset,update,stats:()=>({x,y,d,v,n,time,state})}
}
