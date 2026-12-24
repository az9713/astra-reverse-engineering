import * as T from 'three'
import {studio,group,mesh,cloth,paint,rand,instances,PI,TAU,V,clamp,mix,pipe,drag} from './models-common'

export default function mount({canvas,ui,play}){
 const app=studio(canvas,28,'#6d8f35'),{renderer,scene,camera,sun,cover}=app
 const R=rand(8493),sin=Math.sin,cos=Math.cos,pick=a=>a[Math.floor(R()*a.length)],ease=t=>{let u=clamp(t);return u*u*(3-2*u)}
 scene.add(new T.HemisphereLight(0xfffcf7,0xa89c82,1.52));sun(4,9,4,1.69,0xfff6dc);sun(-3,5,-5,1.25,0xffefc9)
 const grove=group(scene),coast=group(scene)
 const foliage=paint(1536,864,(c,w,h)=>{
  const colours=['#405a24','#526c25','#779434','#8fbb43','#beda59','#a9ce45','#a5bd55','#365b23']
  let g=c.createRadialGradient(550,370,55,608,407,947)
  g.addColorStop(0,'#d8e477');g.addColorStop(.48,'#a6c84f');g.addColorStop(1,'#3d6932');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.filter='none'
  for(let k=0;k<460;k++){
   let x=R()*w,y=R()*h,r=R()*78,a=R()
   c.fillStyle=pick(colours);c.globalAlpha=R()*.28
   c.beginPath();c.ellipse(x,y,r*1.5,r*.8,a,0,TAU);c.fill()
  }
  c.filter='none'
  for(let k=0;k<14;k++){
   const x=R()*w
   c.strokeStyle='#232f17';c.globalAlpha=.29+R()*.51;c.lineWidth=R()*26+4;c.beginPath();c.moveTo(x,-40);c.lineTo(x+R()*80,48+R()*190);c.stroke()
  }
  c.globalAlpha=.57;c.strokeStyle='#344214';c.lineWidth=20;c.beginPath();c.moveTo(43,-46);c.quadraticCurveTo(155,257,363,584);c.stroke()
  c.filter='none'
  for(let i=0;i<13500;i++){
   let x=R()*w,y=R()*h,r=R()*15
   c.fillStyle=pick(colours);c.globalAlpha=R()*.091
   c.beginPath();c.ellipse(x,y,r,r*.62,R()*PI,0,TAU);c.fill()
  }
  const copy=document.createElement('canvas');copy.width=w;copy.height=h;copy.getContext('2d').drawImage(c.canvas,0,0);c.globalAlpha=1;c.filter='blur(6px)';c.drawImage(copy,0,0);c.filter='none';g=c.createRadialGradient(670,354,154,670,354,877);g.addColorStop(0,'#b7d95100');g.addColorStop(1,'#12341288');c.fillStyle=g;c.globalAlpha=1;c.fillRect(0,0,w,h)
 })
 const sky=paint(512,512,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#90bada');g.addColorStop(1,'#f4f7fa');c.fillStyle=g;c.fillRect(0,0,w,h)})
 const bark=paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#725641';c.fillRect(0,0,w,h)
  for(let i=0;i<13590;i++){
   let x=R()*w,y=R()*h,r=R()**3*29+.4
   c.fillStyle=pick(['#daba8b','#826845','#4c3825','#c3b896','#262014','#84905a','#93956a','#362c21']);c.globalAlpha=.32+R()*.4
   c.beginPath();c.ellipse(x,y,r,r*(2+R()*3),R()*.26,0,TAU);c.fill()
  }
 })
 const wood=cloth(0xbfae94,{map:bark,bumpMap:bark,bumpScale:1.9})
 const perch=mesh(grove,new T.CylinderGeometry(.337,.513,5.9,44,16),wood,-.226,-1.748,.333,'Perch')
 perch.rotation.set(-1.21,0,-.25,'ZXY')
 const p=perch.geometry.attributes.position
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),y=p.getY(i),k=1+.067*sin(24*x+5*y+17*z)+.029*sin(103*x+58*z);p.setXYZ(i,x*k+.103*sin(y*2),y,z*k)}
 perch.geometry.computeVertexNormals()
 const leaf=[]
 for(let i=0;i<14;i++){
  const stem=[[.015,-1.27,-1],[.295,-1.05,-1],[.61,-.83,-1.14],[.93,-.895,-1.4],[1.09,-1.02,-1.46]]
  let curve=new T.CatmullRomCurve3(stem.map(t=>V(...t))),point=curve.getPoint(i/14)
  if(!i)mesh(grove,pipe(stem,.018,24,5),cloth(0x4b6e26))
  for(let s of [-1,1])leaf.push([point.x-.054,point.y+.035,point.z+s*.126,.084,.028,.241,pick([0x488635,0x4e7924,0x4b9b38]),.21,s*.49,.44])
 }
 instances(grove,new T.SphereGeometry(1,10,7),cloth(0xffffff),leaf,'Fern leaflets')
 const cliffPoints=[],cliffFaces=[],cliffCols=[],trees=[],shrubs=[],moss=[],surf=[]
 const height=(z,u)=>-5.6+1.02*sin(z*.183)+.17*sin(1.06*z)+.045*sin(2.49*z)+u*11+4.15*u*cos(z*.138+u*4)
 const lip=z=>30+2.93*sin(.164*z)+.66*sin(z*.55)+.096*cos(3.8*z)
 for(let j=0;j<=540;j++){
  let z=j*.23-62
  for(let k=0;k<=56;k++){
   const u=Math.max(0,(k-30)/26),seam=sin(z*.41+1.2*sin(z*.08)),joint=Math.abs(sin(2.7*z+.55*sin(z*4.4)))**8
   // Recess the softer beds below each projecting shelf. Vertical joints
   // cut through the strata, so the walls break up in both directions.
   const bed=k===10||k===17||k===24, cap=k===11||k===18||k===25
   let x=lip(z)+u*57
   let y=k<30?mix(-16,height(z,0),k/30):height(z,u)+R()*.35*u
   if(k<=30){
    x+=.115*cos(k*.77+seam)+.078*sin(z*8+.25*k)+.19*joint+.066*cos(11*z+1.5*k)
    x+=(bed?.23:cap?-.16:0)*(.75+.25*sin(z*1.3))-.58*Math.max(0,10-k)/10
    y+=.056*sin(k*.57+z*2.2)+.086*seam+.027*sin(z*8)
   }
   cliffPoints.push(x,y,z)
   let col=new T.Color(k<30?0xe5d1b9:u>.5?0x7e9f64:0x95b84a).multiplyScalar(.87+R()*.095+.052*sin(k*2.004+.34*cos(z*.35))-(bed?.27:cap?-.065:0)-(k<30?.13*joint:0))
   cliffCols.push(col.r,col.g,col.b)
   if(j&&k){let a=j*57+k;cliffFaces.push(a,a-1,a-58,a,a-58,a-57)}
   if(k>30&&R()<.56+.24*sin(z*.69+2*k)+.2*cos(z*.79+k*.65)){
    let pine=R()<.12, r=.26+R()**2*.71, h=pine?.51+R()**2*1.32:r*(.47+R()*.6)
    let tint=new T.Color(pine?0x24502e:pick([0x4d7634,0x638642,0x8ba64a,0x69993b])).multiplyScalar(.74+R()*.45)
    ;(pine?trees:shrubs).push([x+R()*.6,y+h*.24,z,r*(pine?.48:1.3),h,r*(pine?.48:1),tint,.038,R()*6,.07])
    if(!pine)shrubs.push([x+r*.49,y+h*.42,z+r*.61,r*.94,h*.79,r*.81,tint,-.1,R()*6,-.15])

   }
  }
 }
 const cliff=new T.BufferGeometry();cliff.setAttribute('position',new T.Float32BufferAttribute(cliffPoints,3));cliff.setAttribute('color',new T.Float32BufferAttribute(cliffCols,3));cliff.setIndex(cliffFaces);cliff.computeVertexNormals()
 mesh(coast,cliff,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,'Marine terraces')
 instances(coast,new T.LatheGeometry([[0,-.38],[.78,-.34],[.45,-.12],[.66,-.13],[.29,.16],[.46,.12],[0,.67]].map(p=>new T.Vector2(...p)),6),new T.MeshLambertMaterial(),trees,'Conifers')
 instances(coast,new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial(),shrubs,'Wooded escarpment')
 const sea=mesh(coast,new T.PlaneGeometry(245,245),cloth(0x006883,{roughness:.26}),0,-13.3,0,'Sea')
 sea.rotation.x=-PI/2
 for(let i=0;i<2900;i++)surf.push([R()*46-12,-13.274,R()*84-42,.048,.019,.061+R()*.19,pick([0x3e98a0,0x9bc2c0,0x195b77])])
 instances(coast,new T.OctahedronGeometry(1),new T.MeshLambertMaterial(),surf,'Whitecaps')
 // Plumage is built from thin ridged, closed vanes with dark rachides.
 function vane(barred){
  const pos=[],idx=[],cols=[]
  for(let i=0;i<=13;i++){
   let t=i/13,r=(.035+.965*Math.sin(t*PI)**.63)*(.68+.47*t)
   for(let j=0;j<6;j++){
    let a=j*TAU/6,b=.065*Math.sin(t*PI),x=r*cos(a)*(j===0?.89:1)
    pos.push(x,t,b+.108*r*sin(a)-.093*x*x)
    let tone=(j===2||j===5?.76:1)*(barred&&t>.49&&t<.86?1:.96)
    cols.push(tone,tone,tone)
    if(i){let n=i*6+j,m=i*6+(j+1)%6;idx.push(n-6,n,m,m,m-6,n-6)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(idx);geo.computeVertexNormals();return geo
 }
 const vaneGeo=vane(),sphere=new T.SphereGeometry(1,24,18),shiny=cloth(0x090907,{roughness:.115}),ivory=cloth(0xfff4d5),horn=cloth(0x21190f),glint=new T.MeshBasicMaterial({color:0xfffeec})
 const featherMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 function ellipsoid(g,material,x,y,z,w,h,d,name=''){
  const a=mesh(g,sphere,material,x,y,z,name);a.scale.set(w,h,d);return a
 }
 function setFeather(obj,i,start,end,width,normal,color){
  let y=end.clone().sub(start),len=y.length();y.normalize()
  let x=V().crossVectors(y,normal).normalize(),z=V().crossVectors(x,y).normalize()
  let m=new T.Matrix4().makeBasis(x.multiplyScalar(width),y.multiplyScalar(len),z.multiplyScalar(width)).setPosition(start)
  obj.setMatrixAt(i,m);if(color)obj.setColorAt(i,color)
 }
 function bird(id){
  const root=group(scene),body=group(root),head=group(body),fan=group(body),eyes=[],legs=[],wingFeathers=[]
  const ancient=id!==2,first=id===0
  const dark=[0x312d28,0x432d20,0x1c2b41][id],light=[0x615542,0xbd8550,0xe8dfc5][id],skin=cloth(dark),ankle=cloth(ancient?0x42352a:0xf2a916),eye=cloth(ancient?0xc96912:0xf9bd35,{roughness:.32})
  function featherBatch(root,rows,name){
   let a=new T.InstancedMesh(vaneGeo,featherMat,rows.length);a.name=name;root.add(a)
   rows.forEach(([start,end,w,n,c],i)=>setFeather(a,i,start,end,w,n,new T.Color(c).multiplyScalar(.67+R()*.5)))
   return a
  }
  // A continuous tail, trunk and neck surface with successive, overlapping feather tracts.
  const path=ancient?[[-2.37,.33,.028,.042],[-1.91,.216,.095,.106],[-1.24,.19,.145,.151],[-.82,.177,.25,.233],[-.5,.101,.376,.329],[-.1,0,.493,.392],[.39,.014,.481,.369],[.652,.194,.322,.253],[.768,.533,.241,.217],[.84,.837,.207,.186],[.996,1.058,.165,.179],[1.16,1.072,.086,.101]]:[[-1.16,.047,.009,.152],[-.74,.015,.194,.236],[-.428,.022,.386,.312],[.026,0,.494,.378],[.397,.062,.49,.368],[.718,.26,.317,.33],[.883,.49,.248,.229]]
  if(id===1)for(let p of path){p[1]*=.88;if(p[0]<-.8)p[0]*=1.08}
  if(!ancient){
   // A narrow rump blends into the deep keel and broad shoulders.
   path[1]=[-.74,.062,.14,.19];path[2]=[-.428,.042,.268,.284]
   path[3]=[.026,0,.418,.402];path[4]=[.397,.062,.45,.408]
  }
  const center=new T.CatmullRomCurve3(path.map(p=>V(p[0],p[1],0))),radius=new T.CatmullRomCurve3(path.map(p=>V(p[2],p[3],0)))
  const pos=[],ix=[],down=[],quills=[],crest=[],bodyCols=[]
  function at(t,a){
   let P=center.getPoint(t),d=center.getTangent(t),r=radius.getPoint(t),n=V(-d.y*cos(a),d.x*cos(a),sin(a))
   return {v:P.clone().add(V(n.x*r.x,n.y*r.x,n.z*r.y)),n,d,r}
  }
  for(let i=0;i<=52;i++)for(let j=0;j<32;j++){
   let t=i/52,a=j*TAU/32,{v,n,d,r}=at(t,a),b=i*32+j,c=i*32+(j+1)%32
   pos.push(...v.toArray())
   let tint=new T.Color(dark).lerp(new T.Color(light),ease((-cos(a)+.02)*1.6))
   bodyCols.push(tint.r,tint.g,tint.b)
   if(i)ix.push(b-32,b,c,b-32,c,c-32)
   if(t<.05||i===52)continue
   let f=at(t,(j+R()*.74)*TAU/32)
   let w=.034+f.r.x*.097,L=(.135+R()*.067)+.09*f.r.y
   let endpoint=f.v.clone().addScaledVector(f.d,-L).addScaledVector(f.n,.028+R()*.027)
   let base=f.v.clone().addScaledVector(f.n,.012)
   if(!ancient&&cos(a)<-.21&&(i+j%2)%3===0)tint.set(0x493e32)
   down.push([base,endpoint,w,f.n,tint])
  }
  // Close both ends of the loft where quills and throat meet the trunk.
  for(let j=1;j<31;j++){ix.push(0,j,j+1,1664,1665+j,1664+j)}
  if(!ancient)for(let n=-18;n<=18;n++){
   const q=n/18
   down.push([V(-.36,.34-.18*q*q,.245*q),V(-1.29+.32*q*q,.063,.205*q),.062,V(0,1,0),0x30455a])
  }
  const trunk=new T.BufferGeometry();trunk.setAttribute('position',new T.Float32BufferAttribute(pos,3));trunk.setAttribute('color',new T.Float32BufferAttribute(bodyCols,3));trunk.setIndex(ix);trunk.computeVertexNormals()
  mesh(body,trunk,featherMat,0,0,0,'Body and neck')
  featherBatch(body,down,'Contour feathers')
  for(let i=-10;i<=10;i++){
   let v=i/10
   if(ancient)quills.push([V(-1.26,.22,v*.071),V(-2.72+.46*v*v,.472-.17*v*v,v*.346),.079,V(0,1,0),dark])
   else quills.push([V(-.56,.13,v*.091),V(-1.65+.178*v*v,.01+.034*v*v,v*.314),.092,V(0,1,0),i%3?0x33445b:dark])
  }
  featherBatch(fan,quills,'Tail fan')
  head.position.set(ancient?1.122:.836,first?1.098:ancient?.968:.51,0)
  ellipsoid(head,skin,0,0,0,ancient?.319:.34,ancient?.222:.33,ancient?.226:.287,'Skull')
  if(ancient){
   ellipsoid(head,skin,.31,-.072,0,.31,.108,.146,'Upper jaw').rotation.z=-.134
   ellipsoid(head,horn,.297,-.164,0,.272,.058,.125,'Dentary')
   for(let s of [-1,1])for(let i=0;i<8;i++)mesh(head,new T.ConeGeometry(.012,.047,6),ivory,.329+i*.033,-.174-.002*i,(.133-i*.008)*s).rotation.z=PI
  }else{
   ellipsoid(head,ankle,.277,-.029,0,.155,.083,.145)
   mesh(head,pipe([[.317,-.03,0],[.413,-.05,0],[.451,-.119,0],[.428,-.195,0]],.053,16,8),horn,0,0,0,'Hooked bill')
   ellipsoid(head,horn,.301,-.153,0,.128,.048,.086)
  }
  for(let s of [-1,1]){
   let z=(ancient?.219:.269)*s
   if(!ancient){ellipsoid(head,ivory,.022,-.159,z*.85,.185,.127,.042);ellipsoid(head,skin,.084,-.171,z*.96,.055,.165,.036).rotation.z=.22}
   ellipsoid(head,horn,.101,.026,z,.096,.101,.024)
   ellipsoid(head,eye,.101,.026,z+.013*s,.076,.079,.03)
   let pupil=ellipsoid(head,shiny,.108,.027,z+.036*s,.048,.052,.022);eyes.push(pupil)
   ellipsoid(head,glint,.123,.051,z+.056*s,.012,.012,.007)
   ellipsoid(head,horn,ancient?.491:.359,-.065,(ancient?.111:.129)*s,.023,.012,.009)
  }
  for(let i=0;i<158;i++){
   let x=R()*.402-.19,z=(R()-.5)*.3,y=(ancient?.217:.325)*Math.sqrt(clamp(1-(x/.33)**2-(z/(ancient?.237:.29))**2))
   crest.push([V(x,y,z),V(x-.21-R()*.16,y+(first?.073:-.013)-.25*Math.max(.016,.21-x),z*1.19),.031,V(0,1,z),first?pick([0xbb4417,0x8b2914,0xe06427]):dark])
  }
  featherBatch(head,crest,'Crown')
  for(let side of [-1,1]){
   let leg=group(body,-.128,0,.164*side),x=-.128
   legs.push(leg)
   const legRows=[]
   ellipsoid(leg,skin,.091,-.345,0,.194,.279,.153,'Thigh')
   mesh(leg,pipe([[.141,-.318,0],[.131,-.507,0],[-.06,-.83,0],[.132,-1.256,0]],.045),ankle,0,0,0,'Hock')
   for(let n=0;n<10;n++){
    let f=n/9
    legRows.push([V(.099-.155*f,-.443-.39*f,.03*side),V(-.454-.296*(1-f),-.672-.498*f,.1*side),.083,V(0,0,side),first&&n%5<2?0xe4dabe:dark])
   }
   if(ancient)featherBatch(leg,legRows,'Hindwing')
   for(let n of [-1,0,1,2]){
    let dx=n===2?-.268:.303-.044*Math.abs(n),dz=n===2?0:n*.11
    mesh(leg,pipe([[.131,-1.25,0],[.131+dx*.48,-1.227,dz*.63],[.131+dx,-1.31,dz]],.033,12,8),ankle,0,0,0,'Toe')
    mesh(leg,pipe([[.131+dx,-1.31,dz],[.131+dx*1.12,-1.341,dz],[.131+dx*1.18,-1.425,dz]],.02,8,5),horn,0,0,0,'Talon')
   }
   for(let row=0;row<5;row++)for(let i=0;i<28;i++){
    let f=i/27,u=row/4,k=1-u*.6
    let foldA=V(.453-.39*f,.18-.331*f,(.285+.18*f+u*.025)*side)
    let foldB=V(-.725-.311*f+u*.913,.08-.614*f+u*.222,(.284+.23*f+u*.061)*side)
    if(!ancient)foldB.x-=.263*(1-u)
    let span=2.95,rootZ=.217+f*1.518
    let flyA=V(.476+.222*sin(f*PI)-.274*f,.14,(rootZ-.096*u)*side)
    let flyB=V(-.614+.485*u-.13*f, .103+.14*((rootZ+(span-1.735)*f*f*k-.196)/2.728)**2+.017*u,(rootZ+(span-1.735)*f*f*k)*side)
    if(!ancient){
     let tip=ease((f-.58)/.42),flute=sin(i*2.33+.42*row)
     flyA.y+=.127*sin(f*PI)
     flyB.x+=tip*(.083*flute-.095*(1-f))+.063*sin(f*PI*2)
     flyB.y+=.104*sin(f*PI)-.066*sin(1.9*PI*f)+tip*(.13*f**6+.033*flute)
     flyB.z+=side*tip*(.053*flute+.078*Math.sin(f*PI))
    }
    let color=first?(row===1||row===3?0xf3eada:0x201f1e):id===1?(row===0?0x261f1d:row===2?0x875037:0x472811):row===0?0x263b55:0x405776
    wingFeathers.push({foldA,foldB,flyA,flyB,side,color:new T.Color(color).multiplyScalar(.72+.54*R()),width:.081+R()*.022})
   }
   if(ancient)for(let j=0;j<2;j++)mesh(body,pipe([[.358,-.17,.37*side],[.43+j*.03,-.264,.433*side],[.404+j*.027,-.397,.437*side]],.02,10,5),horn,0,0,0,'Finger claw')
  }
  let wings=new T.InstancedMesh(vaneGeo,featherMat,wingFeathers.length);wings.name='Wing primaries and coverts';wings.frustumCulled=false;body.add(wings)
  // Section loft follows the same wing-root motion as each primary.
  const airfoils=[]
  if(!ancient)for(let side of [-1,1]){
   let geo=new T.BufferGeometry(),verts=new T.Float32BufferAttribute(new Float32Array(41*18*3),3),index=[]
   for(let n=1;n<=40;n++)for(let j=0;j<18;j++){
    let a=n*18+j,b=n*18+(j+1)%18
    index.push(a-18,b-18,a,a,b-18,b)
   }
   geo.setAttribute('position',verts);geo.setIndex(index)
   let foil=mesh(body,geo,new T.MeshLambertMaterial({side:T.DoubleSide,color:0x293e58}),0,0,0,'Cambered wing')
   foil.frustumCulled=false
   airfoils.push({side,geo,verts,foil})
  }
  function pose(t,launch,flight){
   const fold=ease(launch/.46),bank=(-.126+.046*sin(t*.89))*flight,beat=fold*(.54*sin(launch*PI*4.4)*(1-flight)+.064*cos(t*2.63))
   body.scale.y=1-.231*fold
   if(!ancient)head.position.set(.836+.074*fold,.51-.151*fold,0)
   body.rotation.z=-.162*fold+.014*sin(t*2)*(1-fold);body.rotation.x=bank
   head.rotation.y=.186*sin(t*1.37)+.042*sin(t*5.33);head.rotation.z=.073*sin(t*1.06)+.3*fold
   eyes.forEach(e=>e.scale.y=.052*(1-.91*Math.pow(Math.max(0,cos(t*2.25)),240)))
   fan.rotation.z=.033*sin(t*1.88)+.055*fold
   legs.forEach(leg=>{leg.rotation.z=-1.28*ease((launch-.13)/.49);leg.position.z=Math.sign(leg.position.z)*(.164-.044*fold);leg.scale.x=1-.52*fold;leg.scale.y=1+.14*sin(clamp(launch*2.5)*PI)-.35*fold})
   for(const {side,geo,verts,foil} of airfoils){
    foil.visible=fold>.05
    if(!foil.visible)continue
    for(let n=0;n<=40;n++){
     let q=n/40,z=.196+2.728*q,chord=.54*(1-q**2.4)+.003,sweep=.05-.74*q*q+.136*sin(q*PI)
     for(let j=0;j<18;j++){
      const angle=j*TAU/18, u=cos(angle),x=sweep+chord*u
      const y=.12+.128*q*q+.09*sin(q*PI)-.056*sin(q*PI*2)+.125*q**7+.065*(1-u*u)*(1-q)+.158*sin(angle)*chord+beat*(z-.2)
      verts.setXYZ(n*18+j,mix(.36-q,x,fold),mix(.16-q*.49,y,fold),side*mix(.32+.16*q,z,fold))
     }
    }
    verts.needsUpdate=true;geo.computeVertexNormals()
   }
   wingFeathers.forEach(({foldA,foldB,flyA,flyB,side,color,width},i)=>{
    let a=foldA.clone().lerp(flyA,fold),b=foldB.clone().lerp(flyB,fold)
    a.y+=beat*(Math.abs(a.z)-.2);b.y+=beat*(Math.abs(b.z)-.2)
    setFeather(wings,i,a,b,width*(1+.55*fold),V(0,fold,side*(1-fold)),!wings.instanceColor||!wings.userData.init?color:null)
   })
   wings.userData.init=true;wings.instanceMatrix.needsUpdate=true
  }
  return {root,pose}
 }
 const birds=[bird(0),bird(1),bird(2)]
 const copy=[['Anchiornis','about 160 million years ago','Long feathers grew on its arms and hind legs. Pigment traces suggest a rusty crest in one specimen.'],['Archaeopteryx','about 150 million years ago','Flight feathers grew alongside three clawed fingers. A long, bony tail carried paired feathers.'],['Peregrine falcon','today','Long, pointed wings narrow toward the tips. The falcon draws them in during a hunting dive.']]
 const fog=new T.FogExp2(0xd4e5e8,.018)
 let time=.018,rate=5,offset=0,previous=-1
 cover.innerHTML=`<style>.birds{position:absolute;inset:0;color:white;font:1.04cqw/1.4 "Segoe UI",sans-serif;text-shadow:0 1px 5px #102613;background:linear-gradient(transparent 71%,#02140499)}.birds button{pointer-events:auto;background:transparent;border:none;color:white;font-size:.92cqw;padding:.35cqw;border-radius:0}.birds button.on{border-bottom:.15cqw solid white}.birds input{max-width:none;pointer-events:auto;height:1.1cqw;accent-color:#fff;flex:1}</style><div class=birds><div style="position:absolute;left:1.6%;bottom:8%;width:35%"><i style="font:italic 1.72cqw Georgia"></i> &nbsp; <small></small><div class=desc style="margin-top:.42cqw"></div></div><div class=line style="position:absolute;left:1.5%;right:1%;bottom:3%;display:flex;gap:.35cqw;align-items:center"><button aria-label="Play or pause">Ⅱ</button><input type=range min=0 max=10000 aria-label="Flight timeline"></div><small style="position:absolute;left:1.5%;bottom:1.15%">Related branches of evolution. Ancestry, poses and fossil colors remain uncertain.</small></div>`
 ui.innerHTML='<button>Anchiornis</button><button>Archaeopteryx</button><button>Peregrine</button><button>Take flight</button><label>View <input type=range min="-55" max="55" value="0"></label>'
 const $=s=>cover.querySelector(s),scrub=$('input'),angle=ui.querySelector('input'),tabs=[...ui.querySelectorAll('button')],speeds=[]
 function cue(t){time=t;offset=0;angle.value=0;play('feathersfx',.8)}
 tabs.forEach((b,i)=>b.onclick=()=>{cue([.018,.39,.65,.72][i]);if(i===3&&document.querySelector('#pause').textContent==='Resume')document.querySelector('#pause').click()})
 angle.oninput=()=>offset=+angle.value*PI/180
 drag(canvas,(x,y)=>{offset=clamp(offset-x*4,-.96,.96);angle.value=offset*180/PI})
 scrub.oninput=()=>time=scrub.value/10000
 for(let area of [$('.line'),ui])for(let n of [1,5,10,20]){
  let b=document.createElement('button');b.textContent=n+'×';area.append(b);speeds.push({b,n,area});b.onclick=()=>{rate=n;play('feathersfx',.8)}
 }
 const pause=document.querySelector('#pause');$('.line button').onclick=()=>pause.click()
 const cites=document.createElement('span');cites.style.cssText='font-size:12px';cites.innerHTML='Field notes · <a href="https://www.nhm.ac.uk/discover/dino-directory/anchiornis.html" target=_blank rel=noopener>Anchiornis</a> · <a href="https://www.nhm.ac.uk/discover/dino-directory/Archaeopteryx.html" target=_blank rel=noopener>Archaeopteryx</a> · <a href="https://www.allaboutbirds.org/guide/Peregrine_Falcon/id/" target=_blank rel=noopener>Peregrine</a>';ui.append(cites)
 function update(dt){
  if(dt>0)time=(time+dt*rate/145)%1
  let t=time*29,id=time<.32?0:time<.618?1:2
  if(previous!==id){
   previous=id;birds.forEach(({root},i)=>{root.visible=i===id})
   $('i').textContent=copy[id][0];$('small').textContent=copy[id][1];$('.desc').textContent=copy[id][2]
   tabs.forEach((b,j)=>b.classList.toggle('active',j===id))
  }
  speeds.forEach(({b,n,area})=>b.classList.toggle(area===ui?'active':'on',rate===n))
  scrub.value=time*10000;$('.line button').textContent=pause.textContent==='Resume'?'▶':'Ⅱ'
  let launch=clamp((time-.72)/.118),flight=ease((launch-.44)/.56),h=ease(launch/.51),ocean=time>.771
  const {root,pose}=birds[id];pose(t,launch,flight)
  grove.position.set(-h*2.21,-h*2.54,0);grove.visible=!ocean;coast.visible=ocean;coast.position.z=sin(t*.527)*5.4
  scene.fog=ocean?fog:null;scene.background=ocean?sky:foliage
  const aim=V(mix(id===2?-.18:-.59,0,h),mix(-.05,.03,h),0)
  const yaw=mix(.217,-1.369,ease((launch-.04)/.94))+offset+.048*sin(t*.71)
  let radius=mix(id===2?6.49:6.95,9.36,h)
  camera.position.set(sin(yaw)*radius,mix(.726,1.79,h)+.125*sin(t),cos(yaw)*radius).add(aim);camera.lookAt(aim)
  renderer.render(scene,camera)
 }
 return {...app,update,preset(i){time=i?.965:.018;offset=0;angle.value=0;rate=5},dispose(){foliage.dispose();sky.dispose();app.dispose()}}
}


