import * as T from 'three'
import {kit,paint,paper,clamp,TAU} from './flight-kit.js'

export default function mount(env){
 const {g,on,keys:k,input,hold,button,rnd,pick,place,group,mesh,block:B,ball:S,tube:C,rod,bake,light,tex,draw,api}=kit(env,57,320)
 const {camera,scene}=api,{ink,box,oval}=paint(g)
 const {sin,cos,abs}=Math, steel=0x282338,cream=0xffebcc,yellow=0xffbc13,red=0xe41936
 const flat=c=>new T.MeshBasicMaterial({color:c}),glow=flat(0xc5ff18),white=flat(0xffffff)
 const colors=[0xe87951,0x5485b8,0xea4b3a,0x19ab99,0xf5aa3d,0xa86185,0x9d3f44,0xffc390]
 scene.background=new T.Color(0x85ddff);scene.fog=new T.FogExp2(0xc3daff,.0088)
 light(0xf3f5ff,0xc2b9fe,0xffedc1,5,8,3,2.06,2.46)
 function decal(w,h,fn){let q=paper(w,h);fn(paint(q),q);return new T.MeshBasicMaterial({map:tex(q),transparent:true})}
 const staticCity=group()
 for(let i=0;i<32;i++){
  let x=(rnd()-.5)*140,y=9+rnd()*27,z=-rnd()*290,h=2+rnd()
  S(staticCity,white,x,y,z,16,h,5)
  for(let j=-1;j<2;j++)S(staticCity,white,x+6*j,y+h*.72,z,6,h*(1.44-.48*abs(j)),4)
 }
 const pitches=[0,29,58,87,116,145,174,203,232],pads=[0,0,2,-2,-.7,2.25,-1.9,2.1,0]
 const names=['Laundry Day','Hoops','High Line','Sky Garden','Press Box','Water Works','Grand Central','Broadway']
 const shadow=decal(128,128,({oval},q)=>{let f=q.createRadialGradient(64,64,5,64,64,64);f.addColorStop(0,'#141032b0');f.addColorStop(1,'#24154400');oval(64,64,64,f)})
 const disc=new T.PlaneGeometry()
 const bloom=decal(256,128,({box},q)=>{
  let f=q.createLinearGradient(0,0,0,128)
  f.addColorStop(0,'#deff0000');f.addColorStop(.72,'#ceff002a');f.addColorStop(.89,'#deff006a');f.addColorStop(1,'#fcffccee')
  box(0,0,256,128,f)
  let a=q.createLinearGradient(0,0,256,0)
  a.addColorStop(0,'#0000');a.addColorStop(.08,'#000');a.addColorStop(.92,'#000');a.addColorStop(1,'#0000')
  q.globalCompositeOperation='destination-in';box(0,0,256,128,a)
 })
 bloom.depthWrite=false;bloom.blending=T.AdditiveBlending
 function stain(p,x,y,z,w,d){let m=mesh(p,disc,shadow,x,y,z,w,d);m.rotation.x=-Math.PI/2;return m}
 const sign=decal(1024,480,({ink,box,oval})=>{box(0,0,1024,480,'#033141');box(9,9,1006,462,'#009c9d');oval(774,230,188,'#fff7da');oval(774,230,145,'#ff9c20');oval(774,230,56,'#fff5c2')
 for(let j=0;j<35;j++){let a=rnd()*TAU,r=68+65*rnd();oval(774+r*cos(a),230+r*sin(a),8,'#fff2b1',4)}
 ink(300,100,'Brooklyn',85,'#ffe261','center','bold italic');ink(300,235,'BAGEL',155,'#fff');ink(300,375,'CLUB',130)})
 const takeoff=decal(512,512,({box,line})=>{box(0,0,512,512,'#181e39');for(let i of [26,180,334])line([30,i+90,256,i,482,i+90,482,i+148,256,i+58,30,i+148],'#d0ff16',1,true)})
 const masonry=[]
 for(let i=0;i<9;i++){
  const q=paper(512,512),{box}=paint(q)
  let c=new T.Color([...colors,0xffdc9e][i])
  box(0,0,512,512,'#'+c.getHexString())
  for(let j=0;j<32;j++)for(let k=-1;k<16;k++){
   let l=.96+.11*((sin(j*31.01+k*47.34)+1)*.5)
   let x=k*32+j%2*16,y=j*16
   box(x,y,32,16,'#e7dadd54');box(x+.8,y+1.1,30.8,14.8,'#'+c.clone().multiplyScalar(l).getHexString())
   box(x+.8,y+1.1,30.8,1,'#4d1f3630')
  }
  const map=tex(q);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(i===8?1.5:2,i===8?.73:3)
  masonry.push(new T.MeshStandardMaterial({map}))
 }
 const penthouse=decal(512,512,({box,line})=>{
  box(0,0,512,512,'#d8b098')
  for(let i=0;i<10;i++)for(let j=0;j<8;j++){
   let x=64*j+9,y=51*i+7
   box(x-3,y-3,51,42,'#a18787');box(x,y,46,36,'#6993bd');box(x,y,46,5,'#2e527b')
   box(x,y+9,46,24,'#8fc1d7');box(x,y+7,46,6+13*Math.sin(x+y),'#e6d7bccc')
   line([x+23,y,x+23,y+36],'#f9dfc9',3)
   box(x-5,y+34,57,3,'#fff6e2')
  }
 })
 penthouse.transparent=false;penthouse.map.wrapT=T.RepeatWrapping;penthouse.map.repeat.y=2
 const wallSign=decal(768,448,({box,ink,line})=>{
  box(0,0,768,448,'#271735');box(10,10,748,428,'#44264a');box(16,16,736,416,'#191331')
  ink(383,129,'RUN',204,'#ff862b')
  ink(383,319,'WILD',196,'#ffb42d')
  for(let y=0;y<448;y+=8)line([0,y,768,y],'#1e1b30bd',2)
 })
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
  C(s,steel,0,.84,0,.18,1.68)
  for(let x of [0,.48])B(s,steel,x,.86,1.69,.062,7.74,.062)
  for(let j=0;j<12;j++)B(s,steel,.24,.26+j*.4,1.69,.5,.041,.058)
  B(s,steel,.24,4.62,1.16,.74,.12,1.14)
  C(s,steel,0,5.66,0,.18,.23)
  stain(p,x-.64,y+.03,z,6.8,6.2)
 }
 function building(x,z,w,d,h,facade=true){
  let p=group(staticCity,x,h,z),col=pick(colors)
  const skin=facade?masonry[colors.indexOf(col)]:w>=16?penthouse:masonry[8]
  B(p,skin,0,-(h+20)/2-.11,0,w,h+20,d);B(p,cream,0,-.25,0,w+.24,.3,d+.24);B(p,0xaf9bb1,0,-.055,0,w+.12,.11,d+.12)
  B(p,0x88526a,0,-.61,0,w+.33,.14,d+.33)
  if(facade){
   for(let i=-6;i<=6;i++)B(p,cream,i,-.54,d*.5+.11,.36,.36,.33)
   for(let a of [-1,1]){
    B(p,cream,a*(w*.5-.39),-(h+20)*.5,0,.46,h+19.5,d+.25)
    B(p,steel,a*(w*.5-.73),-(h+20)*.5,d*.5+.16,.1,h+19.5,.12)
   }
  }else if(w>=16){
   for(let j=-4;j<=4;j++)for(let a of [-1,1])B(p,cream,w*.11*j,-(h+20)*.5,d*.5*a,.19,h+20,.54)
   for(let j=-4;j<=4;j++)for(let a of [-1,1])B(p,cream,w*.5*a,-(h+20)*.5,d*.11*j,.54,h+20,.16)
   B(p,penthouse,0,1.65,0,w*.75,3.3,d*.78)
   B(p,cream,0,3.37,0,w*.78,.25,d*.82)
  }
  if(facade)for(let a of [0,-Math.sign(x)*Math.PI/2]){
   let s=group(p);s.rotation.y=a;let n=(a?d:w)/3|0,e=(a?w:d)*.5
   for(let i=0;i<n;i++)for(let j=0;j<(h+19)/3.6;j++){
    let x=(i-(n-1)*.5)*3,y=-2.2-j*3.6
    mesh(s,disc,pick(windows),x,y,e+.035,1.56,2.3)
    B(s,cream,x,y-1,e+.135,1.54,.13,.31)
    if(j===0){
     C(s,cream,x,y+.81,e+.046,.68,.11,.68,14).rotation.x=Math.PI/2
     C(s,0x446087,x,y+.81,e+.096,.53,.08,.53,14).rotation.x=Math.PI/2
     B(s,cream,x,y+.48,e+.16,1.3,.094,.15)
    }
   }
   if(a&&rnd()<.92){for(let j=0;j<(h+16)/3.6;j++){
    let y=-3.48-j*3.6;B(s,steel,0,y,e+.7,4.3,.12,1.4);B(s,steel,0,y+1,e+1.4,4.3,.06,.06)
    for(let m=-2;m<=2;m+=.4)B(s,steel,m,y+.52,e+1.4,.05,1,.05)
    for(let m of [0,.45])rod(s,steel,[-2,y,e+m],[1,y-3.6,e+1+m],.07)
   }}
  }
  return p
 }
 for(let i=-1;i<19;i++)for(let a of [-1,1]){
  let h=rnd()*15-3,x=a>0?25:-17,z=6-i*17
  if(i<4&&a===-1)h+=6.8
  building(x,z,14,15,h);if(rnd()>.48)tower(staticCity,x-a*3,h,z)
  let y=9+18*rnd()
  building(x+a*21,z,18,16,y,false)
  for(let j=1;j<y;j+=6.4)B(staticCity,cream,x+a*21,j,z,18.14,.27,16.16)
  B(staticCity,steel,x+a*21,y+2,z,5,5,8)
 }
 for(let i=0;i<37;i++){let x=(rnd()-.5)*120,h=rnd()*35;building(x,-265-rnd()*21,9,10,h,false);if(i%3===0)C(staticCity,steel,x,h+4,-274,.3,13,0)}
 B(staticCity,0x424363,13,-20,-130,25,.1,330)
 for(let a of [6.04,16.38]){
  B(staticCity,0x9790ac,a,-19.8,-124,2.9,.42,309)
  B(staticCity,0xd2484f,a*.84+1.8,-19.94,-124,2.75,.14,309)
  for(let i=0;i<48;i++){
   let z=-i*5.6
   B(staticCity,0x563a37,a,-18.31,z,.22,3.07,.24)
   for(let j=0;j<3;j++)S(staticCity,[0x32976a,0x116850,0x54a661][j],a+sin(i+j)*.46,-16.3+j*.54,z+cos(3*j)*.5,1.04,1.02,1.06,6)
   for(let j=-5;j<=5;j++)B(staticCity,j%2?cream:i%2?0x3377c7:0xd04444,a<10?5.8:17.3,-15.73,z+j*.45,2,.13,.46,0).rotation.z=a<10?-.29:.29
  }
 }
 B(staticCity,yellow,11.28,-19.91,-130,.11,.04,330)
 for(let j=0;j<7;j++){
  const z=-22-j*34
  const p=group(staticCity,19,1.87,z);p.rotation.y=-.6
  for(let x of [-3,3]){B(p,steel,x,.71,0,.14,10,.14);rod(p,steel,[x,-4,-3],[x,2,0],.11)}
  B(p,steel,0,3,0,8.36,5.18,.32)
  mesh(p,disc,wallSign,0,3,.18,8.11,4.99)
 }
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
  let x=pick([8,10,13,14]),col=pick([yellow,red,cream]);B(staticCity,col,x,-19.3,z,1.7,1.1,3.6);B(staticCity,0x343346,x,-18.55,z,1.45,.55,2.1)
  B(staticCity,col,x,-18.23,z,1.38,.1,1.84)
  for(let a of [-1,1])for(let b of [-1,1])C(staticCity,steel,x+.88*a,-19.62,z+1.11*b,.35,.16,.35,7).rotation.z=Math.PI/2
 }
 const marks=[],arches=[]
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
  let p=building(-2.7,-s,12.5,24.7,0,false),dx=pads[i]+2.7
  if(pads[i]>0)p.position.x+=pads[i]*.91,dx-=pads[i]*.91
  mesh(p,disc,slab,0,.009,0,12.5,24.69).rotation.x=-Math.PI/2
  // A masonry fire wall below the lip catches sunlight as the runner clears each gap.
  B(p,masonry[8],0,-3.15,12.43,12.5,5.3,.13)
  for(let k=0;k<3;k++)B(p,0xefe5bd,0,-.22-k*.16,12.52,12.5,.098,.18-.035*k)
  stain(p,-6,.016,-4,6,14)
  for(let a of [-1,1]){B(p,cream,a*6.18,.16,0,.28,.32,24.7);B(p,0x50465d,0,-.58,a*12.38,12.5,.27,.15)}
  for(let m=-5;m<=5;m+=2)for(let j=0;j<5;j++)mesh(p,disc,pick(windows),m,-2.7-j*3.4,12.41,1.3,2.05)
  if(i<8){mesh(p,disc,takeoff,Math.min(4.14,pads[i+1]-p.position.x),.02,-10.43,4,3.8).rotation.x=-Math.PI/2;B(p,glow,0,.02,-12.29,12.5,.045,.12)}
  if(i){
   const floor=group(p,dx,0,8)
   C(floor,steel,0,.04,0,3,.06,3,56)
   for(let r of [2.9,1.85,.72])mesh(floor,new T.RingGeometry(r-.24,r,64),glow,0,.08,0).rotation.x=-Math.PI/2
   const pad=group(scene,pads[i],0,8-s);arches.push(pad)
   for(let a of [-1,1]){
    C(pad,glow,3.05*a,1.08,3,.065,2.15);S(pad,white,3.05*a,2.15,3,.12)
    let strip=mesh(pad,disc,bloom,3.05*a,1.09,3,2.2,.48)
    strip.rotation.z=a*Math.PI*.5
    let outside=mesh(pad,disc,bloom,3.05*a,1.09,3,2.2,.57)
    outside.rotation.z=-a*Math.PI*.5
   }
   mesh(pad,disc,bloom,0,1.05,3.05,6.08,2.1)
   mesh(pad,disc,bloom,0,-.7,4.58,6.41,1.4).rotation.z=Math.PI
   mesh(pad,disc,bloom,0,.105,3.38,6.41,2.1).rotation.x=-Math.PI*.5
   B(p,glow,dx,.09,12.36,6.5,.25,.12)
   let num=decal(256,256,({oval,ink})=>{oval(128,128,127,'#fff');oval(128,128,116,'#e41037');ink(128,131,i,163)})
   marks.push(mesh(scene,disc,num,pads[i]+2.73,3.02,-s+7,1.24,1.24))
   if(i%2){for(let a of [-1,1]){C(p,steel,a*6,1.65,2,.05,3.3);C(p,yellow,a*6,.22,2,.14,.44)}
    rod(p,steel,[-6,3.25,2],[6,3.25,2],.03);stain(p,-1,.019,1.5,13,1.7)
    for(let j=-5;j<=5;j++){
     let c=pick([0xe75e9a,red,0x2855c0,0x068883,cream])
     if(j===2||j===3||j===4){
      if(j===3){
       B(p,white,j,2.433,2,2.98,1.61,.056)
       B(p,cream,j,1.615,2,2.98,.038,.08)
       for(let m of [-1,1])B(p,cream,j+m*1.43,2.4,2.04,.027,1.57,.018)
       B(p,shadow,1.46,.04,.78,3.7,.016,1.23)
      }
     }else if(j%3===0){
      B(p,c,j,3.13,2,.71,.26,.13)
      for(let a of [-1,1])B(p,c,j+a*.19,2.44,2,.31,1.25,.11).rotation.z=.064*a
     }else{
      B(p,c,j,2.72,2,.65,1.04,.139)
      for(let a of [-1,1])B(p,c,j+a*.36,3.04,2,.33,.4,.157).rotation.z=.54*a
      B(p,cream,j,3.22,2,.24,.086,.156)
     }
     for(let a of [-1,1])B(p,yellow,j+a*.23,3.26,2,.048,.15,.156)
    }
   }else tower(p,-5,0,-3)
  }
  if(i%3===1){let b=group(p,-3.61,0,-5);b.rotation.y=.23
   for(let x of [-3,3]){B(b,steel,x,3.3,0,.14,6.6,.14);rod(b,steel,[x,0,-2],[x,5,0],.08)}
   B(b,steel,0,5,0,8.26,4.25,.26);mesh(b,disc,sign,0,5,.14,8,4)
   rod(b,steel,[-3,0,0],[3,3,0],.063);rod(b,steel,[3,0,0],[-3,3,0],.063)
   for(let j=0;j<6;j++)B(b,steel,-3+j*1.2,2.93,.63,.09,.113,1.09)
   B(b,steel,0,2.91,1.13,7,.074,.13)
  }
  for(let j=0;j<4;j++){let x=-4.75,z=-j*2.1
   B(p,0x796b85,x,.4,z,1.53,.8,1.5);B(p,cream,x,.82,z,1.61,.08,1.56);C(p,steel,x,.87,z,.55,.04)
   for(let a=0;a<TAU-.1;a+=TAU/6)B(p,0x777481,x+.23*sin(a),.9,z+.23*cos(a),.15,.032,.43).rotation.y=a+.23
   C(p,cream,x,.929,z,.086,.05)
   for(let m=-3;m<4;m++)B(p,0xaeafbb,x+m*.14,.95,z,.037,.035,.96)
   for(let j=0;j<5;j++)B(p,0x47394b,x,.18+j*.123,z+.751,1.22,.052,.039)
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
 const ribbon=group(torso,-.087,.69,.127)
 for(let i=0;i<4;i++)B(ribbon,i===3?red:yellow,-.052*i,0,.109*i,.108,.024,.152).rotation.y=-.44
 for(let {fore,calf,a} of limbs){
  S(fore,skin,-a*.053,-.351,-.028,.032,.056,.032)
  for(let i=0;i<4;i++)S(fore,skin,0,-.392,-.047+.031*i,.052,.041,.022,6)
  B(calf,cream,a*.093,-.441,-.047,.025,.046,.157,.009).rotation.x=-.148
  for(let i=0;i<5;i++)B(calf,0xf0912c,0,-.522,-.173+.06*i,.159,.016,.023)
 }
 let shade=stain(scene,0,.093,0,1.57,1.8)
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
  queue-=dt;phase+=dt*v*2.38;d+=dt*v;x=clamp(x+side*dt,-6.45,y>0?6.45:3.41+.91*Math.max(0,pads[n]))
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
  torso.rotation.y=air?.29:.177*sin(phase);torso.rotation.z=side*.032+.039*cos(phase)
  hips.rotation.y=-.098*sin(phase);ribbon.rotation.x=-.32+.18*sin(phase*2);ribbon.rotation.y=.31*sin(phase)
  for(let {leg,calf,arm,fore,a} of limbs){
   let stride=a*sin(phase)
   leg.rotation.x=(air?.57+a*.73:state==='ready'?.1:.36+stride*.79)+.5*compress
   calf.rotation.x=-(air?1.09:state==='ready'?.18:.42+.8*Math.max(0,-a*cos(phase)))-.74*compress
   arm.rotation.x=air?-.26-a*1.25:-.36-stride*.98;fore.rotation.x=air?.7:1.06
   arm.rotation.z=a*(air?.52+.24*a:.2+.042*stride)
   fore.rotation.z=-a*(air?.15:.27)
  }
  shade.visible=y>=0&& (d<=29*n+12.36||d>29*n+16.65);shade.position.set(x-.16,.097,-d)
  birds.forEach(({p,x:bx,z,w,j})=>{let a=Math.max(0,clock-1.12-j*.027);p.position.set(bx+Math.sign(bx)*a*2,.178+2.79*a,z-a*5);w[0].rotation.z=a?sin(a*23):-1.34;w[1].rotation.z=-w[0].rotation.z;p.visible=a<6})
  bits.forEach((b,i)=>{let t=clock-last;b.visible=t<.36;b.scale.setScalar(.112*(1-t/.4));b.position.set(x+cos(i*8)*(.17+t*1.4),.12+t*.48+sin(i)*.06,-d+v*t*.74+sin(i*8)*(.33+t*.6))})
  marks.forEach((m,i)=>{
   m.visible=n<=i
   arches[i].visible=n<=i
  })
  camera.position.set(x+5.12,3.14+Math.max(0,y)*.45,4.94-d)
  camera.lookAt(x+1.6,1.05+Math.max(0,y)*.09,-d-4.45);draw()
  g.clearRect(0,0,1600,900);box(24,24,534,89,'#15132aef',13)
  ink(45,70,time.toFixed(1),54,time<10?'#ff5972':'#fff','left');ink(224,53,n+'/8  '+(names[n]||'Finish'),23,'#fff','left')
  for(let i=0;i<8;i++)oval(234+i*41,87,8,i<n?'#fb3453':i===n?'#ccff1a':'#6e697b')
  if(n>0&&stamp!=='Missed pad'){
   box(24,121,368,43,'#15132acb',8)
   ink(47,143,n+'   '+names[n-1]+'   ✓',22,'#fff','left')
  }
  let t=state==='ready'?'SPACE TO RUN   /   Jump at the arrows':state==='win'?'FINISH   '+(60-time).toFixed(1)+' s   /   R to retry':state==='timeout'?'TIME UP   /   R to retry':clock-last<.8?stamp:d-n*29>8&&d-n*29<13&&!air?'JUMP':null
  if(t){box(800-9*t.length-30,771,18*t.length+60,66,'#141427e8',10);ink(800,805,t,29,'#ceff27')}
 }
 return {...api,preset,update,stats:()=>({x,y,d,v,n,time,state})}
}
