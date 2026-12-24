import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {studio,V,PI,TAU,mesh,group,box,cloth,pipe,paint,free,clamp,drag,round,plate,instances,rand} from './models-common'

export default function mount({canvas,ui,play}){
 const app=studio(canvas,20,'radial-gradient(ellipse at 53% 37%,#e4ebe6,#c6d3cf 63%,#aabbb8)','color:#101f1c;font-family:Arial,sans-serif')
 const {scene,camera,renderer,cover,sun}=app
 renderer.localClippingEnabled=true
 const room=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer),env=pm.fromScene(room,.035)
 scene.environment=env.texture;scene.environmentIntensity=.74;room.dispose();pm.dispose()
 scene.add(new T.HemisphereLight(0xfffdfa,0x829499,.96))
 sun(-8,11,11,2,0xfff6e9,7);sun(3,4,-5,1.2,0xe2efff)
 camera.position.set(-.52,1.95,24);camera.lookAt(-.52,-.12,0)
 const shade=mesh(scene,new T.PlaneGeometry(65,65),new T.ShadowMaterial({opacity:.25,color:0x112627}),0,-3.58,0)
 shade.rotation.x=-PI/2;shade.receiveShadow=true
 const front=new T.Plane(),back=new T.Plane(),rims=[];let laminate
 let object,cloud,whole,choice=0,cut=.67,turn=.082,view=.32,auto=false,clock=0,direction=1,reach=0
 const labels=['Smartphone','Ceramic cup','Pencil']
 const lists=[['Glass','Aluminium','Silicon','Copper','Lithium','Plastics'],['Clay','Glaze','Pigment'],['Cedar','Graphite','Lacquer','Aluminium','Rubber']]
 const palettes=[[0xdeb0de,0xe0e7ef,0x15243e,0xd16a2e,0x9f9393,0x165243],[0xd29a78,0xfffcdf,0x154774],[0xc49363,0x353344,0xeea926,0xd0d4df,0xe37c79]]
 cover.innerHTML=`<style>.atoms button,.atoms button:hover{border:0;background:none;color:inherit;padding:.27em 0;font-size:inherit;display:block;font-weight:500}.atoms button:hover{text-decoration:underline}.atoms .chosen{font-weight:800}.atoms{font:600 1.05cqw/1.45 Arial;position:absolute;inset:4% 3% 2.5%}.atoms button,.atoms input{pointer-events:auto}.atoms input{accent-color:#182723;width:27cqw;max-width:none;margin:0 1.1cqw;height:1.6cqw}.atoms .objects{position:absolute;right:0;top:0;display:grid;justify-items:end;gap:0}.atoms .cutbar{display:flex;align-items:center;position:absolute;bottom:0;left:50%;transform:translateX(-50%)}.atoms .cutbar button{font-weight:700}</style>
 <div class=atoms><div style="font-size:3.3cqw;letter-spacing:-.14cqw;font-weight:700" class=title></div><div class=list style="margin-top:1cqw"></div><div class=objects role=group aria-label="Choose object"></div><div class=cutbar><button>Reunite</button><input type=range aria-label="Material cut" min=0 max=1000><button>Reveal</button></div><button style="position:absolute;bottom:0;right:0;font-weight:700" class=turn>Turn the cut ↻</button><div style="position:absolute;bottom:0;left:0;font-size:.93cqw;font-weight:400">Material study · illustrative</div></div>`
 const $=s=>cover.querySelector(s),range=$('input')
 ui.innerHTML='<button data-auto>Automatic cut</button><label>Cut angle <input type=range min="-180" max="180" value="5"></label><label>Rotate object <input type=range min="-180" max="180" value="18"></label><button>Face forward</button>'
 const [go,face]=ui.querySelectorAll('button'),[angle,yaw]=ui.querySelectorAll('input')
 function fx(){play('phonefx',.8)}
 function enable(a){auto=a;go.classList.toggle('active',a)}
 go.onclick=()=>{enable(!auto);fx()};face.onclick=()=>{view=0;yaw.value=0;fx()}
 angle.oninput=()=>turn=angle.value*PI/180;yaw.oninput=()=>view=yaw.value*PI/180
 $('.turn').onclick=()=>{turn=(turn+PI*1.25)%TAU-PI;angle.value=turn*180/PI;fx()}
 function scrub(x){enable(false);cut=clamp(x)}
 range.oninput=()=>scrub(range.value/1000);range.onchange=fx
 const ends=cover.querySelectorAll('.cutbar button');ends.forEach((b,i)=>b.onclick=()=>{scrub(i);fx()})
 drag(canvas,(dx,dy)=>scrub(cut+(dx*Math.cos(turn)*1.78-dy*Math.sin(turn))*1.85),fx)
 labels.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{choose(i);fx()};$('.objects').append(b)})
 const blade=group(scene)
 const edge=new T.LineLoop(new T.BufferGeometry().setFromPoints(round(.32,7.32,.135).getPoints(16)),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.68}))
 blade.add(edge)
 function choose(i){
  if(object){free(object);scene.remove(object)}
  choice=i;object=group(scene);whole=group(object);cloud=group(object);laminate=group(object);rims.length=0
  $('.title').textContent=labels[i]
  $('.list').innerHTML=lists[i].map((s,n)=>'<div style="line-height:1.85"><i style="background:#'+palettes[i][n].toString(16).padStart(6,'0')+';border-radius:50%;display:inline-block;width:.59em;height:.59em;margin-right:.58em"></i>'+s+'</div>').join('')
  ;[...$('.objects').children].forEach((b,n)=>b.classList.toggle('chosen',i===n))
  const silver=cloth(0xbec5ca,{metalness:.94,roughness:.23}),black=cloth(0x101019,{metalness:.55,roughness:.22}),lens=cloth(0x132538,{metalness:.8,roughness:.14})
  function lathe(arr,mat,n=64){return mesh(whole,new T.LatheGeometry(arr.map(([r,y])=>new T.Vector2(r,y)),n),mat)}
  if(i===0){
   const display=paint(768,1620,(c,w,h)=>{
    let g=c.createLinearGradient(0,0,0,1080)
    ;['#12253c','#593743','#ba4930','#ffba5a'].forEach((v,n)=>g.addColorStop(n/3,v))
    c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ffdf90';c.beginPath();c.arc(553,781,86,0,TAU);c.fill()
    ;['#ac4125','#761b3a','#470f33','#220d2a'].forEach((v,j)=>{
     c.fillStyle=v;c.beginPath();c.moveTo(0,h)
     for(let x=0;x<=w;x+=2)c.lineTo(x,940+j*170+74*Math.sin(x*.0052+j*1.74)+19*Math.cos(.003*x+j)-x*.085)
     c.lineTo(w,h);c.fill()
    })
    c.textAlign='center';c.fillStyle='white';c.font='bold 48px Arial';c.fillText('Tuesday 14 May',384,225);c.font='bold 210px Arial';c.fillText('10:24',384,438)
    c.beginPath();c.roundRect(269,1571,230,10,5);c.fill()
   })
   mesh(whole,plate(round(2.91,6.08,.49),.255,.069,16),silver,0,0,0,'Milled chassis')
   mesh(whole,plate(round(2.94,6.1,.48),.044,.03,14),black,0,0,.19,'Glass bezel')
   let screen=plate(round(2.78,5.95,.42),.012,.003,18),pos=screen.attributes.position,uv=screen.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,pos.getX(j)/2.78+.5,pos.getY(j)/5.95+.5)
   mesh(whole,screen,new T.MeshBasicMaterial({map:display}),0,0,.244,'OLED')
   mesh(whole,plate(round(.79,.221,.11),.008,.009,10),black,0,2.748,.26)
   const disc=(x,y,z,r,m)=>{mesh(whole,new T.CylinderGeometry(r,r,.024,36),m,x,y,z).rotation.x=PI/2}
   disc(.255,2.75,.269,.072,lens);disc(.257,2.76,.281,.042,black)
   box(whole,black,.58,.018,.025,0,3,.248)
   mesh(whole,plate(round(2.91,6.09,.46),.045,.022,10),cloth(0x344455,{metalness:.5}),0,0,-.184)
   mesh(whole,plate(round(1.15,1.2,.22),.074,.028,10),silver,.746,2.309,-.239)
   for(let [x,y] of [[.492,2.56],[1.025,2.16]]){disc(x,y,-.295,.25,black);disc(x,y,-.31,.192,lens);disc(x,y,-.329,.108,black);disc(x-.05,y+.08,-.34,.024,silver)}
   disc(.46,2.051,-.29,.112,cloth(0xf4efd9))
   for(let s of [-1,1])for(let y of s<0?[1.38,.66]:[.96]){box(whole,black,.045,.58,.143,1.518*s,y,0);box(whole,silver,.069,.54,.124,1.527*s,y,0,.03)}
   for(let j=-6;j<=6;j++)if(Math.abs(j)>2)mesh(whole,new T.CylinderGeometry(.037,.037,.012,18),black,j*.132,-3.11,0)
   const port=round(.51,.146,.069);port.holes.push(round(.461,.108,.052))
   mesh(whole,plate(port,.037,.003,12),silver,0,-3.121,0,'USB surround').rotation.x=PI/2
   box(whole,black,.457,.017,.108,0,-3.114,0)
   box(whole,silver,.329,.019,.026,0,-3.132,0)
   for(let j=-6;j<=6;j++)if(Math.abs(j)>2)mesh(whole,new T.TorusGeometry(.041,.008,6,20),silver,j*.132,-3.119,0,'Speaker perforation').rotation.x=PI/2
   // Nested section ribbons track the cutting plane through the rounded display.
   for(let [width,z,color,name] of [[.136,.254,0x6f5541,'Perimeter seal'],[.116,.26,0xb89c73,'Shield'],[.086,.266,0xffdda4,'Flex'],[.059,.272,0xd89948,'Conductor'],[.034,.278,0xffeeb6,'Bond'],[.014,.284,0xe1f9fb,'Glass edge']]){
    let clip=new T.Plane()
    rims.push([width,clip])
    let layer=cloth(color,{metalness:.27,roughness:.31,clippingPlanes:[front,clip]})
    mesh(laminate,plate(round(2.965,6.125,.49),.004,.001,14),layer,0,0,z,name)
   }
  }else if(i===1){
   const glaze=cloth(0xfffdeb,{roughness:.17}),band=cloth(0x134d70,{roughness:.2})
   lathe([[0,-1.96],[1.46,-1.96],[1.48,-2.02],[1.64,-2.02],[1.65,-1.97],[1.78,-1.91],[1.88,-1.76],[1.95,1.89],[1.92,1.985],[1.85,2],[1.8,1.94],[1.72,-1.63],[1.62,-1.76],[0,-1.76]],glaze)
   for(let t of [-1.57,-1.47,.91,1.15,1.58]){const r=1.881+(t+1.76)*.0195;lathe([[r,t],[r+.012,t],[r+.012,t+.042],[r,t+.042]],band)}
   mesh(whole,pipe([[1.75,1.36,0],[2.58,1.37,0],[3.05,.89,0],[2.92,.07,0],[2.44,-.63,0],[1.75,-1.05,0]],.207,36,16),glaze)
  }else{
   mesh(whole,new T.CylinderGeometry(.367,.367,4.88,6),cloth(0xf2ae13),0,-.064,0)
   lathe([[0,3.21],[.357,2.38],[0,2.38]],cloth(0xd7a87e),6);lathe([[0,3.24],[.103,2.99],[0,2.99]],black,6)
   lathe([[0,-2.91],[.38,-2.91],[.38,-2.4],[0,-2.4]],silver)
   for(let y of [-2.85,-2.78,-2.54,-2.48])mesh(whole,new T.TorusGeometry(.38,.018,8,36),silver,0,y,0).rotation.x=PI/2
   lathe([[0,-3.18],[.294,-3.18],[.35,-3.12],[.35,-2.89],[0,-2.89]],cloth(0xd86e68))
  }
  const R=rand(147),r=()=>R()-.5,buckets=[[],[],[],[],[]]
  for(let k=0;k<(i===2?1950:6000);k++){
   let y=r()*(i===0?6.19:i===1?4:6.38),x,z,m
   if(!i){
    x=r()*(Math.abs(y)>2.75?2.68:3.08);z=r()*.56
    m=R()<.11?3:Math.abs(x)>1.22||Math.abs(y)>2.79?1:y>1?(x<0?2:5):x<-.16?0:x<.58?4:2
   }else if(i===1){
    let a=TAU*R();x=Math.cos(a)*1.846;z=Math.sin(a)*1.846
    if(R()<.11){x=1.84+1.17*Math.abs(Math.sin(a));y=.17+1.2*Math.cos(a);z=r()*.24}
    m=y>.91&&y<1.58?2:R()<.44?1:0
   }else{
    let w=y>2.4?(3.27-y)*.8:.74;x=r()*w;z=r()*w;m=y< -2.9?4:y< -2.4?3:y>3||Math.abs(x)<.105?1:Math.abs(x)>.24&&y<2.39?2:0
   }
   let fine=R()>.132,smoke=R()**11
   let col=new T.Color(palettes[i][m]).multiplyScalar(.46+R()*.7),type=fine?0:!i&&m===3?4:!i&&m===0?3:m===2?2:1
   if(fine&&R()<.29)col.set([0x221b24,0xd98f47,0xeac784,0xe5e4da][Math.floor(R()*4)])
   if(!i&&m===1&&!fine)col.set(R()<.78?0x9b391f:0xef8752)
   let s=(fine?.006+R()**2*.032:.065+R()**1.5*.194)*(i===2?.65:1)
   buckets[type].push([x*1.125+r()*(.23+smoke*2.1),y*1.047+r()*(.2+smoke*.65),z+r()*(.77+smoke),s,type===3?s*2.2:s,type===3?s*.28:s,col,r()*4,r()*6,r()*6])
  }
  const wire=pipe([[-1,-3,0],[-.25,-1,.5],[.65,.28,-.3],[.5,1,.45],[-.76,2.7,0]],.125,13,5)
  ;[new T.IcosahedronGeometry(1,0),new T.DodecahedronGeometry(1),new T.IcosahedronGeometry(1),new T.OctahedronGeometry(1),wire].forEach((geo,n)=>{
   if(!buckets[n].length){geo.dispose();return}
   instances(cloud,geo,cloth(0xffffff,{metalness:[.16,.4,.5,.24,.77][n],roughness:.29,flatShading:n!==4}),buckets[n],['Grains','Aggregates','Crystals','Shards','Copper filaments'][n])
  })
  for(let g of [whole,cloud])g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material.clippingPlanes=[g===whole?front:back];o.material.clipShadows=true}})
 }
 choose(0)
 function update(dt){
  clock+=dt
  if(auto){cut+=dt*direction*.18;if(cut>=1||cut<=0){direction*=-1;cut=clamp(cut)}}
  object.rotation.y=view;object.position.y=choice===1?-1:0
  cloud.position.set(.044*Math.sin(clock*1.51),.046*Math.sin(clock*1.7),.046*Math.cos(clock*1.4))
  cloud.rotation.y=.028*Math.sin(clock*.81)
  const a=Math.cos(turn),b=Math.sin(turn)
  reach=(choice===1?3.23:choice===2?.98:1.95)*Math.abs(a)+3.56*Math.abs(b)
  let center=(cut*2-1)*reach
  front.normal.set(a,b,0);front.constant=-center;back.copy(front).negate()
  laminate.visible=cut>0&&cut<1;for(let [w,p] of rims){p.copy(back);p.constant+=w}
  blade.position.set(a*center,b*center,.64);blade.rotation.z=turn
  blade.visible=cut>0&&cut<1;whole.visible=cut<1;cloud.visible=cut>0
  if(!cut)front.constant=20;if(cut===1)back.constant=20
  $('.list').style.opacity=clamp(cut*9);range.value=cut*1000
  shade.visible=!scene.overrideMaterial;renderer.render(scene,camera)
 }
 function preset(i){choose(0);clock=0;enable(false);view=.32;turn=.082;angle.value=5;yaw.value=18;cut=i?0:.669}
 return {...app,preset,update,dispose(){env.dispose();app.dispose()}}
}

