import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const {sin,cos,PI,max,min,sqrt,hypot}=Math,TAU=PI*2
const V=(...v)=>new T.Vector3(...v)
const clamp=x=>max(0,min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const noiseGLSL=`
  float hash(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  float noise(vec2 p){
    vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(a),hash(a+vec2(1,0)),u.x),mix(hash(a+vec2(0,1)),hash(a+1.),u.x),u.y);
  }
  float fbm(vec2 p){return .52*noise(p)+.27*noise(p*2.43)+.14*noise(p*5.4)+.07*noise(p*11.);}
  varying vec3 vWorld;
  uniform float clockTime, altitude, wind;
  float shore(vec2 v){return length((v-vec2(0.,8.))/vec2(20.5,8.25))+.08*(noise(v*1.77)-.4)+.034*(noise(v*6.7)-.5)+.056*sin(v.x*.78+v.y*.2);}
`
const vertexShader=`varying vec3 vWorld;
void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`
const output=`
 gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
 #include <colorspace_fragment>
}`
const skyShader=noiseGLSL+`
void main(){
  vec3 d=normalize(vWorld-cameraPosition);
  vec2 v=d.xy/max(-d.z,.25);
  vec3 col=mix(vec3(.868,.592,.304),vec3(.421,.237,.218),smoothstep(-.06,.273,v.y));
  float cloud=fbm(v*vec2(8.,57.)-vec2(clockTime*.007,0.));
  col+=vec3(.294,.233,.185)*max(0.,cloud-.55)*smoothstep(.0,.12,v.y);
  float radius=length(v-vec2(-.028,altitude));
  col+=vec3(.95,1.,.89)*(.48*exp(-radius*6.4)+.145*exp(-radius*24.));
  col=mix(col,vec3(.998,.979,.936),1.-smoothstep(.0167,.0198,radius));
  float hills=noise(vec2(v.x*5.,1.))*.023+.014*noise(vec2(v.x*19.,2.));
  col=mix(col,vec3(.702,.429,.245),.56*(1.-smoothstep(hills-.017,hills-.011,v.y)));
  col=mix(col,vec3(.56,.297,.162),.73*(1.-smoothstep(hills*.25-.011,hills*.25-.005,v.y)));
  col+=vec3(.19,.16,.108)*exp(-abs(v.y)*29.-abs(v.x+.028)*5.);
`+output
const groundShader=noiseGLSL+`
float shade(vec2 p,vec2 origin,float width,float len){
  p-=origin;p.x-=origin.x*p.y*.025;
  return (1.-smoothstep(.5,1.,length(p/vec2(width,len))))*smoothstep(-.66,.0,p.y);
}
void main(){
  vec2 x=vWorld.xz;
  if(shore(x)<1.)discard;
  float scatter=fbm(x*vec2(1.9,3.7))*.56+noise(x*8.)*.27+noise(x*33.)*.17;
  vec3 dry=mix(vec3(.34,.126,.064),vec3(.78,.404,.19),scatter);
  float bank=smoothstep(.96,1.19,shore(x));
  vec3 col=dry*(.74+.26*bank);
  col=mix(col,vec3(.91,.583,.197),.65*(1.-smoothstep(-11.,-2.,x.y)));
  col*=.8+.24*smoothstep(.22,.69,fbm(x*.39));
  col*=1.-.47*max(max(shade(x,vec2(-8.9,-.45),1.41,5.),shade(x,vec2(5.68,-1.54),.62,4.)),max(shade(x,vec2(-4.,-1.3),1.44,4.),shade(x,vec2(.72,-2.1),1.16,4.)));
  col*=1.-.3*shade(x,vec2(8.,-22.),1.2,26.);
  col+=.14*exp(-abs(x.x)*.27)*vec3(1.,.7,.31);
  col*=1.-.4*smoothstep(9.,21.,x.y);
  float longShade=sin(x.x*.55+x.y*1.32)+.86*sin(x.x*1.7-x.y*1.1)+.38*sin(x.x*5.);
  col*=1.-.44*smoothstep(12.,16.7,x.y)*smoothstep(-.36,1.03,longShade);
  col*=1.-.52*shade(x,vec2(7.3,-42.),1.26,41.);
  col*=1.-.42*shade(x,vec2(-15.,-14.),1.1,25.);
  col=mix(col,vec3(.77,.465,.241),smoothstep(48.,129.,distance(cameraPosition,vWorld)));
  col=mix(col,vec3(.714,.412,.195),.58*smoothstep(120.,235.,distance(cameraPosition,vWorld)));
`+output
const waterShader=noiseGLSL+`
uniform sampler2D reflection;
uniform vec2 viewport;
uniform float drinking;
float rings(vec2 p,float f){
  float r=length(p);
  return smoothstep(.055,.24,r)*sin(r*27.-clockTime*f)*exp(-r*1.14);
}
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 x=vWorld.xz;
 float t=clockTime;
 float v=fbm(x*vec2(2.1,7.)+vec2(t*.63,t*.81))-.5;
 float w=noise(x*vec2(.88,4.35)-vec2(t*.77,t*.73))-.5;
 float wave=rings(x-vec2(5.57,.42),7.)*drinking+rings(x-vec2(-4.5,.21),7.)+rings(x-vec2(-8.9,1.43),8.)+.62*rings(x-vec2(-4.54,12.),6.);
 float intensity=(.5+.6*wind);
 vec2 offset=vec2(.019*v+.012*w,.011*w+.017*v)+wave*vec2(.011,.028);
 vec3 c=texture2D(reflection,vec2(uv.x,1.-uv.y)+offset*intensity).rgb;
 vec3 col=pow(max(c,vec3(0.)),vec3(1./2.2));
 col*=vec3(.813,.702,.653);
 float clear=smoothstep(.31,.57,col.r);
 col*=.66+.42*clear;
 float sunX=abs(uv.x-.470+offset.x*1.22);
 float shine=exp(-sunX*17.)*(.13+.62*col.r+.38*clear);
 col+=vec3(.454,.527,.39)*shine;
 col+=vec3(.26,.25,.217)*(1.-smoothstep(.004,.056,sunX))*clear;
 col+=.13*wave+.022*w;col*=1.-.15*smoothstep(.84,1.,shore(x));
 col=mix(col,vec3(.603,.274,.136),.115);
 col+=vec3(.046,.021,.006)*smoothstep(.0,.15,.29-col.r);
 col=mix(col,vec3(.37,.168,.097),.17*smoothstep(.92,1.,shore(x)));
`+output
export default function mount({canvas,ui,play,assets}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,16/9,.1,540),mirror=camera.clone()
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(min(1.25,devicePixelRatio))
 const rt=new T.WebGLRenderTarget(1024,576,{type:T.UnsignedByteType})
 scene.fog=new T.FogExp2(0xe8873a,.0099)
 let seed=117,disposed=false
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const uniforms={clockTime:{value:0},altitude:{value:.096},wind:{value:.71},viewport:{value:new T.Vector2()},reflection:{value:rt.texture},drinking:{value:1}}
 function shader(g,fragmentShader,name){
   const m=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide}));m.name=name;scene.add(m);return m
 }
 const sky=shader(new T.SphereGeometry(380,32,16),skyShader,'Dusk sky')
 const ground=shader(new T.PlaneGeometry(480,480).rotateX(-PI/2),groundShader,'Clay bank')
 const water=shader(new T.PlaneGeometry(56,20).rotateX(-PI/2),waterShader,'Rippling reflection')
 water.position.set(0,-.007,8)
 sky.renderOrder=4;ground.renderOrder=1;water.renderOrder=2
 const sun=new T.DirectionalLight(0xffad4b,3.14);sun.position.set(-5,3,-28)
 scene.add(sun,new T.HemisphereLight(0xffaa69,0xb06034,.83))
 const treeBark=[],leaves=[]
 const dummy=new T.Object3D(),up=V(0,1,0)
 function put(arr,p,s,q,color){dummy.position.copy(p);dummy.scale.copy(s);dummy.quaternion.copy(q);dummy.updateMatrix();arr.push([dummy.matrix.clone(),new T.Color(color)])}
 function paint(arr,g,name){
   const m=new T.InstancedMesh(g,new T.MeshLambertMaterial(),arr.length)
   m.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     ${arr===leaves?`
       float gaps=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       outgoingLight*=.65+.72*gaps;`:''}
     outgoingLight+=vec3(.025,.006,.004);
     #include <opaque_fragment>`)
   }
   arr.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)})
   m.name=name;scene.add(m)
 }
 function limb(a,b,r){
   const d=b.clone().sub(a)
   put(treeBark,a.clone().lerp(b,.5),V(r,d.length()+r*.33,r),new T.Quaternion().setFromUnitVectors(up,d.normalize()),0x311c19)
 }
 // Branching supports and flattened crowns in several depth planes.
 function acacia(x,z,h,detail){
   const foot=V(x,-.19,z),fork=V(x+(rand()-.5)*h*.09,h*.37,z)
   limb(foot,fork,h*.038)
   for(let i=0;i<7;i++){
     const a=i*2.4,r=(.28+rand()*.34)*h
     const joint=foot.clone().add(V(r*sin(a)*.49,h*(.62+.12*rand()),r*cos(a)*.48))
     limb(fork,joint,.024*h)
     for(let j=0;j<4;j++){
       let q=a+(j-1.5)*.44
       let r2=r*(.68+rand()*.73)
       const twig=foot.clone().add(V(r2*sin(q),h*.96-r2*.167+h*rand()*.106,r2*cos(q)))
       limb(joint,twig,h*.0091)
       const s=V(.158,.039,.167).multiplyScalar(h)
       put(leaves,twig,s,new T.Quaternion(),0x513621)
       for(let k=0;k<detail;k++){
          const dx=rand()-.5,dz=rand()-.5
          const p=twig.clone().addScaledVector(V(dx*.47,.055+rand()*.046-hypot(dx,dz)*.158,dz*.47),h)
          const color=rand()<.28?0x78481e:0x482b15
          put(leaves,p,V(.04,.019,.051).multiplyScalar(h*(.62+rand()*.7)),new T.Quaternion().setFromEuler(new T.Euler(rand()*.34,rand(),rand()*.56-.28)),color)
       }
     }
   }
 }
 acacia(-15,-14,8.57,59);acacia(20.3,-11,8.51,49)
 acacia(-17.4,-32,6.13,24);acacia(6.48,-42,7.77,43)
 for(let f of [-.48,-.409,-.324,-.211,-.182,.019,.056,.128,.222,.36,.43]){
   const d=98+rand()*41
   acacia(f*d,32-d,4+rand()*2.1,6)
 }
 paint(treeBark,new T.CylinderGeometry(.69,1,1,6),'Acacia trunk and branches')
 paint(leaves,new T.IcosahedronGeometry(1,0),'Acacia crown')
 // Crossed, leaning blades with amber tips and shaded roots.
 const verts=[],tints=[]
 function tuft(x,z,h,count){
   const color=new T.Color().setHSL(.064+rand()*.027,.83,.358+rand()*.164)
   const foot=color.clone().multiplyScalar(z>14?.113:.367)
   const sunPatch=.72+.23*cos(.53*x+sin(.53*z))+.12*sin(1.7*x-.17*z)
   color.multiplyScalar(sunPatch)
   const d=Math.abs(x-(6.48+(z+42)*.11))
   if(z>-42&&d<1.28){color.multiplyScalar(.23);foot.multiplyScalar(.18)}
   if(z>0&&z<6)color.multiplyScalar(.48)
   for(let k=0;k<count;k++){
     let a=rand()*TAU,w=.004+h*.026,bend=rand()*.52*h
     let bx=x+rand()*.22,bz=z+rand()*.21,dx=sin(a)*bend,dz=cos(a)*bend
     verts.push(bx-w,-.032,bz, bx+w,-.032,bz, bx+dx,h*(.6+.54*rand()),bz+dz)
     tints.push(...foot.toArray(),...foot.toArray(),...color.toArray())
   }
 }
 for(let i=0;i<13500;i++){
   const x=rand()*76-38,z=rand()*-38+3
   const transition=-9.4+.19*Math.abs(x)+1.58*sin(x*.68)+1.1*cos(x*1.37)
   if(hypot(x/20,(z-8)/8)<1.094||z>transition+rand()*2.5&&Math.abs(x)<10.9)continue
   tuft(x,z,(.31+rand()*.52)*(.48+.52*ease((transition+2.6-z)*.36)),8)
 }
 for(let i=0;i<77;i++){
   const x=rand()*24-12,z=rand()*6+15.6
   if(hypot(x/20,(z-8)/8)>1.015)tuft(x,z,.14+rand()*.18,9)
 }
 const grassGeom=new T.BufferGeometry()
 grassGeom.setAttribute('position',new T.Float32BufferAttribute(verts,3));grassGeom.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 const grassMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 grassMat.onBeforeCompile=s=>{
   s.uniforms.clockTime=uniforms.clockTime;s.uniforms.wind=uniforms.wind
   s.vertexShader='uniform float clockTime,wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;transformed.x+=position.y*wind*(.08*sin(position.z+clockTime*1.7)+.14*sin(position.x*1.57+position.z*.42+clockTime*2.2));`)
 }
 const grass=new T.Mesh(grassGeom,grassMat);grass.name='Golden oats';scene.add(grass)
 const loader=new GLTFLoader(),poses=[]
 // Decode embedded maps as DOM images. This avoids requiring an extra
 // accelerated ImageBitmap surface during the first render on integrated GPUs.
 loader.register(parser=>{parser.textureLoader=new T.TextureLoader();return {name:'DOMImageMaps'}})
 const finished=[]
 const status=document.createElement('span');status.textContent='Loading herd…'
 async function herd(){
   const meshes=await Promise.all(['african-elephant','walking-elephant','giraffe'].map(async key=>{
      const {scene:root}=await loader.loadAsync(assets[key+'.glb']);let m
      root.traverse(o=>{if(o.isMesh)m=o})
      m.geometry.computeBoundingBox()
      m.material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
          #include <fog_fragment>
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.54,.203,.086),.193);
        `)
      }
      return m
   }))
   finished.push(...meshes)
   if(disposed){cleanup();return}
   // In the far herd each animal is only a few dozen pixels wide. Collapse
   // triangles whose vertices project into one voxel to keep the second pass light.
   const far=meshes.slice(0,2).map(source=>{
     const g=source.geometry,pos=g.attributes.position,index=g.index,links=[],seen=new Map(),tri=[]
     for(let i=0;i<pos.count;i++){
       const key=Math.round(pos.getX(i)*13)+Math.round(pos.getY(i)*13)*64+Math.round(pos.getZ(i)*13)*4096
       if(!seen.has(key))seen.set(key,i)
       links[i]=seen.get(key)
     }
     for(let i=0;i<(index?index.count:pos.count);i+=3){
       const a=links[index?index.getX(i):i],b=links[index?index.getX(i+1):i+1],c=links[index?index.getX(i+2):i+2]
       if(a!==b&&b!==c&&a!==c)tri.push(a,b,c)
     }
     const result=g.clone()
     result.setIndex(tri)
     return result
   })
   function animal(type,x,z,height,angle,articulate=false){
     let origin=meshes[type],m=origin.clone()
     m.name=['Savanna elephant','Elephant','Giraffe'][type]
     let g=m.geometry=z< -19?far[type]:origin.geometry
     if(articulate){g=m.geometry=g.clone();poses.push({m,type,angle,original:g.attributes.position.array.slice(),phase:rand()*5})}
     const size=g.boundingBox.max.y-g.boundingBox.min.y
     m.scale.setScalar(height/size)
     m.rotation.y=angle
     m.position.set(x,-g.boundingBox.min.y*m.scale.y-.018,z)
     scene.add(m)
   }
   animal(1,-8.94,-.64,3.24,.116,true)
   animal(0,-7.19,-1.6,1.52,.21,true)
   animal(1,-4.33,-1.35,3.31,-.41,true)
   animal(0,.72,-2.44,2.82,-.77,true)
   animal(2,5.84,-1.42,5.78,-.13,true)
   animal(2,13.24,-11.3,4.89,-.67)
   for(let i=0;i<28;i++){
      let x=rand()*82-41,z=-23-rand()*24
      if(Math.abs(x)<5||Math.abs(x+13)<5)continue
      animal(i%2,x,z,1.38+rand()*.73,PI*.39+rand()*.97)
   }
   for(let [x,z,h] of [[-10,-24,2.22],[-7,-29,2.15],[-5,-26,2.2],[1,-27,2.11],[4,-30,2.22],[8,-29,2.15],[12,-28,2.31],[16,-31,2.18]])animal(0,x,z,h,1.61)
   status.remove();lastRender=''
 }
 function articulate(t,drink){
   for(const {m,type,angle,original:a,phase} of poses){
     const p=m.geometry.attributes.position,b=p.array
     if(type===2){
       // Spread the forefeet as the shoulder lowers. Rotate the skull separately
       // so the muzzle reaches the pool rather than turning underneath the chest.
       let spread=ease(drink*1.44),rot=2.49*drink
       const sn=sin(rot),cs=cos(rot),head=rot-.89*drink
       m.rotation.y=angle+.32*(1-drink)
       for(let i=0;i<a.length;i+=3){
         const x=a[i],y=a[i+1],z=a[i+2]
         let front=ease((z+.25)/.43),neck=ease((y-.037)/.244)*front
         const lower=ease((-.22-y)/.73)
         let dy=y-.115,dz=z-.196
         const headWeight=ease((y-.59)/.13)
         const hy=(y-.746)*headWeight,hz=(z-.414)*headWeight
         const y1=.115+cs*(dy-hy)-sn*(dz-hz)+cos(head)*hy-sin(head)*hz
         const z1=.196+sn*(dy-hy)+cs*(dz-hz)+sin(head)*hy+cos(head)*hz
         const yaw=(1-drink)*(.78+sin(t*.95)*.123)*headWeight
         b[i]=x*cos(yaw)+sin(yaw)*hz+Math.sign(x)*.377*spread*lower*front
         b[i+1]=y+neck*(y1-y)-.197*spread*front*(1-lower)
         b[i+2]=z+neck*(z1-z)-sin(yaw)*x+(cos(yaw)-1)*hz
       }
     }else{
       const sway=.06*sin(t*1.64+phase)+.044*sin(t*.72+phase),wave=sin(t*2.89+phase)
       for(let i=0;i<a.length;i+=3){
         let x=a[i],y=a[i+1],z=a[i+2],trunk=ease((z-.42)/.28)*ease((.33-y)/.74)
         b[i]=x+sway*trunk
         b[i+1]=y-.064*trunk*(1+.32*wave)
         b[i+2]=z+trunk*.043*wave+ease((Math.abs(x)-.39)/.23)*.07*wave
       }
     }
     p.needsUpdate=true
   }
 }
 // Flamingos with articulated wings, jointed legs, contrasting remiges and bent beaks.
 const birds=[],materials=new Map(),sphere=new T.SphereGeometry(1,11,7)
 function add(group,obj,x=0,y=0,z=0){group.add(obj);obj.position.set(x,y,z);return obj}
 function model(root,g,c,x=0,y=0,z=0){
   if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c,emissive:new T.Color(c).multiplyScalar(.096)}))
   return add(root,new T.Mesh(g,materials.get(c)),x,y,z)
 }
 function oval(root,c,x,y,z,w,h,d){const m=model(root,sphere,c,x,y,z);m.scale.set(w,h,d);return m}
 function line(root,c,points,r){
   const q=new T.CatmullRomCurve3(points.map(a=>V(...a)))
   return model(root,new T.TubeGeometry(q,9,r,5),c)
 }
 const pink=0xff9381,bill=0x27151a
 for(let k=0;k<15;k++){
   const parent=add(scene,new T.Group()),wings=[],legs=[],grey=k>11
   let skin=grey?0xeddbbc:pink
   oval(parent,skin,0,0,0,.115,.123,.373)
   line(parent,skin,[[0,.012,.302],[0,.067,.56],[0,.11,.816],[0,.1,1.023]],.031)
   oval(parent,skin,0,.1,1.051,.055,.064,.091)
   line(parent,bill,[[0,.097,1.119],[0,.072,1.173],[0,.012,1.214]],.025)
   for(let sign of [-1,1]){
     // Anchor a broad scapular patch to the breast. The forewing and
     // tapered hand rotate at separate joints with overlapping coverts.
     oval(parent,skin,sign*.076,.037,.048,.115,.094,.224)
     const arm=add(parent,new T.Group(),sign*.065,.035,.062)
     const wrist=add(arm,new T.Group(),sign*.465,.018,.039)
     wings.push({arm,wrist})
     oval(arm,skin,sign*.213,.009,.004,.318,.069,.195)
     oval(arm,grey?skin:0xe23c43,sign*.272,.003,-.07,.301,.052,.16)
     oval(wrist,grey?skin:0xef403d,sign*.113,0,-.023,.222,.045,.152)
     for(let i=0;i<8;i++){
       const q=i/7
       const feather=oval(wrist,bill,sign*(.055+.263*q),-.004,-.168+.147*q,.052-.018*q,.019,.183+.05*q)
       feather.rotation.y=-sign*(.19+.94*q)
     }
     const leg=add(parent,new T.Group(),sign*.043,-.072,-.113)
     legs.push(leg)
     line(leg,0xcb7068,[[0,0,0],[0,-.048,-.36],[sign*.023,-.058,-.89]],.013)
     oval(leg,bill,sign*.023,-.06,-.91,.025,.016,.064)
   }
   birds.push({parent,wings,legs,grey,phase:rand()*6,delay:rand()*1.7,x:(grey?-1:1)*(2.72+4.9*rand()),z:4+rand()*5})
 }
 const high=[]
 for(let i=0;i<14;i++){
   const root=add(scene,new T.Group()),wings=[]
   oval(root,0x3b2118,0,0,0,.34,.086,.097)
   for(let sign of [-1,1])wings.push(oval(root,0x3b2118,0,0,sign*.29,.126,.033,.441))
   high.push({root,wings,i})
 }
 function fly(t){
   for(let {parent,wings,legs,phase,delay,x,z,grey} of birds){
     const age=max(0,t-delay),f=ease(age/1.08),d=grey?-1:1
     let travel=age*age*.33+age*1.72
     parent.position.set(x+d*(travel-.58),.181+.78*f+max(0,age-.82)*(grey?.65:1.47)+.059*sin(age*9+phase),z+age*.55)
     parent.rotation.y=d*(1.16+.15*sin(phase+age));parent.rotation.x=-.1*f
     parent.visible=age<6
     for(let i=0;i<2;i++){
       const s=i===0?-1:1
       const stroke=8*age+phase
       wings[i].arm.rotation.z=s*(.18+(.19+.81*f)*sin(stroke))
       wings[i].wrist.rotation.z=s*(-.21-.51*cos(stroke))
       wings[i].wrist.rotation.y=s*(.18+.29*(1-f)+.13*cos(stroke))
       legs[i].rotation.x=-1.38+f*1.33+sin(age*13+phase+i*PI)*.31*(1-f)
     }
   }
   for(let {i,wings,root} of high){
     root.position.set(-38+i*1.29+1.46*t,16.74-Math.min(i,14-i)*.323+.26*sin(i),-57+i*.12)
     for(let j=0;j<2;j++){
       const a=.98*sin(t*5+i)
       wings[j].rotation.x=(j===0?1:-1)*a;wings[j].position.y=sin(a)*.26
     }
   }
 }
 ui.innerHTML='<button data-play>Replay flight</button><label>Moment <input aria-label="Moment" type=range min=0 max=14 value=0 step=.01></label><label>Sun elevation <input type=range min=.021 max=.202 value=.096 step=.001></label><label>Wind <input type=range min=.04 max=1.7 value=.71 step=.01></label>'
 ui.append(status)
 const [seek,elevation,strength]=ui.querySelectorAll('input')
 let phase=0,lastRender='',held=false
 seek.oninput=()=>{phase=+seek.value;held=true}
 seek.onchange=()=>{held=false}
 ui.querySelector('button').onclick=()=>{phase=0;held=false}
 function preset(i){
   held=false;phase=i?5.42:2.37
   elevation.value=.096;strength.value=.71
 }
 function update(dt){
   if(!finished.length||renderer.getContext().isContextLost())return
   if(!held){
     if(phase<.96&&phase+dt>=.96)play('wings',.78)
     phase=(phase+dt)%14
   }
   const key=[phase,elevation.value,strength.value,scene.overrideMaterial?.uuid].join('|')
   if(lastRender===key)return
   lastRender=key
   seek.value=phase
   uniforms.clockTime.value=phase
   sun.position.y=+elevation.value*31
   uniforms.altitude.value=+elevation.value;uniforms.wind.value=+strength.value
   const drink=1-ease((phase-2.85)/2.29)+ease((phase-10.25)/2.84)
   uniforms.drinking.value=drink
   articulate(phase,drink)
   fly(phase)
   const motion=ease((phase-.26)/6.41)-ease((phase-8.4)/5.56)
   const height=3.04+.24*motion
   camera.position.set(0,height,32-4.11*motion)
   camera.lookAt(0,height-.59,0)
   mirror.position.copy(camera.position);mirror.position.y=-height;mirror.lookAt(0,.59-height,0)
   // The reflected view omits bank and water. Invert the vertical texture coordinate
   // in the water material, then perturb it with local contact rings and wave noise.
   if(!scene.overrideMaterial){
     water.visible=ground.visible=false
     renderer.setRenderTarget(rt);renderer.render(scene,mirror);renderer.setRenderTarget(null)
     water.visible=ground.visible=true
   }
   renderer.render(scene,camera)
 }
 function cleanup(){
   const items=new Set()
   function collect(o){
     if(o.isInstancedMesh)o.dispose()
     if(o.geometry)items.add(o.geometry)
     if(o.material){items.add(o.material);for(const key of Object.keys(o.material))if(o.material[key]?.isTexture)items.add(o.material[key])}
   }
   scene.traverse(collect);finished.forEach(collect);items.forEach(o=>o.dispose());rt.dispose();renderer.dispose()
 }
 function recover(){lastRender='';update(0)}
 canvas.addEventListener('webglcontextrestored',recover)
 const ready=herd().then(()=>{if(!disposed)update(0)}).catch(e=>{status.textContent='Herd could not load';console.error(e)})
 return {camera,renderer,scene,preset,update,ready,
   resize(w,h){
     if(!(w&&h))return
     renderer.setSize(w,h,false)
     renderer.getDrawingBufferSize(uniforms.viewport.value)
     const width=max(480,min(990,w))
     rt.setSize(width,Math.round(width*h/w))
     camera.aspect=mirror.aspect=w/h;camera.updateProjectionMatrix();mirror.updateProjectionMatrix()
     lastRender=''
   },dispose(){disposed=true;canvas.removeEventListener("webglcontextrestored",recover);cleanup()}
 }
}
