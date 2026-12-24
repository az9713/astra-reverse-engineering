import * as T from 'three'
import {study,geo,v,mesh,loft,field,noise,sin,cos,smooth,mix,floor,hypot,clamp,PI,tau,min,max,pow,abs,exp} from './worlds'
import {vessel,tide,builder} from './tide'

function island(app,u){
 const {scene,r}=app
 function peak(x,y,z,radius,h,base){
   const rock=loft(),s=r(0,tau)
   rock.ring(base?230:82,base?48:55,(a,j,k)=>{
     let t=j/(base?47:54),w=radius*(base?1.-pow(t,3):.036+.964*pow(1.-t,2.04))
     let g=.073*sin(a*7+t*1.4+s)+.067*cos(a*4-t*4)+.077*cos(a*11+t*3+s)
     let d=w*(1+g+r(-.038,.038))
     let X=x+d*cos(a)+sin(t*3)*1.32,Y=y+t*h+(base?.43:1.21)*sin(a*5.23+s+t*5)+r(-.38,.38),Z=z+d*sin(a)*(base?.42:.7)
     rock.point(X,Y,Z,new T.Color(.5,.51,.52))
   })
   if(!base){
     rock.ring(42,6,(a,j)=>{
        const rad=radius*[.056,.047,.038,.025,.023,.001][j]*(1+.096*sin(6*a))
        rock.point(x+.19+rad*cos(a),y+h+[-1.3,.34,.88,.83,-.25,-.75][j]+.19*sin(a*7),z+.74*rad*sin(a),new T.Color(.25,.25,.23))
     })
   }
   mesh(scene,rock.toGeometry(),new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
   vertexShader:`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
   fragmentShader:`varying vec3 P; uniform float flash,intensity;`+noise+`
   void main(){
    vec3 N=normalize(cross(dFdx(P),dFdy(P)));
    vec2 q=P.xy*vec2(.27,.16)+.14*P.z;
    float roughness=fb(q*4.);
    vec2 p=vec2(P.x+.25*P.z, P.y);
    float crack=fb(vec2(p.x*.34+sin(p.y*.32)*.52,p.y*.095)+roughness*.23);
    float crust=fb(p*vec2(1.22,1.74)+vec2(0.,time*1.7)+P.z*.34);
    float band=abs(crack-.471);
    float river=.78*(1.-smoothstep(.0,.059,band))+.22*crust;
    float beach=1.-smoothstep(1.13,3.7,P.y+crack*2.-crust);
    float hot=clamp((.6+.4*intensity)*(river+.79*beach-.11*P.y/18.),0.,1.);
    float l=max(0.,dot(N,normalize(vec3(-.7,.88,.28))));
    vec3 rock=(vec3(.035,.027,.044)+vec3(.13,.07,.057)*roughness)*(l*.8+.36);
    float rim=exp(-length(P-vec3(0.,10.,4.))*.15);
    rock+=vec3(.76,.16,.032)*rim;
    rock+=vec3(.12,.14,.21)*flash*(.16+l*.55);
    vec3 lava=vec3(pow(hot,3.)*2.,pow(hot,6.)*.82,pow(hot,10.)*.32);
    gl_FragColor=vec4(rock+lava,1.);
    #include <colorspace_fragment>
   }`})).name=base?'Basalt bench · lava delta':'Spatter cone · lava channels'
 }
 peak(0,-1,0,40,7,true);peak(-15,2,-3,16,19);peak(-9,2,2,11,15);peak(10,1,0,19,23);peak(18,1,-4,12,10)
 const sky=mesh(scene,new T.PlaneGeometry(1110,760),new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,
 vertexShader:`varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 P;uniform float flash;`+noise+`
 void main(){
  vec3 dir=normalize(P-cameraPosition);float clouds=fb(dir.xy*7.+time*.01);
  float h=max(0.,dir.y);
  vec3 horizon=mix(vec3(.41,.296,.263),vec3(.12,.23,.31),smoothstep(-.8,.8,dir.x));
  vec3 c=mix(horizon,vec3(.011,.021,.047),pow(min(1.,h*1.56),.58));
  c+=(clouds-.5)*.055+vec3(.37,.45,.77)*flash*exp(-length(dir.xy-vec2(0.,.43))*5.);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}),0,68,-386);sky.name='Dusk'
}

// Airborne ash is a turbulent column of soft particles with separate steam vents.
function clouds(app,u){
 const {scene,r}=app
 const vents=[[0,4,4,57,1],[-32,6,.4,23,.37],[-21,16,.4,25,.46],[17,14,0,19,.29],[34,9,.47,32,.46],[39,3,.2,26,.34],[7,17,.3,8,.18]]
 const seeds=[]
 vents.forEach(([x,z,y,height,size],i)=>{
   for(let k=0;k<(i?46:166);k++)seeds.push([x,z,y,height,size,r(),r(-1,1),r(-1,1),i])
 })
 const pos=new Float32Array(seeds.length*3),data=new Float32Array(seeds.length*4)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('profile',new T.BufferAttribute(data,4))
 const mat=new T.ShaderMaterial({uniforms:u,depthWrite:false,transparent:true,
 vertexShader:`attribute vec4 profile;uniform float screen;varying vec4 D;
 void main(){D=profile;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=profile.x*screen/-p.z;}`,
 fragmentShader:`varying vec4 D;uniform float flash,intensity;`+noise+`
 void main(){
 vec2 uv=gl_PointCoord-.5;
 float q=fb(uv*5.1+D.y*11.+time*.35);
 float a=length(uv)+(q-.5)*.39;
 float opacity=(1.-smoothstep(.18,.52,a))*D.w;
 float lit=.85+.56*uv.x+.38*q;
 vec3 ash=mix(vec3(.175,.094,.11),vec3(.018,.018,.027),smoothstep(.13,.8,D.z));
 if(D.y<0.)ash=mix(vec3(.35,.28,.25),vec3(.147,.086,.081),smoothstep(.08,.56,D.z));
 ash+=vec3(1.16,.355,.043)*intensity*exp(-D.z*6.);
 ash+=vec3(.22,.26,.38)*flash*(.17+.75*D.z);
 gl_FragColor=vec4(ash*lit,opacity);
 #include <colorspace_fragment>
 }`})
 const plume=new T.Points(geo,mat);plume.renderOrder=1;plume.frustumCulled=false;scene.add(plume)
 return (t,wind)=>{
   plume.visible=!scene.overrideMaterial
   seeds.forEach(([x,z,y,height,size,delay,dx,dz,i],j)=>{
     const a=(t*(.109+.012*i)+delay)%1
     let radius=(4.2+19*a)*size
     pos.set([x+wind*a*a*height*.52+radius*.34*dx+size*sin(a*10+t),y+a*height,z+dz*radius*.27],j*3)
     data.set([radius*(1+.28*dz),(i?-1:1)*(1+delay),a,.72*smooth(a,1,.62)],j*4)
   })
   geo.attributes.position.needsUpdate=geo.attributes.profile.needsUpdate=true
 }
}
function sparks(app,u){
 const {scene,r}=app
 let vents=[[-2,3.8,8,1],[-21,4,7,.5],[14,5,7,.48],[23,4,11,.37]]
 let seeds=[]
 vents.forEach(([x,y,z,f],i)=>{
   for(let j=0;j<(i?140:580);j++)seeds.push([x,y,z,f,r(),r(-1,1),r(-1,1),r(.43,1.15),i])
 })
 const count=seeds.length
 const cinders=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),count)
 cinders.name='Ballistic ejecta';cinders.frustumCulled=false;scene.add(cinders)
 const obj=new T.Object3D(),heat=new T.Color()
 const glows=new T.BufferGeometry()
 const p=new Float32Array(count*3),d=new Float32Array(count*2)
 glows.setAttribute('position',new T.BufferAttribute(p,3));glows.setAttribute('heat',new T.BufferAttribute(d,2))
 const glow=new T.Points(glows,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec2 heat;varying vec2 H;uniform float screen;
 void main(){H=heat;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=heat.x*screen/-p.z;}`,
 fragmentShader:`varying vec2 H;
 void main(){
 float falloff=max(0.,1.-2.*length(gl_PointCoord-.5));
 gl_FragColor=vec4(1.,.48,.093,falloff*falloff*H.y);
 }`}))
 glow.frustumCulled=false;glow.renderOrder=3;scene.add(glow)
 return (t,intensity,burst)=>{
   glow.visible=!scene.overrideMaterial
   seeds.forEach(([x,y,z,f,delay,dx,dz,v0,i],j)=>{
     let a=(delay+t*.295)%1*3.39,launch=t-a
     let pulse=.64+.35*cos(launch*3.43+i*1.39)+.19*cos(launch*5.1+i*2.1)
     let extra=smooth(launch-burst,1.08,.2)*smooth(launch-burst,0,.05)
     let vy=v0*(17+10*pulse+extra*12)*Math.sqrt(f*intensity)
     let X=x+dx*(a*8+1.7)*f,Y=y+vy*a-10*a*a,Z=z+dz*a*8*f
     let size=(.071+.114*delay)*f*(Y<1?0:1)
     obj.position.set(X,Y,Z);obj.scale.set(size,size*1.8,size);obj.rotation.set(dz*a,.1,-dx*.71)
     obj.updateMatrix();cinders.setMatrixAt(j,obj.matrix)
     heat.setRGB(1.11,.92-.27*a,.49-.16*a);cinders.setColorAt(j,heat)
     p.set([X,Y,Z],j*3);d.set([size*(j%9?13:46),(.33-a*.06)*intensity],j*2)
   })
   cinders.instanceMatrix.needsUpdate=cinders.instanceColor.needsUpdate=true
   glows.attributes.position.needsUpdate=glows.attributes.heat.needsUpdate=true
 }
}

function bolt(app){
 const {scene,r}=app
 let pos=[],idx=[]
 function branch(x,y,dx,length,w,n,depth){
   for(let i=0;i<n;i++){
      let x2=x+dx/n+r(-1.01,1.01),y2=y-length/n+r(-.29,.26)
      let j=pos.length/3
      pos.push(x-w,y,19,x+w,y,19,x2+w,y2,19,x2-w,y2,19);idx.push(j,j+1,j+2,j,j+2,j+3)
      if(depth>0&&r()<.104)branch(x,y,r(-9,9),r(3,11),w*.61,17,depth-1)
      x=x2;y=y2;w*=.997
   }
 }
 branch(1,57,-3,35,.235,57,2)
 const m=mesh(scene,geo(pos,idx),new T.MeshBasicMaterial({color:0xf5f7ff,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.name='Branching discharge';m.renderOrder=5
 return m
}
function helicopter(app){
 const {add,ellipsoid,box,shape}=builder(),scarlet=0xc41617,dark=0x161923
 ellipsoid(0,0,0,1.46,.72,.71,scarlet);ellipsoid(-.82,.03,0,.88,.62,.64,dark)
 box(0,.02,.681,.61,.44,.06,0xffd086);box(.15,.67,0,1.08,.3,.6,scarlet)
 box(.08,.94,0,.09,.49,.1,dark);box(2.53,.19,0,2.95,.22,.21,scarlet,0,0,.11)
 box(3.96,.65,0,.35,1.16,.14,scarlet,0,0,-.33)
 for(let s of [-1,1]){
   box(-.16,-.93,s*.61,2.74,.07,.09,dark)
   for(let x of [-.64,.64])box(x,-.7,s*.48,.065,.56,.074,dark,-s*.54)
 }
 ellipsoid(.08,1.18,0,.16,.095,.16,dark)
 box(3.94,.53,.085,.105,.105,.24,dark)
 const root=shape(app.scene,'Rescue helicopter · skids and tail boom')
 const rotor=mesh(root,new T.BoxGeometry(5.84,.036,.139),new T.MeshBasicMaterial({color:0x151522}),0,1.21,0)
 const tail=mesh(root,new T.BoxGeometry(1.35,.086,.068),rotor.material,3.94,.53,.139)
 rotor.name='Main rotor · opposing blades'
 tail.name='Tail rotor · torque balance'
 return {root,rotor,tail}
}

export default function mount(api){
 const app=study(api,50,721,870),{scene,camera,renderer,r,button,range,el,on,pointer}=app,{canvas,play}=api
 camera.position.set(0,5.82,91);camera.rotation.x=.132;camera.near=.22
 const u={...field(app),screen:{value:1000},flash:{value:0},shock:{value:0},intensity:{value:1}}
 const ambient=new T.HemisphereLight(0xc2dbff,0x666177,1.08),fire=new T.DirectionalLight(0xffa370,1.23)
 fire.position.set(-5,11,-18);scene.add(ambient,fire)
 island(app,u)
 const steam=clouds(app,u),launch=sparks(app,u),electric=bolt(app),draw=tide(app,u,true)
 const ships=[vessel(app,false),vessel(app,false),vessel(app,false)]
 const choppers=[helicopter(app),helicopter(app)]
 let time=0,wind=.82,pressure=1,burst=-8,light=-5,location=0
 function strike(x=0){light=time;location=x;play('volcanofx',.87)}
 const lightning=button('Lightning',()=>strike(r(-.14,.14)));lightning.dataset.play=''
 const erupt=button('Erupt',()=>{burst=time;strike()});erupt.dataset.play=''
 range('Wind',-.9,1.2,.82,.02,x=>wind=x)
 range('Heat',.55,1.5,1,.05,x=>pressure=x)
 canvas.style.cursor='crosshair'
 on(canvas,'pointerdown',e=>{let x=pointer(e)[0]-.5;strike(x)})
 function preset(i){time=i?2.6:1.29;light=i?0:1.25;location=0;burst=i?1.92:-8}
 function update(dt){
   let t=time+=dt
   if(dt&&t-light>7.28)strike(r(-.18,.18))
   let a=t-light,flash=smooth(a,.6,.02)*(.73+.26*cos(44*a)),intensity=pressure+.44*smooth(t-burst,2.2,.1)
   u.time.value=t;u.flash.value=flash;u.intensity.value=intensity;u.screen.value=renderer.domElement.height*1.09
   ambient.intensity=1.42+flash*3.26;fire.intensity=1.42*intensity
   electric.position.x=location*119;electric.visible=flash>.05;electric.material.opacity=min(1,flash*1.76)
   steam(t,wind);launch(t,intensity,burst)
   ships.forEach((s,i)=>{
     s.scale.setScalar([.57,.49,.36][i])
     s.position.set([-26+sin(t*.19)*3,38+sin(t*.13)*7,53+cos(t*.12)*8][i],.24*sin(t*2+i),[44+3*cos(.18*t),22+4*sin(.14*t),1][i])
     s.rotation.set(.07*sin(t*1.29+i),[-.48+.24*sin(t*.33),-1.13,.79][i],.09*sin(t*2.4+i))
   })
   choppers.forEach(({root,rotor,tail},i)=>{
      const a=t*.115+i*2.87
      root.position.set(25*cos(a+.71),i?15+6*sin(a):2.3+1.4*sin(a),39+13*sin(a+.43))
      root.scale.setScalar(i?.36:.93);root.rotation.set(.09*cos(t),Math.atan2(cos(a+.43)*.41,sin(a+.71)),.06*sin(t*.81))
      rotor.rotation.y=34*t;tail.rotation.z=43*t
   })
   draw()
 }
 return {...app,preset,update}
}


