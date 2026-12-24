import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {study,geo,v,mesh,loft,field,noise,sin,cos,smooth,mix,floor,hypot,clamp,PI,tau,min,max,pow,abs} from './worlds'

// Fixed azimuth. Reflect the whole scene across y=0 and perturb the projected reflection.
export function tide(app,u,hot){
 const {renderer,scene,camera}=app
 const rt=new T.WebGLRenderTarget(896,504,{depthBuffer:true})
 app.releases.push(rt)
 const reflected=camera.clone()
 const surface=new T.PlaneGeometry(980,730,235,165)
 surface.rotateX(-Math.PI/2);surface.translate(0,0,-168)
 const mat=new T.ShaderMaterial({
   uniforms:{...u,ref:{value:rt.texture},res:{value:new T.Vector2()}},
   vertexShader:`
   varying vec3 P;
   uniform float shock;
   `+noise+`
   void main(){
     P=position;
     vec2 p=P.xz;
     float wave=n(p*.57+time*.69)-.5;
     float swell=sin(p.y*1.1+p.x*.17+time*2.+wave)+.7*sin(dot(p,vec2(.21,.63))-time*1.42);
     float d=length(p-vec2(0.,20.))-shock;
     P.y=${hot?'.39*swell+.32*wave':'.047*swell+1.24*exp(-abs(d)*.11)*sin(d*.69)*smoothstep(0.,4.,shock)'};
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
   fragmentShader:`
   varying vec3 P;
   uniform vec2 res;
   uniform sampler2D ref;
   uniform float shock,flash;
   `+noise+`
   void main(){
     vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;
     vec2 p=P.xz;
     vec2 w=p*vec2(.57,.93);
     float d=length(p-vec2(0.,20.))-shock;
     float ring=exp(-abs(d)*.093)*smoothstep(0.,4.,shock);
     float x=fb(w*.22+time*.29)-.5;
     float y=fb(w*.87+x*2.-time*.48)-.5;
     float z=n(w*3.6+y*2.6+time*.94)-.5;
     float amp=x*.67+y*.67+z*.21+sin(d*.73)*ring*.44;
     vec2 offset=vec2(.045*(x+y+.32*z),.241*amp);
     ${hot?'offset*=1.53;':'offset*=.56;'}
     vec3 reflected=texture2D(ref,clamp(uv+offset,.002,.998)).rgb;
     vec3 sky=texture2D(ref,clamp(uv+offset*1.3,.002,.998)).rgb;
     vec3 c=(reflected*.75+sky*.25);
     ${hot?`
      vec3 ocean=vec3(.006,.014,.026)+vec3(.044,.062,.092)*smoothstep(-.28,.34,amp);
      c=mix(ocean,c,.18+.51*smoothstep(-.21,.34,amp));
      float path=exp(-abs(uv.x-.49+x*.09)*13.);
      c+=vec3(1.,.39,.095)*path*(.044+1.1*smoothstep(.17,.34,amp));
      c+=vec3(.5,.74,1.)*(.026+path*.087)*flash;
      c*=.72+.65*smoothstep(.0,.25,amp);
      c+=vec3(.63,.42,.25)*pow(smoothstep(.22,.39,amp),4.);
     `:`
      vec3 water=vec3(.071,.441,.443)+vec3(.21,.27,.22)*(x+.47)+.12*y;
      c=mix(water,c,.28+.20*smoothstep(.03,.35,amp));
      float foam=ring*(.45+.53*sin(d*.68))*(.68+.76*z);
      c=mix(c,vec3(.91,.98,1.),max(0.,foam));
     `}
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`})
 const sea=mesh(scene,surface,mat);sea.name='Water · projected reflection'
 return ()=>{
   if(!scene.overrideMaterial){
    reflected.copy(camera);reflected.position.y*=-1;reflected.rotation.x*=-1
    sea.visible=false
    renderer.setRenderTarget(rt);renderer.render(scene,reflected);renderer.setRenderTarget(null)
    renderer.getDrawingBufferSize(mat.uniforms.res.value)
    sea.visible=true
   }
   renderer.render(scene,camera)
 }
}

// Bake the fittings into one draw call, with local coordinates kept on each separate moving hull.
export function builder(){
 const positions=[],colors=[],normals=[]
 function add(g,c,x,y,z,rx=0,ry=0,rz=0){
   if(g.index){const f=g.toNonIndexed();g.dispose();g=f}
   const col=new T.Color(c)
   g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
   const p=g.attributes.position
   for(let i=0;i<p.count;i++)colors.push(col.r,col.g,col.b)
   for(let a of p.array)positions.push(a)
   for(let a of g.attributes.normal.array)normals.push(a)
   g.dispose()
 }
 function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
   let g=min(w,h,d)>.16?new RoundedBoxGeometry(w,h,d,1,.05):new T.BoxGeometry(w,h,d)
   add(g,c,x,y,z,rx,ry,rz)
 }
 function ellipsoid(x,y,z,w,h,d,c){add(new T.SphereGeometry(1,8,6).scale(w,h,d),c,x,y,z)}
 function shape(scene,name){
   const g=geo(positions,null,colors);g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   const m=mesh(scene,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.67,metalness:.15,side:T.DoubleSide}));m.name=name;return m
 }
 return {add,box,ellipsoid,shape}
}
export function vessel(app,tour){
 const {scene,r}=app,{box,ellipsoid,shape,add}=builder()
 const navy=0x102236,cream=0xf7f6db,red=0xe84b18,paint=tour?cream:0x19212e
 const hulls=tour?[-1.41,1.41]:[0]
 for(let a of hulls){
   const w=tour?.89:2.19
   const g=loft(),c=new T.Color(0xffffff)
   g.ring(8,6,(angle,k,i)=>{
     let [x,y]=[[-.68,-.74],[.68,-.74],[.94,-.27],[1,.79],[.84,.98],[-.84,.98],[-1,.79],[-.94,-.27]][i]
     let z=[-6.72,-6,-4,2.8,5.76,6.02][k]
     g.point(x*w*[.02,.55,1,1,1,.95][k],y+(k===0?.34:0),z,c)
   })
   add(g.toGeometry(),paint,a,0,0)
   box(a,.12,0,w*1.98,.19,11.8,tour?navy:red)
 }
 box(0,1.05,0,4.53,.27,11.99,cream)
 box(0,1.53,tour?.05:-2.17,4.06,1.02,tour?10.76:5.8,paint)
 box(0,2.26,tour?.04:-2.27,3.97,.67,tour?10.71:5.7,navy)
 box(0,2.65,tour?.04:-2.27,4.44,.14,tour?11.16:6.06,red)
 box(0,2.76,tour?.04:-2.27,4.46,.16,tour?11.24:6.12,paint)
 box(0,3.21,-3.03,3.11,.82,2.13,cream)
 box(0,3.78,-3.03,3.23,.52,2.22,navy)
 box(0,4.11,-3.03,3.52,.17,2.43,tour?red:cream)
 box(0,4.76,-3,.094,1.3,.094,paint);box(0,5.13,-3,1.4,.094,.094,cream)
 for(let s of [-1,1]){
   const z=tour?0:-2,d=tour?10.9:5.56
   for(let i=0;i<8;i++){
     let x=z+(i/7-.5)*d
     box(s*2,2.2,x,.11,.75,.082,paint);box(s*2.14,3.14,x,.05,.66,.05,cream)
     if(!tour)ellipsoid(s*2.24,1.3,x+.3,.08,.073,.081,0xffeeaa)
   }
   for(let h of [2.97,3.45])box(s*2.14,h,z,.05,.05,d+.09,cream)
   box(s*1.53,3.78,-1.92,.12,.53,.12,cream)
 }
 for(let i=-2;i<=2;i++)box(i*.95,2.24,tour?5.41:.6,.075,.76,.075,cream)
 if(tour){
   for(let j=0;j<22;j++){
     let x=(j%5-2)*.82+r(-.08,.08),z=-1+floor(j/5)*1.36+r(-.17,.17),h=r(.93,1.19)
     let coat=[0xb52a11,0x134e88,0x276351,0xffae10,0x23455e][floor(r(0,5))]
     for(let s of [-1,1])box(x+s*.093,3.07,z,.105,.47,.14,navy)
     ellipsoid(x,3.23+h*.21,z,.196,.31*h,.148,coat);ellipsoid(x,3.29+h*.56,z,.14,.15,.14,0xae7861)
   }
   box(0,3.45,5.48,4.32,.057,.06,cream)
 }else{
   box(0,3.58,.08,.85,1.52,.9,red)
   for(let s of [-1,1])box(s*1.62,2.3,4.6,.2,2.3,.21,red)
   box(0,3.47,4.6,3.6,.17,.24,red);box(0,1.59,2.81,2.22,.77,2.04,0x536567)
 }
 return shape(scene,tour?'Catamaran · crew and observation deck':'Support vessel · stern hoist')
}

