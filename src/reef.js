import * as T from 'three'
import {study,geo,v,mesh,loft,field,noise,sin,cos,smooth,mix,floor,hypot,clamp,PI,tau,min,max,pow,abs} from './worlds'

// A moving interference field is shared by the rocks, coral, sand and shoals.
const water=`
varying vec3 P,N,C;
varying float D;
`+noise+`
float focus(vec2 u){
 float t=time*.24;
 vec2 p=u+vec2(n(u*1.21+t),n(u*1.42-t))*.57;
 p+=sin(p.yx*3.+t)*.19;
 float a=sin(p.x*6.+t)+sin(p.y*5.-t)+.4*sin(p.x*8.+p.y*7.+t);
 return pow(max(0.,1.-abs(a)*.74),6.);
}
vec3 depth(vec3 c){
 float f=1.-exp(-pow(max(.001,D*.053),1.7));
 float sky=smoothstep(-.1,.55,normalize(P-cameraPosition).y);
 vec3 fog=mix(vec3(.009,.226,.31),vec3(.032,.68,.85),sky);
 vec3 dir=normalize(P-cameraPosition);
 float u=(dir.x+.37*dir.y)*6.+sin(time*.2)*.072;
 float beam=pow(n(vec2(u,time*.12)),5.)*(.57+.43*n(vec2(7.*u,time*.1)));
 beam+=.63*pow(max(0.,cos(u*2.93+sin(time*.21)*.36)),16.)+.46*pow(max(0.,cos(u*8.75+sin(time*.21)*1.08)),84.);
 return mix(c,fog,f)+vec3(.19,.56,.72)*beam*min(1.,D*.115)*(.38+sky);
}
`
function material(uniforms,kind,school=0){
 return new T.ShaderMaterial({uniforms,side:T.DoubleSide,
 vertexShader:`
 varying vec3 P,N,C; varying float D;
 uniform float time;
 void main(){
   vec3 p=position;N=normal;
   ${kind==='fish'?`
     float beat=time*${[7,12,9,4,14,8][school]}.+float(gl_InstanceID)*.5;
     p.z+=sin(beat+p.x*6.)*pow(max(0.,.38-p.x),2.)*.18;
     N=mat3(instanceMatrix)*N;
     p=(instanceMatrix*vec4(p,1.)).xyz;`:''}
   P=(modelMatrix*vec4(p,1.)).xyz;
   ${kind==='bed'?'P.x+=.023*sin(P.z*1.7+time)*smoothstep(.2,.5,color.r+color.g);':''}
   C=color;
   vec4 view=viewMatrix*vec4(P,1.);
   D=-view.z;
   gl_Position=projectionMatrix*view;
 }`,vertexColors:true,fragmentShader:water+`
 void main(){
   vec3 normal=normalize(N);
   if(dot(normal,cameraPosition-P)<0.)normal*=-1.;
   vec2 p=P.xz+P.y*vec2(.34,.54);
   float caustic=focus(p*.56)+.61*focus(p*.71+1.);
   vec3 c=C;
   ${kind==='ceiling'?`
     float w=fb(P.xz*vec2(.75,1.6)+time*.3);
     c=vec3(.013,.18,.32)+w*w*vec3(.07,.72,1.15)+caustic*.19;
   `:`
     float nd=max(0.,dot(normal,normalize(vec3(.3,.84,.53))));
     c*=vec3(.21,.31,.46)+vec3(.94,.86,.86)*nd;
     c+=vec3(.025,.055,.068)*pow(1.-abs(dot(normal,normalize(cameraPosition-P))),2.);
     ${kind==='fish'?`
       c+=vec3(.051,.077,.093)*pow(max(0.,dot(normal,normalize(vec3(.07,.34,.95)))),24.);
       ${school===0?'c*=vec3(1.12,1.11,.41);':''}
     `:`
       float grain=texture2D(rng,P.xy*.34+P.z*.34).g;
       c*=.08+1.03*fb(p*7.)+grain*.32+.26*sin(fb(P.xy*2.+P.z)*19.)*smoothstep(.2,.7,P.y);
     `}
     c+=(c+.09)*caustic*1.05;
   `}
   gl_FragColor=vec4(depth(c),1.);
   #include <colorspace_fragment>
 }`})
}

function reef(app,u){
 const {scene,r}=app
 const channel=d=>sin(.51*d-2)*.58+.2*cos(d*1.16)
 const bed=loft(),anchors=[]
 const trim=new T.Color(0xfde49f)
 bed.ring(86,136,(a,j,k)=>{
   let d=2+j*.19,x=.19*(k-43),bank=abs(x-channel(d))
   bed.point(x,.04*sin(d*5+x*.98)+.12*sin(d*.76+x)+smooth(bank,1,4)*.4,-d,trim,.97-.72*smooth(bank,.55,2.54))
 },false)
 const palette=[0xfb4985,0xcf32ec,0x1ed9c7,0xff8534,0x932dce,0xff4861,0xffdf58,0x9369ff,0x39dd89,0xffc185,0x23a6d1].map(c=>new T.Color(c))
 function colony(x,y,z,size){
   const c=palette[floor(r(0,palette.length))],tip=c.clone().lerp(new T.Color(0xfff7c1),.42)
   let type=r(),num=type<.4?8:type<.68?4:10
   // Shared basal crown buried in each ledge
   bed.ring(7,4,(angle,k)=>{
     const rad=size*[.02,.33,.31,.10][k]*(1+.18*sin(3*angle+z)+.1*cos(5*angle+x))
     bed.point(x+rad*cos(angle),y+size*([-.4,-.13,.074,.18][k]+.053*sin(2*angle+x)),z+rad*sin(angle),c,[.11,.16,.32,.53][k])
   })
   for(let j=0;j<num;j++){
     const a=j*2.4,h=r(.48,1.3)*size,w=size*(type<.4?.057:type<.68?.13:.09)
     let dx=sin(a)*j/num*size*.71,dz=cos(a)*j/num*size*.63
     if(type<.4){ // staghorn with forked antlers
       for(let i=0;i<3;i++){
         let px=r(-.21,.21)*size,pz=r(-.2,.2)*size
         bed.ring(5,4,(ang,k)=>{
           let t=i===0?[0,.57,.9,1][k]:[.51,.66,.77,.865][k],q=i===0?0:(t-.51)*3
           let rad=w*(k===3?.24:k===0?1.5:.76)
           bed.point(x+dx*t+px*q+rad*cos(ang)+w*sin(7*t+a)*t,y+h*t,z+dz*t+pz*q+rad*sin(ang)+w*cos(8*t+a)*t,k===3?tip:c,.34+t)
         })
       }
     }else if(type<.68){ // fluted sponges with rolled rims and dark throats
       bed.ring(9,7,(ang,k)=>{
         const t=[0,.4,.79,.84,.85,.78,.33][k],rad=w*[1.5,1.29,1.04,1.2,.91,.81,.58][k]
         bed.point(x+dx*(t+.15)+rad*cos(ang),y+h*t,z+dz*(t+.15)+rad*sin(ang),k===3||k===4?tip:c,[.22,.6,1,1.18,1,.23,.04][k])
       })
     }else{
       bed.ring(5,5,(ang,k)=>{
         let t=k*.25,rad=w*[.71,.84,1,.91,.07][k]
         bed.point(x+dx*t+rad*cos(ang),y+h*t*.66,z+dz*t+rad*sin(ang),k>=3?tip:c,.25+t)
       })
     }
   }
 }
 for(let sign of [-1,1])for(let i=0;i<71;i++){
   const d=r(3.1,24),x=channel(d)+sign*r(1.8,min(9,d*1.04+1))
   const h=(.53+smooth(abs(x-channel(d)),1.7,4)*(d<7?1.25:3.15))*(.75+.32*sin(x*1.57+d*.45)+r(0,.47))
   const radius=r(.72,1.76),base=r(.02,.36),seed=r(1,69)
   const stone=new T.Color().setHSL(r(.41,.85),r(.19,.54),r(.16,.43),T.SRGBColorSpace)
   const at=(ang,t)=>radius*(.72+.26*sin(.94+t*1.56)-.06*t+.17*sin(ang*3+seed+t*5)+.11*cos(ang*6-seed+t*7))
   bed.ring(24,14,(ang,k)=>{
     let t=k/13,rad=k===13?.001:at(ang,t)*(1+.158*cos(20.3*t+seed+sin(ang*2)))
     bed.point(x+rad*cos(ang),-.35+(h+.42)*t+r(-.15,.15),-d+rad*sin(ang),stone,r(.36,1.4)*(.34+t))
   })
   for(let j=0;j<(d<12?15:6);j++){
     let a=r(0,PI),t=r(.28,.88),rad=at(a,t)*.93
     if(j<3)rad=.34,t=.94
     const ax=x+rad*cos(a),ay=-.39+(h+.42)*t,az=-d+rad*sin(a)
     if(j%3===0)anchors.push([ax,ay,az,a])
     colony(ax,ay,az,r(.32,.92))
   }
 }
 // Protruding shelves carry the lowest open sponges into the sand.
 const ledge=new T.Color(0x464763)
 function shelf(x,y,z,size){
   bed.ring(12,6,(a,k)=>{
      let t=[.001,.57,1.02,1,.73,.001][k]*size*(1+.13*sin(4*a+z))
      bed.point(x+cos(a)*t,y+size*([-.53,-.34,-.21,-.098,-.036,0][k]+.046*cos(a*3)),z+sin(a)*t,ledge,.32+.19*k)
   })
 }
 for(let [x,y,z,a] of anchors){
   shelf(x-.19*cos(a),y,z-.19*sin(a),.5+.082*sin(z*6+x))
   if(z>-11 && a<1.7)colony(x+.31*cos(a),y-.076,z+.31*sin(a),r(.18,.42))
 }
 for(let i=0;i<66;i++){
    const d=r(4.35,14),x=channel(d)+r(.67,1.47)*(i%2?1:-1),y=.04*sin(d*5+x*.98)+.12*sin(d*.76+x)+.07
    shelf(x,y,-d,.24);colony(x,y,-d,r(.12,.42))
 }
 // Sea fans grow from the face of the reef. Dichotomous growth creates
 // tapering, non-planar branchlets with pale polyp tips.
 const grow=(()=>{let z=1181;return ()=>((z=Math.imul(z,16807)>>>0)/4294967296)})()
 function fan(x,y,z,size,base){
   const tint=base.clone(),tip=tint.clone().lerp(new T.Color(0xffddb8),.47)
   const yaw=(grow()-.5)*1.4,az=sin(yaw),ax=cos(yaw)
   function fork(x,y,z,angle,len,width,n){
     let a=angle+(grow()-.5)*.36,l=len*(.83+grow()*.28)
     let dx=sin(a)*ax*l,dy=cos(a)*l,dz=az*sin(a)*l+l*(grow()-.5)*.56
     bed.ring(5,3,(b,k)=>{
       const t=k/2,rad=width*(1-t*(n?.32:.89))
       bed.point(x+t*dx+rad*cos(b)*cos(a),y+t*dy-rad*cos(b)*sin(a),z+t*dz+rad*sin(b),!n&&k===2?tip:tint,(1.33-.11*n)*(.9+.15*k))
     })
     if(!n)return
     for(let s of [-1,1])fork(x+dx,y+dy,z+dz,.81*a+s*(.22+grow()*.34),len*(.66+.23*grow()),width*.71,n-1)
   }
   for(let i=-1;i<=1;i++)fork(x,y,z,i*.54,size*.26,size*.035,4)
 }
 for(let j=0;j<anchors.length;j+=3){
   const [x,y,z,a]=anchors[j]
   if(z< -14 || a>2.85)continue
   fan(x,y-.05,z+.045,.69+grow()*.88,palette[Math.floor(grow()*palette.length)])
 }
 // Five-armed sea stars sit flush against the rippled sand.
 for(let [x,d,size,col] of [[.18,7.1,.23,0x652ab2],[.76,6.05,.26,0xfd5913],[-.9,8.3,.21,0x246bfa],[.46,10,.19,0xff9125]]){
   const c=new T.Color(col)
   bed.ring(60,6,(a,k)=>{
    const rad=size*(.64+.36*cos(5*a))**1.52*k/5,px=x+rad*cos(a),q=d+rad*sin(a)
    const y=.04*sin(q*5+px*.98)+.12*sin(q*.76+px)+smooth(abs(px-channel(q)),1,4)*.4
    bed.point(px,y+.013+.047*(1-k/5),-q,c,.97+.35*cos(a*10))
   })
 }
 const m=mesh(scene,bed.toGeometry(),material(u,'bed'));m.name='Reef · staghorn, sponge, polyps, substrate'
 const roof=new T.PlaneGeometry(90,60);roof.rotateX(PI/2);roof.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
 mesh(scene,roof,material(u,'ceiling'),0,6.85,-24).name='Surface'
}

function fish(s){
 const shape=loft(),height=[.296,.19,.105,.21,.15,.22][s],width=height*.45
 const scales=new T.Color([0xffe000,0xf8ffeb,0xd1eff8,0x0ea687,0xff3840,0x2231dc][s])
 const ink=new T.Color(0x09213a),fin=new T.Color([0xffc700,0xffcb29,0x3e6d8d,0x104978,0xff7021,0xffcd14][s])
 const gill=scales.clone().multiplyScalar(.58)
 const detail=s===3?49:19
 const profile=t=>pow(max(0,sin(PI*t)),s===3?.61:.76)*(.6+.71*t)+.14*pow(1-t,8)
 shape.ring(s===3?32:12,detail,(a,j)=>{
   const t=j/(detail-1),k=profile(t)
   let c=scales,b=1-.21*cos(a)
   if(s===1&&Math.cos(28*t)>.06&&t>.13)c=ink
   if(s===2&&cos(a)>.25)c=gill
   if(s===3){
     if(j%3===0&&t<.69)c=cos(a)>.64?fin:new T.Color(0x4fe0cc)
     if(t>.72&&cos(a)<.02)c=cos(a)<-.72?gill:scales
     b*=.91+.12*cos(27*a+PI*j)+.08*sin(9*a+8*t)
   }
   if(s===5&&abs(cos(a)-.3)<.31)c=ink
   if(j===floor(detail*.68))b*=.57
   shape.point(-.32+t*.78,height*k*cos(a)+height*.026,width*k*sin(a),c,b)
 })
 // The upper and lower jaws meet on a dark seam. The tang has a smaller snout.
 if(s===3||s===0){
   const lip=new T.Color(s===3?0x52dab5:0xf8b61b)
   for(let m of [-1,1]){
     shape.ring(10,5,(a,j)=>{
       const rad=[1,.88,.67,.52,.03][j],t=j/4
       const extension=s===3?(m>0?.112:.093):.123
       shape.point(.399+t*extension,height*(-.1+m*(.144*rad+.021+.136*rad*cos(a))-.073*t*t),width*.53*rad*sin(a),j===4?ink:lip,.58+.4*t)
     })
   }
 }
 // Forked caudal lobes, swept dorsal and anal fins, and paired pectorals.
 for(let m of [-1,1]){
   shape.ring(6,5,(a,j)=>{
     let t=j*.25,rad=[.20,.42,.42,.32,.02][j]
     shape.point(-.295-.253*t+.047*cos(a),m*height*(.07+.65*t*t+rad*cos(a)),.014*sin(a),fin,.7+t*.48)
   })
   const stations=s===3?27:10
   shape.ring(6,stations,(a,j)=>{
     let t=j/(stations-1),x=.26-.55*t,k=profile((x+.32)/.78)
     const reach=(s===3?.47:.29)*pow(sin(PI*t),.53)*(.54+t)
     const f=.5+.5*cos(a)
     shape.point(x-.064*reach*f,height*(.026+m*(k-.17+(.17+reach)*f)),.019*sin(a),s===3?fin:scales,.75+.3*t+(j%2)*.25)
   })
   if(s===3){
     // A narrow opercular rim follows each flank from cheek to throat.
     shape.ring(6,16,(a,j)=>{
       const theta=.62+1.84*j/15,x=.238-.034*sin(theta)
       const k=profile((x+.32)/.78)
       shape.point(x+.009*cos(a),height*(.026+k*cos(theta)),m*(width*k*sin(theta)+.006*sin(a)),cos(a)>.1?scales:ink,1.2)
     })
   }
   shape.ring(6,4,(a,j)=>{
     let t=j/3;shape.point(.17-.22*t,height*(-.12*t+sin(a)*sin(t*PI)*.32),m*(width*(.85+.65*t)+cos(a)*.01),fin,.6+t*.4)
   })
   const white=new T.Color(0xfff5bb)
   shape.ring(9,5,(a,j)=>{
     let rad=height*[.125,.14,.107,.086,.001][j]
     shape.point(.299+rad*cos(a),height*.21+rad*sin(a),m*width*(.68+j*.084),j===1?white:j===4?new T.Color(0x333a3c):ink)
   })
 }
 return shape.toGeometry()
}
export default function mount(api){
 const app=study(api,53,712),{scene,camera,renderer,r,range,button,pointer,on,el}=app,{canvas,play}=api
 const u=field(app)
 scene.background=new T.Color(0x2296a9);camera.position.set(0,3.3,0)
 scene.add(new T.HemisphereLight(0xeaffff,0x446688,1.48));let key=new T.DirectionalLight(0xffffff,2);key.position.set(3,5,2);scene.add(key)
 reef(app,u)
 let time=0,lure=-10,x=0,y=0,pace=1,zoom=0
 const fleets=[
  [76,.279,2.97,3.74,.48,-2.56,1.39,1.16,.59],
  [53,.34,2.1,5.08,.53,.05,1.6,.65,.63],
  [64,.6,4.98,8.78,.44,2.54,2,.84,1.14],
  [1,1.46,2.32,4.65,.206,3.01,0,0,0],
  [97,.29,4.37,7.61,.58,-1.26,2,.58,.69],
  [46,.39,2.73,6.1,.33,.72,1.2,.72,.59]
 ].map(([count,length,height,depth,rate,phi,sx,sy,sz],s)=>{
   const obj=new T.InstancedMesh(fish(s),material(u,'fish',s),count)
   scene.add(obj);obj.name=['Yellow tang','Sergeant major','Silver shoal','Parrotfish','Anthias','Blue tang'][s]
   obj.frustumCulled=false
   const offsets=Array.from({length:count},(_,i)=>{
     let q,a,b
     do{q=r(-1,1);a=r(-1,1);b=r(-1,1)}while(hypot(q,a,b)>1)
     if(s===0){
       const angle=i*2.399963,rad=Math.sqrt((i+.5)/count)
       q=rad*cos(angle);a=rad*sin(angle);b*=.56
     }
     return [q*sx,a*sy,b*sz,length*r(.8,1.12),i*.73]
   })
   return {obj,offsets,height,depth,rate,phi,s}
 })
 let oo=new T.Object3D()
 function route(g,t,f){
    const {height,depth,rate,phi,s}=g,[ox,oy,oz,size,phase]=f
    const a=rate*t+phi+ox*.09
    let d=depth+oz+cos(a)*.53
    let px=sin(a)*(s===3?2.12:depth*1.11)+ox
    let py=height+oy+.13*cos(t*1.64+phase)+sin(a*2.6)*.21
    let feed=smooth(t-lure,0,1.82)*smooth(t-lure,7,4)
    if(feed>0){
      const o=phase+t*(s%2?1.5:-1.53)
      d=mix(d,3.81+oz*.72+.69*cos(o)+.4*(s%3),feed)
      px=mix(px,x*d+sin(o)*(.63+.36*s+size*.56)+ox*.53,feed)
      py=mix(py,3.3+y*d+oy*.86+.42*cos(o*2),feed)
    }
    return v(px,py,-d)
 }
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 n;void main(){float light=pow(1.-abs(n.z),1.55)+pow(max(0.,dot(n,vec3(-.5,.7,.55))),10.);gl_FragColor=vec4(.66,.93,1.,light);}`}),175)
 bubbles.frustumCulled=false;scene.add(bubbles);bubbles.name='Pearls'
 const seeds=Array.from({length:175},()=>[r(-1,1),r(0,7),r(3,9),r(.014,.06)])
 function feed(a=.5,b=.5){x=clamp((a-.5)*1.77,-.75,.75);y=clamp(.425-b,-.51,.34);lure=time;play('reeffx',.72)}
 let touch=[]
 const feedButton=button('Feed the shoals',()=>{feed(...touch);touch=[]});feedButton.dataset.play=''
 on(canvas,'pointerdown',e=>{touch=pointer(e);feedButton.click()})
 canvas.style.cursor='crosshair'
 const travel=range('Dive',0,1,0,.01,a=>zoom=a)
 range('Current',.3,1.8,1,.1,a=>pace=a)
 const dustGeo=new T.BufferGeometry(),flecks=[]
 for(let i=0;i<1850;i++)flecks.push(17*(r()-.5),r(0,6),-r(1,13))
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(flecks,3))
 const motes=new T.Points(dustGeo,new T.PointsMaterial({color:0xf1ffd7,size:.012,transparent:true,opacity:.34,depthWrite:false}))
 scene.add(motes)
 const caption=el('span','Tap the water to feed fish')
 function preset(i){time=i?1.78:0;lure=-10;travel.value=zoom=0}
 function update(dt){
   time+=dt*pace;u.time.value=time;motes.position.set(.25*sin(time*.61),.17*sin(time*.36),.17*cos(time*.43))
   camera.position.set(zoom*.3,3.3-.59*zoom,zoom*-.85)
   camera.rotation.x=-.098+.055*zoom
   caption.textContent=time-lure<7?'Feeding frenzy':'Tap the water to feed fish'
   for(let g of fleets){
     g.offsets.forEach((f,i)=>{
       let p=route(g,time,f),delta=route(g,time+.045,f).sub(p).normalize()
       oo.position.copy(p);oo.scale.setScalar(f[3])
       oo.rotation.set(0,Math.atan2(-delta.z,delta.x),clamp(delta.y,-.51,.51),'YXZ')
       oo.updateMatrix();g.obj.setMatrixAt(i,oo.matrix)
     })
     g.obj.instanceMatrix.needsUpdate=true
   }
   seeds.forEach(([a,b,d,s],i)=>{
      let burst=i<70,t=time-lure
      oo.position.set(burst?x*3.56+a*.39+.085*sin(time*3+i):a*5+.09*sin(time+i),burst?3.3+y*3.56-.12*b+t*(1+s*29):(time*(.68+s*6)+b)%7,burst?-3.39-.051*d:-d)
      oo.scale.setScalar(burst?s*smooth(t,2,.3):s*.84);oo.updateMatrix();bubbles.setMatrixAt(i,oo.matrix)
   })
   bubbles.instanceMatrix.needsUpdate=true
   renderer.render(scene,camera)
 }
 return {...app,preset,update}
}



