import * as T from 'three'
import {study,geo,v,mesh,loft,field,noise,sin,cos,smooth,mix,floor,hypot,clamp,PI,tau,min,max,pow,abs,exp} from './worlds'
import {vessel,tide} from './tide'

// Cross sections are individually sheared and fluted. The back of the moving slab is
// independently meshed so that its underside stays visible as it rolls through the water.
function face(app,u){
 const {scene,r}=app
 const ice=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:u,
 vertexShader:`
 varying vec3 P,C,Q;
 void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;Q=position;C=color;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:`
 varying vec3 P,C,Q;
 `+noise+`
 void main(){
 vec3 normal=normalize(cross(dFdx(P),dFdy(P)));
 float lit=dot(normal,normalize(vec3(-.64,.72,.36)));
 vec2 grain=vec2(Q.x+Q.z*.47,Q.y*.34);
 float bands=fb(grain*1.27);
 float cuts=fb(grain*vec2(6.4,.52)+bands*2.);
 float frost=smoothstep(.26,.71,lit*.61+cuts*.42+bands*.36+Q.y*.011-.32);
 float rim=.33+.66*C.r;
 vec3 body=mix(vec3(.007,.12,.25),vec3(.27,.65,.94),clamp(lit*.57+.41*bands+.32*Q.y/26.,0.,1.));
 vec3 white=vec3( .704,.785,.837)*(.71+max(0.,lit)*.26+.18*cuts);
 vec3 c=mix(body*rim,white,smoothstep(.12,.94,frost*C.r+smoothstep(21.,28.,P.y)*.66));
 c+=vec3(.049,.066,.081)*pow(cuts,2.);
 c=mix(c,vec3(.788,.861,.916),.79*smoothstep(1.,90.,-P.z));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 function tower(batch,x,z,h,w,d,lean=0,brightness=1,div=13){
   let rng=r(0,9),cap=r(.8,2.4),c=new T.Color(brightness,1,1)
   let ns=div===13?14:7
   batch.ring(ns,div,(a,j,k)=>{
     let t=j/(div-1),ramp=j===div-1?.001:j===0?.7:1
     let rad=ramp*(.99+.134*cos(4*a+rng+1.83*t)+.086*cos(7*a+rng+t*2.4)+r(-.096,.096))
     // Undercut waterline and shear adjacent strata
     if(div===13)rad*=.75+.27*smooth(t,.06,.22)+.12*sin(12*t+rng)
     let X=x+w*rad*cos(a)+lean*t+.38*sin(6*t+rng)+r(-.071,.071)
     if(div===13)X+=.087*h*(t-.6)*sin(rng)+t*(1.-t)*4.2*sin(rng*3)
     let H=-2+(h+2)*(div===5?pow(t,.26):t)+(t*t*cap*cos(a+rng)+r(-.48,.53))*ramp
     batch.point(X,H,z+d*rad*sin(a)+.51*cos(t*3+rng)+r(-.19,.19),c,r(.86,1.1))
   })
 }
 let fixed=loft(),block=loft()
 for(let i=0;i<62;i++){
   let x=(i-30)*2.15
   tower(fixed,x,-8,r(23.8,27.3),r(2,4),4,r(-2,2),abs(x)<13?.28:.77)
   if(abs(x)<10.1)continue
   tower(fixed,x,-1.1,r(20.3,26.9),r(1.5,3.1),r(3,6),r(-3.5,3.8))
   for(let k=0;k<3;k++)tower(fixed,x+r(-1,1),r(2,4),r(3.3,25.4),r(.45,1.63),r(.86,2.13),r(-3.1,3.4))
 }
 for(let k=0;k<16;k++){
   let x=-9.45+k*1.19
   tower(block,x,-1.04,r(21.3,25.7),r(1.48,2.04),r(2.9,4.6),r(.52,3.84))
   tower(block,x-1,2.22,r(8,23.2),r(.88,1.7),r(.96,2.26),r(1.4,4.6))
 }
 // Matching shear surface in intact front and behind departing slab
 const cut=(x,t)=>-2.6+.66*sin(2.4*x+.013*t)+.76*cos(x*.97+.14*t)+1.22*sin(.17*t)
 for(const side of [0,1]){
   let batch=side?block:fixed
   batch.ring(76,23,(a,j,k)=>{
      let y=j*1.11-1,x=(k-38)*.265+.071*y
      batch.point(x,y-(side?1.17:0),cut(x,y)-(side?1.45:0),new T.Color(.24,.47,.78))
   },false)
 }
 for(let j=0;j<20;j++)for(let i=0;i<40;i++){
   const h=26+j*.74+r(-1.42,1.21)
   tower(fixed,(i-20)*(2.65-j*.031),-11-j*3.31,h,2.53,3.12,r(-1.45,1.51),1,5)
 }
 mesh(scene,fixed.toGeometry(),ice).name='Seracs · glacier front, exposed scar and upper basin'
 let slab=mesh(scene,block.toGeometry(),ice)
 slab.name='Calving slab'
 return slab
}
function valley(app,u){
 const {scene,r}=app
 let g=loft()
 for(let sign of [-1,1]){
   g.ring(144,96,(a,j,k)=>{
     let x=k*1.78,d=j*1.86+13
     let h=4+.30*pow(x,1.1)+13*smooth(d,100,179)-19*smooth(d,36,13)+r(-1.32,1.24)+4*sin(d*.24+x*.13)+5*cos(d*.081-x*.11)+2*sin(x*.31+d*.28)+min(47,d*.316)
     g.point(sign*(x-5),h,-d,new T.Color(1,1,1))
   },false)
 }
 const rock=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
 vertexShader:`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 P;`+noise+`
 void main(){
 float rock=fb(P.xz*.22)+.4*fb(P.xy*1.64);
 float scree=fb(P.xz*vec2(2.,.69)+rock);
 float snow=smoothstep(33.,52.,P.y+14.*(rock-.64)-P.z*.05);
 float l=.59+.42*scree;
 vec3 c=mix(vec3(.038,.076,.033),vec3(.27,.14,.074),smoothstep(.3,.96,rock));
 c=mix(c,vec3(.82,.85,.91)*l,snow);
 c=mix(c,vec3(.732,.807,.855),smoothstep(20.,183.,-P.z));
 gl_FragColor=vec4(c*(.82+.31*scree),1.);
 #include <colorspace_fragment>
 }`})
 mesh(scene,g.toGeometry(),rock).name='Andean valley'
}
function spray(app,u){
 const {r,scene}=app
 const n=1410,p=new Float32Array(n*3),weights=new Float32Array(n*3)
 const particles=Array.from({length:n},(_,i)=>[r(-10,10),r(-8,8),r(7,25),r(0,5),r(0,.77),i<188?r(3,9):r(.11,.64),r(0,2)])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('details',new T.BufferAttribute(weights,3))
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
 vertexShader:`
 uniform float screen;
 attribute vec3 details;varying vec3 D;
 void main(){vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=details.x*screen/-p.z;D=details;}
 `,fragmentShader:`
 varying vec3 D;`+noise+`
 void main(){
 vec2 u=gl_PointCoord-.5;
 float edge=max(0.,1.-length(u)*2.);
 float value=D.x>1.?n(u*8.+D.z+time*.33)*.6+.25:1.;
 gl_FragColor=vec4(.89,.97,1.,edge*value*D.y);
 }`})
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=5;scene.add(o)
 return t=>{
   o.visible=t>0&&t<6&&!scene.overrideMaterial
   if(!o.visible)return
   particles.forEach(([x,vx,vy,vz,start,size,id],i)=>{
     const a=max(0,t-start),fog=i<188
     let h=fog?(1-exp(-a*2.21))*vy*.92-1.1*a:vy*a-7.4*a*a
     p.set([x+vx*a*(fog?.41:1),h,14+id*8+a*vz],i*3)
     const alpha=fog?.47*smooth(a,4.2,.68):1
     weights.set([size*(fog?1+.28*a:1),smooth(a,0,.21)*alpha*smooth(h,-.4,.41),id],i*3)
   })
   g.attributes.position.needsUpdate=g.attributes.details.needsUpdate=true
 }
}
export default function mount(api){
 const app=study(api,34,804,820),{scene,camera,renderer,r,range,button,el,on}=app,{play,canvas}=api
 camera.position.set(0,24,100);camera.rotation.x=-.118;camera.near=.42
 scene.background=new T.Color(0xd4e6ec)
 const u={...field(app),shock:{value:0},flash:{value:0},screen:{value:1200}}
 const key=new T.DirectionalLight(0xfffcf4,2.24);key.position.set(-14,19,8)
 scene.add(new T.HemisphereLight(0xecfaff,0x6b91b5,1.88),key)
 valley(app,u)
 const slab=face(app,u),boat=vessel(app,true),burst=spray(app,u),draw=tide(app,u,false)
 boat.scale.setScalar(.94)
 const icebergs=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0xe3f4fb,flatShading:true}),297)
 icebergs.name='Brash ice · floaters and spall';icebergs.frustumCulled=false;scene.add(icebergs)
 const bits=Array.from({length:297},(_,i)=>[r(-46,46),r(4,48),r(.04,.53),r(0,2),r(-1,1),r(-1,1)])
 const obj=new T.Object3D()
 let t=0,speed=1,contact=4.35,reach=hypot(23,13)
 const fire=()=>{t=1.32;play('glacierfx',.83)}
 const release=button('Release slab',fire);release.dataset.play=''
 const scroll=range('Sequence',0,16,0,.01,x=>t=x)
 range('Speed',.18,1.8,1,.02,x=>speed=x)
 const status=el('output','')
 status.style.cssText='font:13px Consolas,monospace;min-width:172px'
 on(canvas,'pointerdown',()=>release.click())
 canvas.style.cursor='pointer'
 function preset(i){t=i?2.34:4.85}
 function update(dt){
   if(t<1.32&&t+speed*dt>=1.32)play('glacierfx',.84)
   t=(t+speed*dt)%16;scroll.value=t
   const time=t-contact,wave=11*max(0,time),arrive=time-reach/11
   u.time.value=t;u.shock.value=wave;u.screen.value=renderer.domElement.height*1.65
   const initial=smooth(t,1.35,2.72),roll=pow(clamp((t-2.4)/2.59),2)
   const sinking=smooth(t,4.48,6.08)
   slab.rotation.set(.082*initial+roll*1.33+.09*sinking,0,-.181*roll)
   slab.position.set(.43*initial-1.77*roll,1.17-2.71*roll-1.94*sinking+sin(2.56*time)*sinking*.67,1.45+1.81*initial+roll*1.52)
   let rocking=arrive>0?sin(arrive*6.7)*exp(-.52*arrive):0
   boat.position.set(-23,rocking*1.65,33);boat.rotation.set(rocking*.125,.29,rocking*.134)
   burst(time)
   bits.forEach(([x,z,s,b,k,j],i)=>{
     let y=-s*.22,a=t-1.34-b*1.12
     if(i<124){
       x=(i%2===0?10:-10)+k*1.33+a*j*1.37;z=6+a*(1+j+.72*b)
       y=a<0?-3:23-3.31*b-a*a*6.04
       if(y<0&&a>0)y=-s*.06
     }else if(i<193){
       const q=max(0,time-b*.16)
       x=k*(10+6*q);z=19+j*6+q*(1.7+b*1.35)
       y=time<0?-3:max(-s*.18,q*(7+4*b)-7*q*q)
     }
     let distance=hypot(x,z-20)-wave
     if(wave>0&&distance<0)y+=.71*sin(distance*.69)*exp(distance*.11)
     obj.position.set(x,y,z);obj.scale.set(s*1.46,s*.71,s*1.03);obj.rotation.set(k*.6+t*.022,b,j*.3)
     obj.updateMatrix();icebergs.setMatrixAt(i,obj.matrix)
   })
   icebergs.instanceMatrix.needsUpdate=true
   let stage=t<1.32?'Ice front':t<2.42?'Fracture':time<0?'Rotation':arrive<0?'Wave in transit':arrive<2?'Wave at boat':'Aftermath'
   status.textContent=t.toFixed(1)+' s · '+stage
   draw()
 }
 return {...app,preset,update}
}




