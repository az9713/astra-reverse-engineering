import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {kit,paint,paper,clamp,TAU} from './flight-kit.js'

export default function mount(env){
 const {g,on,input,keys:k,button,hold,mesh,light,api,draw,rnd,ball,bake,group,tex,cabin,block,tube}=kit(env,59,48000)
 const {camera,scene}=api,{ink,box,line,oval,shade}=paint(g)
 const {cos,sin,abs,PI,max,min,round}=Math,deg=PI/180
 cabin(true);camera.near=2;scene.background=new T.Color(0x9cd3f4);scene.fog=new T.FogExp2(0x9ebfea,.000043)
 light(0xd6e3ff,0x657cba,0xfff3e5,-1,.81,.52,1.27,2.95)
 const panel=camera.children.find(o=>o.name==='Twin yoke flight deck')
 const instruments=group(panel)
 block(instruments,0x242d34,397,411,-9,22,96,19,6)
 block(instruments,0x151a24,397,324,-12,151,88,31,16)
 block(instruments,0x303f49,397,324,3,125,53,7,6)
 block(instruments,0xe99b55,397,324,7,2,51,2)
 block(instruments,0x101923,154,-271,0,188,327,38,7)
 block(instruments,0x354856,154,-174,21,145,113,8,5)
 for(let j=0;j<3;j++){
  block(instruments,0x090e12,154,-277-43*j,20,168,29,8,4)
  for(let dir of [-1,1])tube(instruments,0x454c54,154+dir*76,-277-43*j,25,8,10).rotation.x=PI/2
 }
 bake(instruments);instruments.name='Magnetic compass and navigation stack'
 let sky=paper(32,512),palette=paint(sky)
 palette.box(0,0,32,512,palette.shade(0,310,'#123b82','#347bd5','#74b8eb','#dce9f7'))
 let dome=ball(scene,new T.MeshBasicMaterial({map:tex(sky),side:T.BackSide,fog:false}),0,0,0,22100,22100,22100,48)
 let noise=new ImprovedNoise()
 function valley(z){return sin(z*.00061)*780-506}
 function terrain(x,z){
  let distance=abs(x-valley(z)),s=clamp((distance-520)/3190,0,1),n=0,a=1.04
  for(let j=0,h=2440;j<7;j++,h*=.486,a*=.493)n+=a*(.52-abs(noise.noise(x/h,49.25,z/h)))
  let foot=distance*.38-366+noise.noise(x*.0012,120,z*.0012)*210
  let gully=Math.pow(1-abs(sin(z*.0028+sin(x*.001)*1.4)),3)*317;let r=clamp((distance-1040+sin(z*.00166)*226)/2730,0,1)
  let ridge=noise.noise(x/830,z/1130,17.4)*520+noise.noise(x/305,z/670,7.6)*228
  const fan=(x,z,scale)=>{
   const phi=Math.atan2(x,z)
   return Math.hypot(x,z)*scale*(1+.103*cos(phi*5)+.073*sin(phi*8)+.027*cos(phi*15))
  }
  let peak=3560-fan(x+1390,z+5550,.98)+600*n+ridge*.79
  let flank=2950-fan(x-860,(z+6830)*1.13,.78)+478*n+ridge*.73
  let spur=3890-fan(x-3550,(z+5410)*1.43,.86)+524*n+ridge*.71
  let spine=max(peak,flank,spur,3010-fan((x+180)*.91,z+4940,1.26)+671*n+ridge*.65)
  const basin=min(3890,foot*(1-r)+(680*s+1590*(.35+s*.65)*(.35+n)-gully+17*sin((distance+n*680)*.031))*r)
  return max(spine,basin)
 }
 const N=380,w=24000,geo=new T.PlaneGeometry(w,w,N,N);geo.rotateX(-PI/2)
 let pos=geo.attributes.position,cols=[],map=paper(N+1,N+1)
 for(let i=0;i<pos.count;i++)pos.setY(i,terrain(pos.getX(i),pos.getZ(i)))
 geo.computeVertexNormals()
 const snow=new T.Color(0xe6edff),rock=new T.Color(0xb3aba6),pine=new T.Color(0x1a4138),pasture=new T.Color(0x8ba650)
 for(let i=0;i<pos.count;i++){
  let h=pos.getY(i),x=pos.getX(i),z=pos.getZ(i),ny=geo.attributes.normal.getY(i),v=noise.noise(x/445,z/445,3.7)
  // A low-angle sun crosses the valley from the port side. Traverse the
  // height field toward the light to find each cell's mountain shadow.
  let blocked=0
  for(let a=2;a<64;a+=a<12?2:4){
   if(i%(N+1)<a||i+round(a*.52)*(N+1)>=pos.count)break
   const elevation=pos.getY(i-a+round(a*.52)*(N+1))-h-a*w/N*.81
   blocked=max(blocked,clamp(elevation/163,0,1))
  }
  let c=pine.clone().lerp(pasture,clamp(.52+v*1.7,0,1)).lerp(rock,clamp((h-1230)/275+(.68-ny)*3.5,0,1)).lerp(snow,clamp((h-2940+v*390+(ny-.74)*3680)/123,0,1)).multiplyScalar(.94+rnd()*.12)
  c.r*=1-blocked*.68;c.g*=1-blocked*.57;c.b*=1-blocked*.34
  cols.push(c.r,c.g,c.b);map.fillStyle=h<=0?'#20527d':'#'+c.multiplyScalar(.73+geo.attributes.normal.getX(i)*.45).getHexString();map.fillRect(i%(N+1),i/(N+1)|0,1,1)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 let mat=new T.MeshStandardMaterial({vertexColors:true})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;')
  s.fragmentShader=`varying vec3 vP;
float grain(vec2 q){
 vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);
 vec4 r=fract(sin(dot(i,vec2(41.,289.))+vec4(0.,41.,289.,330.))*43758.54);
 return mix(mix(r.x,r.y,u.x),mix(r.z,r.w,u.x),u.y);
}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec2 p=vec2(vP.x+.26*vP.z-.39*vP.y,vP.y+.13*vP.z);
float folds=grain(.005*p),d=grain(.014*p)+.57*grain(p*.042)+.31*grain(p*.12)+.22*grain(vP.xz*.22);
float seam=grain(vec2(.035,.004)*vec2(p.x+folds*87.+d*8.,p.y));
float bedrock=smoothstep(1030.,1540.,vP.y+430.*(folds-.5));
float tree=grain(vP.xz*.093+vP.y*.025);
float woodland=(1.-bedrock)*smoothstep(.43,.61,folds+.27*(d-1.)+.29*(tree-.5));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.078,.054)*(.28+1.48*tree),woodland*.85);
float strata=grain(vec2(p.x*.004,p.y*.036+p.x*.012+folds*1.26));
float gullies=grain(vec2(.012,.002)*vec2(p.x+vP.y*.63-60.*folds,p.y));
float rockFaces=smoothstep(.32,.452,gullies+.24*(strata-.6));
diffuseColor.rgb*=.52+.42*d+bedrock*((seam-.43)*.41+(strata-.52)*.27+(rockFaces-.69)*.377);
float drifts=smoothstep(.55,.62,diffuseColor.r+.13*(d-1.)+.09*(seam-.4))*smoothstep(1600.,2290.,vP.y);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.95,1.),drifts*.88);
diffuseColor.rgb+=vec3(.017,.027,.066)*bedrock;
diffuseColor.rgb=mix(vec3(.55,.49,.37),diffuseColor.rgb,smoothstep(0.,14.,vP.y));
`)
 }
 mesh(scene,geo,mat,0,0,0).name='Carved pass'
 let water=mesh(scene,new T.PlaneGeometry(w,w),new T.MeshPhongMaterial({color:0x128ca6,specular:0xd4f9ff,shininess:8}),0,0,0)
 water.material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float grazing=pow(1.-abs(normalize(vViewPosition).z),2.);
float ripples=fract(sin(dot(floor(vViewPosition.xy*vec2(.052,.38)),vec2(8.39,12.2)))*1509.8);
diffuseColor.rgb*=.96+.10*ripples;
diffuseColor.rgb+=vec3(.07,.16,.15)*grazing;`)
 }
 water.name='Glacial lake';water.rotation.x=-PI/2
 const cloudTex=paper(128,128),wisp=cloudTex.createRadialGradient(64,64,2,64,64,63)
 wisp.addColorStop(0,'#f8fdffc4');wisp.addColorStop(.4,'#eef7ffc1');wisp.addColorStop(1,'#dcdff400')
 cloudTex.fillStyle=wisp;cloudTex.fillRect(0,0,128,128)
 const vapor=new T.SpriteMaterial({map:tex(cloudTex),transparent:true,opacity:.48,depthWrite:false})
 for(let j=0;j<11;j++){
  let x=(rnd()-.5)*19100,z=(rnd()-.5)*19000
  for(let m=0;m<7;m++){
   const o=new T.Sprite(vapor);o.name='Thin orographic cloud';scene.add(o)
   o.position.set(x+1470*rnd(),3760+rnd()*92,z+rnd()*450);o.scale.set(650+rnd()*570,148+rnd()*178,1)
  }
 }
 let x,z,h,heading,pitch,bank,speed,power,yaw,stick,t,crash,help=false,bankInput=0,pitchInput=0
 function reset(i=0){x=i?490:20;z=i?2740:3670;h=i?1810:1220;heading=-.04;pitch=i?-.069:0;bank=i?.241:0;speed=57;power=.72;yaw=stick=t=0;crash=false;bankInput=pitchInput=0}
 reset()
 function act(key){if(key==='KeyH')help=!help;if(key==='KeyR')reset();if(['KeyW','KeyS','KeyH'].includes(key))env.play('alpinefx',.74)}
 input('ArrowLeft ArrowRight ArrowUp ArrowDown KeyA KeyD KeyW KeyS KeyR KeyH',act)
 button('Controls · H',()=>act('KeyH'));button('Level wings',()=>{pitch=bank=0;env.play('alpinefx',.67)})
 for(let [s,key] of [['Throttle + W','KeyW'],['− S','KeyS'],['Yaw left A','KeyA'],['Right D','KeyD']])hold(s,key,act)
 button('Reset · R',()=>reset())
 function drag(e){if(!e.buttons)return;let r=env.canvas.getBoundingClientRect();bankInput=clamp(3*((e.clientX-r.x)/r.width-.5),-1,1);pitchInput=clamp(3*((e.clientY-r.y)/r.height-.5),-1,1)}
 on(env.canvas,'pointerdown',e=>{env.canvas.setPointerCapture(e.pointerId);drag(e)});on(env.canvas,'pointermove',drag);on(env.canvas,'lostpointercapture',()=>bankInput=pitchInput=0)
 const axis=(a,b)=>(k[a]||0)-(k[b]||0)
 function simulate(dt){
  if(!dt||crash)return
  t+=dt;let roll=axis('ArrowRight','ArrowLeft')+bankInput,tilt=axis('ArrowDown','ArrowUp')+pitchInput
  stick+=(roll-stick)*8*dt;bank=clamp(bank+.83*dt*stick,-1.16,1.16);pitch=clamp(pitch+dt*.42*tilt,-.57,.52)
  yaw+=(axis('KeyD','KeyA')-yaw)*dt*5;heading+=(9.81*Math.tan(bank)/speed+yaw*.31)*dt
  power=clamp(power+dt*.32*axis('KeyW','KeyS'),0,1)
  speed+=((23+power*48-speed)*.29-9.8*sin(pitch))*dt;speed=clamp(speed,18,89)
  x+=sin(heading)*speed*cos(pitch)*dt;z-=cos(heading)*speed*cos(pitch)*dt;h+=sin(pitch)*speed*dt
  crash=h<=max(terrain(x,z)+25,5)||max(abs(x),abs(z))>10300
 }
 const white='#e9efe6',dark='#10151b',orange='#ff9f4c',blue='#7bcfeb'
 function bolt(x,y){oval(x,y,4,'#080c11');oval(x-.7,y-.8,3,'#828487');line([x-2,y+1,x+1,y-2],dark,1)}
 function dial(x,y,label,value,limit,n=10,r=51){
  g.save();g.translate(x,y);g.scale(r/50,r/50)
  oval(3,5,54,'#10121a99');oval(0,0,53,shade(-50,100,'#81807b','#0d1019','#12151c'));oval(0,0,47,'#03080b');oval(0,0,44,shade(-44,88,'#101212','#30312a'))
  if(label==='KNOTS'||label==='RPM'||label==='OIL'){
   for(let [a,b,c] of [[.26,.72,'#83ce97'],[.72,.83,'#ffcd56'],[.83,.86,'#f6553e']]){
    g.beginPath();g.arc(0,0,41,a*TAU-PI/2,b*TAU-PI/2);g.strokeStyle=c;g.lineWidth=3;g.stroke()
   }
  }
  let att=label==='ATT',dir=label==='HDG'
  if(att||dir){
   g.save();g.beginPath();g.arc(0,0,43,0,TAU);g.clip();g.rotate(dir?-heading:-bank)
   if(att){
    g.translate(0,pitch*88);box(-100,-120,200,120,'#4292c4');box(-100,0,200,120,'#8a4726')
    for(let j=-6;j<=6;j++){let w=j===0?60:j%2?9:19;line([-w,j*10,w,j*10],white,1.5)}
   }
   g.restore()
  }
  if(!att){
   for(let i=0;i<n*5;i++){
    let a=(dir?-heading:0)+TAU*i/(5*n)
    g.save();g.rotate(a);box(-.65,-43,1.3,i%5===0?8:4,white);g.restore()
    if(i%5===0){let val=round(i*limit/(5*n));ink(sin(a)*30,-cos(a)*30,dir?(['N','E','S','W'][val/90]||val/10):val,n>10?8:10,white)}
   }
  }
  if(att||dir){line([-22,0,-6,0,0,5,6,0,22,0],att?orange:white,3);if(dir)line([0,-18,0,17],white,3)}
  else {
   ink(0,-12,label,8,white);ink(0,15,round(value),9,white)
   g.save();g.rotate(TAU*value/limit);line([-2,10,0,-39,2,10],white,1,true);oval(0,0,4,'#b9aba0');g.restore()
  }
  g.save();g.rotate(-.37+bank*.18)
  oval(0,-19,35,shade(-36,33,'#c1e3ff03','#c1e3ff42','#e4f4ff06'),14)
  g.restore()
  const glass=g.createRadialGradient(-7,-12,19,0,0,49)
  glass.addColorStop(0,'#ffefc808');glass.addColorStop(.78,'#080c1217');glass.addColorStop(.98,'#020507b0')
  oval(0,0,47,glass)
  g.restore()
 }
 function yoke(x){
  g.save();g.translate(x,856+pitch*36)
  line([0,-86,0,5],'#75828a',18);line([3,-86,3,5],'#1f2a32',9)
  g.rotate(stick*.55+bank*.45);g.lineCap='round'
  let pts=[-147,-42,-159,3,-121,44,-47,25,0,15,52,25,121,44,159,3,147,-42]
  g.lineJoin='round';line(pts,'#0c1015',29);line(pts,shade(-50,95,'#647384','#29323e','#10171d'),24)
  for(let a of [-1,1]){line([a*155,7,a*146,-45],'#121821',35);oval(a*147,-44,15,'#29323c',11);oval(a*146,-46,10,a===-1?'#b12d20':'#14191d',7)}
  box(-46,-14,92,53,'#0d141e',12);ink(0,11,'A  /  4',13,white);g.restore()
 }
 const paintGrain=paper()
 // A static stipple layer gives the cast panel a rough enamel finish.
 for(let j=0;j<74000;j++){
  paintGrain.fillStyle=j%2?'#edf6ff1b':'#05071327'
  paintGrain.fillRect(330+rnd()*1146,554+rnd()*348,.56+rnd(),.45+rnd())
 }
 function cockpit(){
  let hdg=((heading/deg%360)+360)%360,alt=h*3.28084
  g.clearRect(0,0,1600,900)
  // Window reveals, glare shield and cowl
  let glaze=g.createRadialGradient(768,242,172,760,240,922)
  glaze.addColorStop(0,'#dae6ff00');glaze.addColorStop(.65,'#86b9ee10');glaze.addColorStop(1,'#0629568a')
  box(0,0,1600,900,glaze)
  const cowling=g.createLinearGradient(593,410,1081,454)
  for(let [n,v] of [[0,'#4a555c'],[.3,'#9fabb9'],[.55,'#ced4db'],[.64,'#7395ac'],[.9,'#bce2f2'],[1,'#61727a']])cowling.addColorStop(n,v)
  oval(851,521,268,cowling,111)
  line([0,0,0,154,296,640,26,900,395,900,409,594,223,118,231,59,505,29,1600,29,1600,0],shade(0,870,'#302c23','#656258','#4a5c65','#172b47'),1,true)
  const trim=g.createLinearGradient(100,180,253,116)
  for(let [n,c] of [[0,'#d2be94'],[.19,'#0d0e0e'],[.24,'#030509'],[.35,'#121416'],[.41,'#8f8166'],[.54,'#b3a57f'],[.8,'#465055'],[1,'#17202d']])trim.addColorStop(n,c)
  g.save();g.shadowColor='#071321cd';g.shadowBlur=16;g.shadowOffsetX=4;g.shadowOffsetY=8
  g.beginPath();g.moveTo(28,0);g.bezierCurveTo(36,122,144,303,302,625);g.quadraticCurveTo(354,691,401,603)
  g.lineTo(252,145);g.quadraticCurveTo(207,35,535,29);g.lineTo(552,0);g.fillStyle=trim;g.fill()
  g.restore()
  line([0,43,67,198,303,636,39,900],'#0d1218',16);line([295,650,41,900],'#718495',9)
  line([1600,111,1417,532,1489,582,1600,419],shade(72,502,'#262b38','#63707a','#263547'),1,true)
  line([1600,142,1471,511],'#0d1722',13)
  line([1498,565,1600,455,1600,900,1479,900],shade(493,413,'#788486','#243544','#0b1a32'),1,true)
  box(327,508,1161,485,shade(505,364,'#363639','#a7a396','#807c71','#292f35'),58)
  g.drawImage(paintGrain.canvas,0,0)
  // Strongly foreshortened glare shield and the lip under the windshield.
  g.save();g.shadowColor='#07090dd9';g.shadowBlur=18;g.shadowOffsetY=12
  g.beginPath();g.moveTo(306,572);g.quadraticCurveTo(333,472,772,462);g.bezierCurveTo(1099,450,1499,463,1514,537)
  g.quadraticCurveTo(1515,552,1466,543);g.bezierCurveTo(1220,525,652,533,306,572)
  g.fillStyle=shade(456,105,'#33333a','#1d212b','#080c11','#020508');g.fill();g.restore()
  line([343,526,699,484,1337,475,1471,503],'#a5b9d025',2)
  for(let j=0;j<24;j++)line([510+j*25,484,516+j*25,494],'#0008',3)
  for(let j=0;j<7;j++)for(let l=0;l<3;l++)bolt(375+114*j,562+115*l)
  for(let [u,v] of [[1412,620],[1412,712]]){
   oval(u,v,34,'#24292c');oval(u,v,30,'#030509')
   for(let n=-2;n<=2;n++){let span=Math.sqrt(780-81*n*n);line([u-span,v+n*9,u+span,v+n*9],'#42484d',4)}
   bolt(u+26,v+25)
  }
  dial(433,616,'KNOTS',speed*1.944,200);dial(550,616,'ATT');dial(667,616,'FT',alt,1000);dial(784,616,'VSI',speed*sin(pitch)*197,4000)
  dial(433,734,'RPM',700+power*2030,3500);dial(550,734,'HDG',hdg,360,12);dial(667,734,'OIL',57+power*15,100);dial(784,734,'FUEL',max(0,43-t*.003),50)
  box(852,548,205,356,'#090e12',9);box(854,551,201,356,shade(551,355,'#343636','#10151c','#272829'),8)
  for(let dir of [-1,1])for(let j=0;j<6;j++)box(948+dir*86,573+j*20,11,12,shade(573+j*20,12,'#636359','#191c21'),2)
  g.save();g.beginPath();g.rect(878,568,151,119);g.clip();g.translate(952,630);g.scale(1.08,1.08)
  g.drawImage(map.canvas,-(x/w+.5)*N,-(z/w+.5)*N)
  line([-2,68,-7,12,6,-45,-17,-74],'#cfd744be',1)
  for(let j of [-31,-19,1,22]){let u=sin(j)*39;oval(u,j,1.24,'#dde8ff');ink(u+4,j,String(3000+round(sin(j)*320)),7,'#fff','left')}
  g.rotate(heading)
  line([0,-8,3,5,0,3,-3,5],'#ff3fa1',2,true);g.restore()
  ink(951,701,'NAV  '+round(hdg)+'°  '+round(alt)+' FT',12,white)
  for(let j=0;j<3;j++){
   let y=721+j*48;box(862,y,186,39,'#060810',3);ink(955,y+19,['118.75  123.10','NAV   112.25','ALT   7000'][j],15,orange)
   for(let a of [-1,1]){oval(954+a*83,y+18,9,'#4b4b43');oval(954+a*83,y+19,7,dark)}
  }
  box(1107,601,277,141,dark,12);box(1112,606,267,131,'#7f8381',8);bolt(1241,626)
  for(let i=0;i<9;i++){box(421+i*39,812,22,35,dark,4);box(425+i*39,815,14,18,i<2?'#bb3020':'#91979a',3)}
  for(let [x,y,s] of [[521,801,'HB-CVA'],[647,801,'AUX PUMP'],[756,801,'STROBE'],[1156,580,'ELT  121.5']]){
   box(x-39,y-8,78,16,'#11151a',1);ink(x,y,s,9,'#d1d7d8')
  }
  line([329,564,326,900,861,900,385+bank*81,556],shade(563,337,'#0c1b3659','#0a193a72','#081426c9'),1,true)
  line([1192+bank*123,538,1492,545,1522,900,976,900],'#101c32ae',1,true)
  box(334,548,1145,352,shade(548,349,'#00040b5b','#02060c00','#0a162511','#03152d6f'),10)
  box(1143,611,185,142,'#16182566',5);box(1138,607,185,142,shade(607,142,'#a9a393','#d8cfb8','#c1bba7'),4)
  box(1138,607,185,25,'#1e374d');ink(1230,621,'HB–ALP   /   CRUISE',13,white)
  for(let [i,s] of ['ROUTE   LAKE PASS','SECTOR         03','VFR   /   DAYTIME','ALT   '+round(alt)+'   FT','IAS   '+round(speed*1.944)+'    KT'].entries())ink(1152,646+i*21,s,13,'#584a3c','left')
  box(1078,786,38,143,'#131a20',5);box(1070,875-76*power,55,27,'#1d2633',7)
  ink(1097,773,round(power*100)+'%',17,dark);yoke(585);yoke(1285)
  box(1183,0,25,99,'#343840');box(1185,0,5,93,'#9dabb1')
  g.save();g.translate(1197,123);g.rotate(-.06);g.translate(-1197,-123)
  box(1092,86,172,90,shade(86,90,'#546878','#1e3145','#06131f'),22)
  box(1119,79,157,94,shade(79,90,'#343f4a','#00040a'),20);box(1132,96,132,57,'#0b1117',9)
  for(let j=-6;j<=6;j++){let a=round(hdg/5)*5+j*5,px=1198+(a-hdg)*2;if(abs(px-1198)<60){box(px,139,1.3,9,white);if(a%20===0)ink(px,120,String((a+360)%360).padStart(3,'0'),16,white)}}
  box(1197,94,2,60,orange)
  for(let u of [1128,1267])for(let v of [90,160])bolt(u,v)
  box(1148,172,100,34,'#e4daaeee',2)
  ink(1198,181,'N    E    S    W',9,dark)
  ink(1198,196,'+1  −2   +2   −1',9,dark)
  g.restore()
  box(17,19,help?458:182,help?245:37,'#0f1626dc',8);ink(31,38,'H  /  CONTROLS',17,white,'left')
  if(help)['← →   Bank    /    ↑ ↓   Dive or climb','A D   Yaw     /    W S   Throttle','Drag the windshield to bank and pitch.','R     Reset flight','Visual study only. Terrain is fictional.'].forEach((s,i)=>ink(31,83+i*36,s,17,white,'left'))
  if(crash){box(468,311,664,86,'#121320df',9);ink(800,353,'FLIGHT ENDED   /   R TO RESET',30,white)}
 }
 function update(dt){simulate(dt);camera.position.set(x,h,z);dome.position.copy(camera.position);camera.rotation.set(pitch-.139,-heading,-bank,'YXZ');draw();cockpit()}
 return {...api,update,preset:reset,stats:()=>({x,h,z,pitch,heading,bank,power,yaw,speed,crash})}
}
