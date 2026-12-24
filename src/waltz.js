import * as T from 'three'
import {studio,V,group,mesh,cloth,paint,rand,instances,PI,TAU,drag,clamp,mix,plate} from './models-common'

export default function mount({canvas,ui,play,resume}){
 const app=studio(canvas,46,'#f3ce96'),{renderer,camera,scene,cover,sun,listen}=app
 const R=rand(371),pick=arr=>arr[Math.floor(R()*arr.length)],sin=Math.sin,cos=Math.cos
 scene.fog=new T.FogExp2(0xe9c790,.0109)
 scene.add(new T.HemisphereLight(0xfff5eb,0xb58e73,1.25))
 sun(-6,13,7,1.83,0xfff5e6);sun(7,5,-8,.99,0xfff5e4)
 const plaster=0xfff1d8,gilt=0xcf893b,gold=0xf4be67,wine=0x6a141b,red=0x9e1d20,shadow=0x633625
 const parquet=paint(512,512,(c,W,H)=>{
  c.fillStyle='#774223';c.fillRect(0,0,W,H);c.translate(256,256)
  function shape(col,...points){c.fillStyle=col;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();c.strokeStyle='#53271199';c.lineWidth=2;c.stroke()}
  for(let i=0;i<4;i++){
   shape('#a06138',[-253,-253],[253,-253],[196,-196],[-196,-196])
   shape('#f2c077',[-225,-225],[225,-225],[219,-219],[-219,-219])
   shape('#d99d60',[-196,-196],[196,-196],[0,0])
   shape('#a66d3d',[-196,-196],[-19,-196],[-85,-88])
   for(let j=0;j<320;j++){
    c.fillStyle=R()<.5?'#ffebb71e':'#38110319'
    c.fillRect(R()*346-212,R()*245-249,R()*139,R()*4)
   }
   c.rotate(PI/2)
  }
  for(let i=0;i<8;i++){
   shape('#f0c480',[0,0],[46,62],[0,191])
   shape('#874c27',[0,0],[-46,62],[0,191])
   c.rotate(PI/4)
  }
 })
 parquet.wrapS=parquet.wrapT=T.RepeatWrapping;parquet.repeat.set(20,28)
 const floor=mesh(scene,new T.BoxGeometry(40,.32,56),cloth(0xcea884,{map:parquet,roughness:.41}),0,-.165,0,'Star parquet')
 const mat=new T.MeshLambertMaterial(),glow=new T.MeshBasicMaterial({color:0xfff4d6})
 // Illumination from the chandelier pools and sconces, with an edge glint on gilt.
 // Bake the periodic terms in world space instead of looping over 180 lights.
 for(const surface of [mat,floor.material])surface.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 palace;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  vec4 pal=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   pal=instanceMatrix*pal;
  #endif
  palace=(modelMatrix*pal).xyz;
  #include <project_vertex>`)
  shader.fragmentShader='varying vec3 palace;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 u=palace;
   float side=abs(u.x);
   float band=cos((u.z+23.)*.785398);
   float lamp=1./(1.+.07*pow(abs(side-11.8),2.)+.04*pow(abs(u.y-12.1),2.)+1.1*(1.-band));
   float foot=smoothstep(0.,1.55,u.y);
   float wall=smoothstep(12.,18.6,side);
   float darken=(.52+.46*foot)*(1.-wall*.23);
   float glint=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   float trim=smoothstep(.23,.58,diffuseColor.r-diffuseColor.b);
   vec3 sunlight=vec3(1.,.82,.55);
   ${surface===mat?`
   outgoingLight*=darken*(.89+lamp*1.37+.09*sin(u.z*.63+u.x*.4)+.29*smoothstep(9.,17.,u.y));
   outgoingLight+=sunlight*glint*(.055+.29*trim)*(.62+lamp)*darken;
   if(side>13.78 && side<15.59 && u.y<12.7 && u.y>1.35){
    float grain=sin(u.y*7.+sin(u.z*9.)*2.+sin(21.*u.x+u.y*1.5))+sin(36.*u.y+sin(13.*u.z));
    outgoingLight*=.84+.071*grain+.12*cos(u.y*1.9+u.z*12.);
   }`:`
   outgoingLight*=.85+.32*lamp-.29*wall;
   outgoingLight+=sunlight*(.045+.022*band)*glint;`}
   #include <opaque_fragment>`)
 }
 const blocks=[],poles=[],beads=[],spires=[],flames=[],pearls=[],rims=[],arches=[],crystals=[],glows=[],vaults=[],rings=[],fronds=[]
 const panel=(...a)=>blocks.push(a)
 const post=(x,z,y,h,r,color)=>poles.push([x,y,z,r,h,r,color])
 function rail(x,y,z,w,along=false){
  for(let i=0;i<=Math.floor(w*3.6);i++){
   let a=i/Math.floor(w*3.6)*w-w/2,X=x+(along?0:a),Z=z+(along?a:0)
   post(X,Z,y+.47,.87,.034,gold);beads.push([X,y+.52,Z,.075,.19,.075,plaster])
  }
  for(let [dy,c,r] of [[.07,gold,.14],[.92,plaster,.128],[1,wine,.075]])panel(x,y+dy,z,along?.155:w,r,along?w:.155,c)
 }
 function lamp(x,y,z,r,count=16,height=18.7){
  post(x,z,(height+y)/2,height-y,.029,gold);post(x,z,y,.97*r,.073*r,gold)
  for(let [dy,d] of [[-.18,.98],[.06,1],[.43,.54],[-.55,.41]]){
   rings.push([x,y+dy*r,z,r*d,r*d,.7*r,gold,PI/2])
  }
  for(let i=0;i<count;i++){
   let t=i*TAU/count,X=x+cos(t)*r,Z=z+sin(t)*r
   spires.push([X,y+.132*r,Z,.068*r,.24*r,.068*r,gold])
   post(X,Z,y+.29*r,.23*r,.026*r,plaster)
   flames.push([X,y+.453*r,Z,.033*r,.109*r,.032*r,0xfffee0]);glows.push(X,y+.45*r,Z)
   for(let j=0;j<6;j++){
    let u=j/6,k=.34+.645*cos(u*PI/2)
    crystals.push([x+k*r*cos(t),y-(.213+.427*sin(u*PI/2))*r,z+k*r*sin(t),r*.043,r*.087,r*.046,0xfff6d8])
    if(j%2===0)pearls.push([x+r*cos(t)*(1-.67*u),y+(.091+u*u*.96)*r,z+r*sin(t)*(1-.67*u),.046*r,.084*r,.046*r,0xfff3c9])
   }
  }
  crystals.push([x,y-.67*r,z,.139*r,.29*r,.138*r,gold])
 }
 panel(0,16.8,-25.75,40,4.32,.36,plaster)
 for(let bay=-6;bay<=7;bay++)panel(0,19,bay*4,40,.48,4.004,plaster)
 panel(0,9.3,-26,40,18.7,.42,wine)
 panel(0,9.3,32,40,18.7,.42,wine)
 for(let s of [-1,1]){
  panel(19.4*s,9.3,29,.52,18.7,6,wine)
  for(let j=0;j<5;j++){
   let x=(6.74+2.13*j)*s
   panel(x,2.35,-20.04,1.91,3.89,.14,0xd5b083)
   for(let dx of [-.87,.87])panel(x+dx,2.35,-19.95,.041,3.84,.067,gilt)
   for(let dy of [-1.89,1.89])panel(x,2.35+dy,-19.95,1.74,.043,.067,gold)
  }
 }
 panel(0,2.35,-23,38,4.7,5.85,0xe1bc8c)
 // The gallery stair divides at the landing and turns towards both balconies.
 for(let s of [-1,1])for(let i=0;i<14;i++){
  const x=s*(7.06+.61*i),y=4.7+.137*(i+1)
  panel(x,(y+4.7)/2,-21.43,.65,y-4.7,2.81,plaster)
  panel(x,y+.014,-21.42,.63,.046,1.79,red)
  post(x,-19.98,y+.49,.97,.053,plaster)
  beads.push([x,y+.44,-19.98,.089,.182,.089,gilt])
  panel(x,y+.99,-19.98,.675,.121,.13,wine,0,0,s*.219)
 }
 for(let i=0;i<25;i++){
  let z=-14-i*.25,h=(i+1)*.188
  panel(0,h/2,z,10.9,h,.28,plaster)
  panel(0,h+.016,z,4.7,.054,.275,red);panel(0,h-.084,z+.148,4.7,.24,.033,red)
  for(let s of [-1,1]){
   panel(s*2.17,h+.047,z,.056,.016,.25,gold)
   post(s*5.32,z,h+.5,1,.052,plaster)
   panel(s*5.32,h+.975,z,.138,.115,.323,wine,.645)
   if(i%12===0)lamp(s*5.32,h+1.41,z,.33,7,h+1.5)
  }
 }
 panel(0,4.72,-23,4.7,.06,5.9,red)
 for(let s of [-1,1]){
  rail(s*6.04,4.7,-20.11,1.32)
  panel(s*19.4,9,0,.55,18.6,52,wine)
  panel(s*17.33,6.39,0,4.1,.44,52,plaster)
  rail(s*15.63,6.6,0,51,true)
  for(let x of [5,9,13,17]){
   panel(s*x,9,-25.45,.77,12,.52,plaster)
   for(let h of [6,14.4])panel(s*x,h,-25.45,1.08,.67,.78,gold)
   if(x===17)continue
   panel(s*(x+1.99),11.17,-25.68,2.32,6.34,.12,0x374065)
   for(let a=-3;a<=3;a++)panel(s*(x+1.99),11.17+a,-25.51,2.38,.068,.1,gold)
   panel(s*(x+1.99),11.17,-25.55,.094,6.35,.08,plaster)
  }
  for(let [y,d,c] of [[.34,.57,plaster],[6.16,.18,gilt],[13.76,.42,gold],[14.3,.85,plaster],[14.84,.15,gold],[17.9,.27,gilt]]){
   panel(s*(y===6.16?15.47:17.25),y,0,y===6.16?.55:4.2,d,52,c)
   if(s===1&&y>=13)panel(0,y,-25.48,39,d,1,c)
  }
  for(let z=-23;z<=25;z+=4){
   let x=14.68*s
   panel(x,.548,z,1.53,1.12,1.53,0xe0bc89)
   post(x,z,7.21,11.92,.52,plaster)
   for(let j=0;j<14;j++){let t=TAU*j/14;post(x+.511*cos(t),z+.511*sin(t),7.2,11.5,.045,0xebcd98)}
   for(let [y,h,r,c] of [[1.12,.13,.86,gold],[1.32,.26,.73,plaster],[1.53,.14,.61,gilt],[12.73,.15,.62,gold],[13.51,.24,.83,gold]])post(x,z,y,h,r,c)
   spires.push([x,13.08,z,.78,.81,.78,gold])
   for(let j=0;j<8;j++){let t=TAU*j/8;beads.push([x+.68*cos(t),13.23,z+.68*sin(t),.13,.258,.13,gilt])}
   if(s===1){
    panel(0,18.49,z,22.18,.34,.43,0xe2bd80)
    for(let s of [-1,1])panel(s*4.68,18.38,z,1.36,.3,4.03,plaster)
   }
   vaults.push([s*11,14.8,z,3.81,3.68,.99,gilt,0,s===1?0:PI])
   if(z>=25)continue
   for(let y of [3,9.5,16.03]){
    let h=y>15?1.69:4.25
    panel(s*19.035,y,z+2,.15,h,2.84,y>15?wine:0x51493d)
    for(let j=-1;j<=1;j++){
     panel(s*18.93,y+j*h*.29,z+2,.05,.037,2.81,0xe2c186)
     panel(s*18.93,y,z+2+j*.82,.05,h,.033,0xe2c186)
    }
    for(let f of [-1,1])panel(s*18.94,y,z+2+f*1.44,.19,h,.137,gold)
    arches.push([s*18.95,y+h/2,z+2,1.435,.93,1,gold,0,PI/2])
    arches.push([s*18.86,y+h/2,z+2,1.56,1.07,1,gilt,0,PI/2])
    beads.push([s*18.75,y+h/2+.96,z+2,.16,.245,.236,gold])
    if(y<15){
     for(let f of [-1,1]){
      const zz=z+2+f*1.38,xx=s*18.27
      post(xx,zz,y+.49,.65,.052,gold)
      beads.push([xx,y+.91,zz,.065,.126,.068,0xfffaee])
      glows.push(xx,y+.92,zz)
      panel(s*18.59,y+.2,zz,.81,.075,.076,gold)
     }
    }
   }
   if((z+23)%8===0)lamp(s*11.76,12.8,z,1.58,18)
   else lamp(s*14.32,13.2,z,.74,12)
  }
  for(let x of [8.71,11.98]){
   spires.push([x*s,.65,-16,.62,1.25,.62,gold]);post(x*s,-16,1.8,2.45,.095,shadow)
   for(let j=0;j<15;j++){let a=TAU*j/15;fronds.push([x*s+.63*sin(a),2.89+R()*.51,-16+.63*cos(a),.17,.084,.89,0x48642c,.19,a,.14])}
  }
 }
 for(let z=-19;z<=9;z+=8)lamp(0,15.62,z,1.41,21)
 // A chased, gilded eagle above the principal stair.
 panel(0,10.62,-25.55,7.23,8.46,.22,0x6a1516)
 for(let a of [-1,1]){panel(3.75*a,10.62,-25.29,.12,8.58,.1,gilt);panel(0,10.62+a*4.29,-25.29,7.61,.15,.11,gilt)}
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
    const a=i/7
    beads.push([s*(1.04+.98*a),10.28+.56*a,-25.16,.24,1.17-.241*a,.144,i%2?gold:gilt,0,0,-s*.45])
  }
  beads.push([s*.37,11.44,-25.1,.24,.47,.124,gold,0,0,s*.25])
  beads.push([s*.492,11.747,-25.13,.346,.159,.157,gold,0,0,s*.083])
  for(let j=0;j<3;j++)spires.push([s*(.18+j*.28),9.13,-25.14,.218,1.31,.162,gold,0,0,s*(.31+j*.19)])
 }
 beads.push([0,10.44,-25,.84,1.21,.27,gold],[0,10.53,-24.74,.585,.78,.15,wine],[0,12.71,-25,.63,.52,.19,gold])
 panel(0,10.61,-24.6,1.08,.295,.12,plaster)
 // Silvered arched mirrors. Layer small glints, neighbouring pillars and distant
 // figures into a brushed backing, then glaze it with a grazing-angle sheen.
 const silver=paint(384,552,(c,w,h)=>{
  let rnd=rand(633),x
  let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#926d4e');g.addColorStop(.44,'#443e31');g.addColorStop(.7,'#9e7451');g.addColorStop(1,'#544235');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let y of [35,144,197,256]){c.fillStyle='#eacc9c83';c.fillRect(0,y,w,9)}
  for(let j=0;j<6;j++){
   x=18+61*j
   c.fillStyle='#822d22';c.fillRect(x,63,52,75)
   c.fillStyle='#252326';c.fillRect(x+10,74,31,64)
   c.fillStyle='#e1bf88';c.fillRect(x-3,41,11,226)
   c.fillStyle='#856247';c.fillRect(x,42,5,212)
  }
  for(let i=0;i<212;i++){
   x=rnd()*w;let y=243+rnd()*241,r=3+(y-243)*.064
   c.fillStyle=['#e2cbb6','#c8a990','#692c1b','#2e2922','#bebbad'][i%5];c.beginPath();c.ellipse(x,y,r,r*1.41,0,0,TAU);c.fill()
   c.fillStyle='#483124';c.beginPath();c.arc(x,y-r*1.32,r*.41,0,TAU);c.fill()
  }
  for(let j=0;j<620;j++){
   x=rnd()*w;let y=rnd()**2*h,r=rnd()*3
   c.fillStyle=j%3?'#fff6df9d':'#ffdfae6e';c.fillRect(x,y,r,r*1.43)
  }
  c.fillStyle='#ffe9b51b';c.fillRect(0,0,w,h)
 })
 const mirrorMat=new T.MeshPhongMaterial({map:silver,specular:0xc7ab90,shininess:12,emissive:0x160e09})
 const mirrorShape=new T.Shape();mirrorShape.moveTo(-1.32,-2.03);mirrorShape.lineTo(1.32,-2.03);mirrorShape.lineTo(1.32,2.03)
 mirrorShape.bezierCurveTo(1.32,3.2,-1.32,3.2,-1.32,2.03);mirrorShape.closePath()
 const mirrorGeo=new T.ShapeGeometry(mirrorShape),uv=mirrorGeo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.64+.5,(uv.getY(i)+2.03)/5)
 const mirrors=[]
 for(const s of [-1,1])for(let z=-21;z<=23;z+=4)for(let y of [3,9.5])mirrors.push([18.79*s,y,z,1,1,1,0xffffff,0,-s*PI/2])
 instances(scene,mirrorGeo,mirrorMat,mirrors,'Silvered gallery mirrors')
 const ball=new T.SphereGeometry(1,7,5),rod=new T.CylinderGeometry(1,1,1,8),cube=new T.BoxGeometry()
 const batch=(g,items,name,m=mat)=>instances(scene,g,m,items,name)
 batch(cube,blocks,'Gilded panels and risers');batch(rod,poles,'Colonnade and balusters');batch(ball,beads,'Finials')
 batch(new T.CylinderGeometry(1,.57,1,11),spires,'Capitals and candle cups')
 batch(new T.TorusGeometry(1,.057,5,16,PI),arches,'Arched window surrounds')
 batch(new T.TorusGeometry(1,.023,6,14,PI/2),vaults,'Vault rib')
 batch(new T.TorusGeometry(1,.031,6,26),rings,'Chandelier ring')
 batch(new T.OctahedronGeometry(1),crystals,'Pendants')
 batch(new T.OctahedronGeometry(1),pearls,'Crystal strings',glow);batch(ball,flames,'Candle flames',glow)
 batch(ball,fronds,'Palm fronds')
 const glowmap=paint(64,64,c=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fffdea');g.addColorStop(.29,'#ffe9b45c');g.addColorStop(1,'#ffe39d00');c.fillStyle=g;c.fillRect(0,0,64,64)})
 const gw=new T.BufferGeometry();gw.setAttribute('position',new T.Float32BufferAttribute(glows,3))
 const halos=new T.Points(gw,new T.PointsMaterial({map:glowmap,transparent:true,size:2.2,opacity:.74,blending:T.AdditiveBlending,depthWrite:false}));scene.add(halos)
 const dark=0x241b21
 const gowns=[0xfff0da,0xe0f1e9,0xeee2eb,0xf1ddca,0xdeebf7,0xffced1,0xfff5ed,0xffefdf,0xf4d6e5]
 const jackets=[0xa42022,0x18202e,0x232431,0xeaebd9,0x326089,0x94121b]
 let visitors=[],coats=[],faces=[],wigs=[],hoops=[],guests=[]
 function spectator(x,y,z){
  let gown=R()<.45,tint=pick(gown?gowns:jackets)
  for(let s of [-1,1])guests.push([x+.211*s,y+1.167,z,.059,.478,.065,tint,0,0,.12*s]);faces.push([x,y+1.57,z,.129,.162,.134,0xe6b896])
  wigs.push([x,y+1.665,z,.143,.102,.149,pick([dark,shadow,0x875536])])
  coats.push([x,y+1.183,z,.234,.506,.16,tint])
  if(gown)hoops.push([x,y+.495,z,.414,.99,.41,tint])
  else for(let s of [-1,1])visitors.push([x+s*.103,y+.482,z,.08,.934,.093,dark])
 }
 for(let s of [-1,1]){
  for(let i=0;i<61;i++)spectator(s*(16.03+.37*R()),6.62,-19+i*.715)
  for(let i=0;i<13;i++)spectator(s*(7.06+i*.61),4.71+.137*(i+1),-20.65)
  for(let i=0;i<24;i++)spectator(s*15.97,0,-13+i*1.42)
  for(let i=2;i<25;i+=4)for(let j=0;j<3;j++)spectator(s*(1.38+j*1.29),.188*(i+1),-14-i*.25)
 }
 const hoop=new T.CylinderGeometry(.36,1,1,12),tunic=new T.CylinderGeometry(1,.72,1,10)
 for(let [geo,arr,label] of [[rod,guests,'Gallery sleeves'],[ball,faces,'Gallery faces'],[ball,wigs,'Gallery coiffure'],[tunic,coats,'Gallery dress'],[hoop,hoops,'Gallery skirts'],[rod,visitors,'Gallery trousers']])batch(geo,arr,label)
 const skull=new T.SphereGeometry(1,16,12),sole=new T.CylinderGeometry(1,1,1,12);const tiny=new T.IcosahedronGeometry(.99,0);let dancers=[],specs=new Map(),dyn=[]
 const shade=paint(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#190d08d9');g.addColorStop(.5,'#1b0c057c');g.addColorStop(1,'#10090000');c.fillStyle=g;c.fillRect(0,0,64,64)})
 const shadows=[],shmat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 const skirtGeo=new T.LatheGeometry([[.01,.03],[.644,.032],[.633,.085],[.592,.119],[.628,.14],[.566,.248],[.583,.267],[.499,.56],[.421,.74],[.335,.866],[.138,1.05]].map(([a,b])=>new T.Vector2(a,b)),36)
 const a=skirtGeo.attributes.position
 for(let i=0;i<a.count;i++){let th=Math.atan2(a.getZ(i),a.getX(i)),y=a.getY(i),q=1+.064*cos(11*th+y*.7)+.029*cos(5*th+sin(3*th));a.setX(i,a.getX(i)*q+.04*(1-y));a.setZ(i,a.getZ(i)*q);a.setY(i,y+.013*sin(7*th)*(1-y))}
 skirtGeo.computeVertexNormals()
 const bodice=new T.LatheGeometry([[.11,.95],[.13,1.04],[.12,1.12],[.159,1.27],[.18,1.36],[.161,1.431],[.082,1.48]].map(([r,h])=>new T.Vector2(r,h)),12)
 const sleeveGeo=new T.CylinderGeometry(.87,1.11,1,7),cuff=new T.CylinderGeometry(.69,1.06,1,7)
 const bandGeo=new T.TorusGeometry(1,.031,3,15).rotateX(PI/2)
 for(let row=0;row<15;row++)for(let s of [-1,1])for(let n=0;n<6;n++){
  let pair={x:s*(1.91+n*2.22)+.155*sin(row*.91+n),z:-12.36+row*2.32+.16*cos(n*2.35+row),phase:row*.19+n*.31+s*.46+R()*2.7,items:[]};dancers.push(pair)
  shadows.push([pair.x,.008,pair.z,2.86,2.54,1,0x421d17,-PI/2])
  function asset(label,geo,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,role=0){
   if(!specs.has(label))specs.set(label,{geo,items:[]})
   let arr=specs.get(label).items,g=new T.Object3D();g.position.set(x,y,z);g.scale.set(w,h,d);g.rotation.set(rx,ry,rz);g.updateMatrix()
   pair.items.push({label,index:arr.length,matrix:g.matrix,role});arr.push([0,0,0,1,1,1,color])
  }
  const lift=R()*.123-.04,spread=.49+R()*.1,offset=R()*.138-.069
  let skin=pick([0xf3ceac,0xc48d65,0xecbe94]),dress=pick(gowns),coat=pick(jackets),lace=new T.Color(dress).multiplyScalar(.62)
  for(let side of [-1,1]){
   const x=.399*side,y=side===1?-.061:0,frock=side===1,uniform=frock?dress:coat,hair=pick([0x351d19,0x271d1b,0x794624,0x482b22,0xc29155])
   asset('Heads',skull,skin,x,1.665+y,0,.13,.158,.129)
   asset('Hair',ball,hair,x+.019*side,1.755+y,0,.134,.099,.137)
   if(frock){asset('Chignon',ball,hair,x+.124,1.748+y,0,.084,.078,.069);asset('Tiara',bandGeo,gold,x,1.783+y,0,.125,.135,.125)}
   for(let j of [-1,1]){
    asset('Eyes',tiny,0x37231c,x-side*.115,1.676+y,j*.049,.013,.015,.011)
    asset('Side curls',tiny,hair,x+side*.061,1.68+y,j*.093,.065,.096,.051)
    if(frock)asset('Pearls',tiny,0xfff6ce,x+.013,1.611+y,j*.119,.021,.023,.02)
   }
   asset('Nose',tiny,skin,x-side*.124,1.638+y,0,.032,.037,.024)
   asset('Mouth',tiny,0x9c5842,x-side*.113,1.601+y,0,.011,.008,.024)
   asset('Collars',rod,skin,x,1.5+y,0,.079,.177,.078)
   asset('Bodices',bodice,uniform,x,y,0,.97,1,1.29)
   asset('Neckline',bandGeo,frock?0xfff6de:gold,x,1.453+y,0,.142,.155,.162)
   if(frock){
    for(let side of [-1,1])asset('Bustle',ball,lace,x+.135,1.014+y,.093*side,.086,.069,.115,side*.41)
    asset('Brooch',tiny,gold,x-.175,1.35+y,0,.016,.043,.035)
   }
   asset('Belt',rod,frock?lace:gold,x,1.019+y,0,.134,.064,.182)
   if(!frock){
    asset('Epaulettes',rod,gold,x,1.437,0,.17,.044,.26)
    asset('Sashes',cube,red,x-.139,1.238,0,.053,.53,.077,-.67)
   }
   for(let sign of [-1,1]){
    let X=x*.84+offset*.32,Z=sign*(spread-.124),handLift=sign===1?lift:-.09-lift*.57
    function limb(name,color,from,to,r){
     let dir=to.clone().sub(from),center=from.clone().lerp(to,.5),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize()))
     asset(name,name==='Sleeves'?sleeveGeo:cuff,color,center.x,center.y,center.z,r,dir.length()+.016,r,e.x,e.y,e.z)
    }
    let socket=V(x,1.408+y,.171*sign),elbow=V(X,1.293+y+handLift*.67,Z),wrist=V(offset+side*.044,1.436+handLift,spread*sign)
    asset('Shoulder caps',ball,uniform,x,1.403+y,.187*sign,.094,.089,frock?.113:.088)
    limb('Sleeves',uniform,socket,elbow,.066)
    asset('Elbows',ball,uniform,elbow.x,elbow.y,elbow.z,.062,.061,.061)
    limb('Gloves',frock?0xfff1df:coat,elbow,wrist,.052)
    limb('Cuffs',frock?lace:gold,elbow.clone().lerp(wrist,.86),wrist,.045)
    asset('Joined hands',ball,skin,offset+.012*side,1.436+handLift+.013*side,spread*sign+.016*side,.062,.035,.034,0,0,.38*side)
    asset('Thumbs',tiny,skin,offset+.004*side,1.458+handLift+.012*side,spread*sign+.031*side,.036,.018,.021,0,0,-.42*side)
   }
  }
  asset('Full skirts',skirtGeo,dress,.433,0,0,1,1,1,0,0,0,1)
  for(let [y,r] of [[.12,.618],[.258,.57],[.565,.511]])asset('Ribbons',bandGeo,lace,.433+.04*(1-y),y,0,r,r,r,0,0,0,1)
  for(let side of [-1,1]){
   asset('Shoes',ball,0x221821,-.397,.061,side*.111,.151,.066,.072,0,0,0,side*3)
   asset('Soles',sole,0x100e14,0,0,0,1,1,1,0,0,0,side*4)
   asset('Calves',rod,0x282331,0,0,0,1,1,1,0,0,0,side*5)
   asset('Knees',ball,0x26212e,0,0,0,1,1,1,0,0,0,side*6)
   asset('Ankles',rod,0x221821,0,0,0,1,1,1,0,0,0,side*7)
   asset('Trousers',rod,0x24202b,-.397,.528,side*.111,.087,.934,.081,0,0,0,side*2)
  }
 }
 for(let [name,d] of specs){d.obj=batch(d.geo,d.items,name);d.obj.frustumCulled=false;d.obj.instanceMatrix.setUsage(T.DynamicDrawUsage);dyn.push(d.obj)}
 const cast=batch(new T.PlaneGeometry(1,1),shadows,'Foot shadows',shmat)
 const temp=new T.Matrix4(),pairMatrix=new T.Matrix4(),skirtMatrix=new T.Matrix4(),leg=new T.Object3D(),up=V(0,1,0),axis=V(),hip=V(),toe=V(),knee=V(),ankle=V(),footOffset=V()
 function dance(time){
  for(let pair of dancers){
   let beat=time*2.24+pair.phase,orient=b=>b*.577+.043*sin(b*TAU/3),ang=orient(beat),rise=.057*(.5-.5*cos(beat*TAU/3))
   pairMatrix.makeRotationY(ang).setPosition(pair.x,rise,pair.z)
   skirtMatrix.makeRotationY(ang-.15-.064*sin(beat*TAU/3)).setPosition(pair.x,.17*rise,pair.z)
   for(let {label,index,matrix,role} of pair.items){
    let target=specs.get(label).obj
    if(Math.abs(role)<2){temp.multiplyMatrices(role?skirtMatrix:pairMatrix,matrix);target.setMatrixAt(index,temp);continue}
    const sign=Math.sign(role),u=beat+(sign===1?1:0),f=u%2,plant=beat-f+.5,t=clamp(f-1),a=orient(plant)+mix(0,orient(plant+2)-orient(plant),t*t*(3-2*t))
    const swing=sin(PI*t),tilt=.23*sin(TAU*t),part=Math.abs(role)
    toe.set(-.379,.079+.108*swing,sign*.112).applyAxisAngle(up,a);toe.x+=pair.x;toe.z+=pair.z
    if(part===3||part===4){
     leg.rotation.set(0,a,tilt,'YXZ')
     leg.position.copy(toe)
     if(part===4){
      leg.position.add(footOffset.set(0,-.057,0).applyQuaternion(leg.quaternion))
      leg.scale.set(.161,.032,.077)
     }else leg.scale.set(.153,.062,.072)
    }else{
     hip.set(-.397,1+rise,sign*.105).applyAxisAngle(up,ang);hip.x+=pair.x;hip.z+=pair.z
     ankle.set(-.062,.062,0).applyAxisAngle(up,a).add(toe)
     knee.copy(hip).lerp(ankle,.506).add(footOffset.set(.055+.13*swing+.023*cos(beat*TAU/3),0,.018*sign).applyAxisAngle(up,ang))
     if(part===6){leg.position.copy(knee);leg.scale.set(.089,.088,.081);leg.rotation.set(0,a,0)}
     else{
      const start=part===2?hip:part===5?knee:ankle,end=part===2?knee:part===5?ankle:toe
      leg.position.copy(start).lerp(end,.5);axis.subVectors(start,end)
      const r=part===2?.09:part===5?.077:.068
      leg.scale.set(r,axis.length()+.024,r*.956);leg.quaternion.setFromUnitVectors(up,axis.normalize())
     }
    }
    leg.updateMatrix();target.setMatrixAt(index,leg.matrix)
   }
  }
  dyn.forEach(o=>o.instanceMatrix.needsUpdate=true)
 }
 let mode=0,t=0,az=0,pitch=-.167,distance=9.8,tempo=1,held=new Set()
 // The film view is framed by the padded front of the royal box.
 const royalBox=group(camera,0,-1.079,-2.87)
 scene.add(camera)
 mesh(royalBox,new T.BoxGeometry(5,.071,.123),cloth(0x931220),0,0,0,'Velvet rail')
 mesh(royalBox,new T.BoxGeometry(5,.029,.132),cloth(0x742111),0,-.043,0,'Rail moulding')
 mesh(royalBox,new T.BoxGeometry(5,.017,.131),cloth(gold),0,-.068,0,'Rail trim')
 for(let i=-9;i<=9;i++){
  mesh(royalBox,new T.CylinderGeometry(.033,.022,.34,10),cloth(plaster),i*.23,-.236,0,'Baluster')
 }
 ui.innerHTML='<button>Film</button><button>Fly</button><button>Orbit</button><label>Tempo <input type=range min=30 max=165 value=100></label><span>Fly with WASD · Q/E down and up · Drag to look · Scroll to zoom</span>'
 cover.innerHTML='<div style="position:absolute;inset:0;background:linear-gradient(#fff6da45,#f1e0cc0c 43%,#38191024)"></div><div style="display:flex;position:absolute;bottom:1.4%;left:50%;transform:translateX(-50%);background:#231508ee;pointer-events:auto"><button>Film</button><button>Fly</button><button>Orbit</button></div>'
 function switchTo(i){
  mode=i;held.clear();az=0;pitch=-.167;distance=9.8
  if(i===1)camera.position.set(0,2.4,13)
  else if(i===2)pitch=-.31
  for(let area of [ui,cover])[...area.querySelectorAll('button')].forEach((b,n)=>{
   if(area===cover)b.style.cssText='border:0;border-radius:0;font:1cqw Georgia;padding:.65cqw 1.15cqw;'+(i===n?'color:#381f0e;background:#edc979':'color:#ffefd6;background:transparent')
   else b.classList.toggle('active',n===i)
   b.onclick=()=>{switchTo(n);if(n===1)resume();play('waltzfx',.7)}
  })
 }
 ui.querySelector('input').oninput=e=>tempo=e.target.value/100
 switchTo(0)
 listen(window,'keydown',e=>{if(!e.target.matches('input,select'))held.add(e.code)})
 listen(window,'keyup',e=>held.delete(e.code));listen(window,'blur',()=>held.clear())
 drag(canvas,(x,y)=>{if(!mode)switchTo(2);az-=x*5;pitch=clamp(pitch-y*2,-1.48,1.15)})
 listen(canvas,'wheel',e=>{e.preventDefault();if(!mode)switchTo(2);if(mode===2)distance=clamp(distance+e.deltaY*.013,2.25,15);else camera.translateZ(e.deltaY*.008)})
 function update(dt){
  t+=dt*tempo;dance(t)
  if(!mode){
   camera.position.set(.18+.38*sin(t*.17),10.24-.41*sin(t*.228),28.75-2.28*sin(t*.186));camera.lookAt(0,5.45,-3)
  }else if(mode===2){
   const a=az+t*.075
   camera.position.set(distance*sin(a)*cos(pitch),clamp(1.2-distance*sin(pitch),.32,14),distance*cos(a)*cos(pitch));camera.lookAt(0,1.2,0)
  }else{
   camera.rotation.set(pitch,az,0,'YXZ')
   const axis=(a,b)=>(held.has('Key'+a)?1:0)-(held.has('Key'+b)?1:0)
   camera.translateX(axis('D','A')*dt*6);camera.translateZ(axis('S','W')*dt*6);camera.position.y+=axis('E','Q')*dt*5
   camera.position.clamp(V(-13,.65,-13),V(13,15.5,24))
  }
  royalBox.visible=mode===0
  halos.visible=cast.visible=!scene.overrideMaterial
  renderer.render(scene,camera)
 }
 return {...app,update,preset(i){t=i?2.34:0;switchTo(0)}}
}


