// Small reusable pieces for the four natural studies.
import * as T from 'three'
export const {sin,cos,PI,abs,sqrt,pow,exp,min,max,floor,hypot}=Math, tau=PI*2
export const clamp=(x,a=0,b=1)=>min(b,max(a,x))
export function smooth(x,l=0,h=1){let a=clamp((x-l)/(h-l));return a*a*(3-2*a)}
export const mix=(a,b,f)=>a+(b-a)*f
export function seeded(seed){ return (a=0,b=1)=>mix(a,b,((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296) }
export const v=(...xyz)=>new T.Vector3(...xyz)
export function geo(p,i,c) {
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 if(i)g.setIndex(i)
 if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}
export function mesh(parent,g,m,x=0,y=0,z=0) {
 const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o
}
export function study({canvas,ui},fov,seed,far=300){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(fov,16/9,.005,far)
 const bindings=[],releases=[],r=seeded(seed)
 function resize(w,h){
   renderer.setPixelRatio(min(devicePixelRatio,1.5,1920/w))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 function on(o,event,func){ o.addEventListener(event,func);bindings.push(()=>o.removeEventListener(event,func)) }
 function dispose(){
   bindings.forEach(fn=>fn())
   let all=new Set(releases)
   scene.traverse(o=>{all.add(o.geometry);for(const m of [o.material].flat())all.add(m);if(o.isInstancedMesh)all.add(o)})
   all.forEach(o=>o?.dispose());renderer.dispose()
 }
 function el(tag,txt,parent=ui){let e=document.createElement(tag);e.textContent=txt;parent.appendChild(e);return e}
 function button(txt,fn){let e=el('button',txt);on(e,'click',fn);return e}
 function range(txt,lo,hi,start,step,fn){let e=el('input','',el('label',txt));e.type='range';e.min=lo;e.max=hi;e.step=step;e.value=start;on(e,'input',()=>fn(+e.value));return e}
 function pointer(e){let a=canvas.getBoundingClientRect();return [(e.clientX-a.left)/a.width,(e.clientY-a.top)/a.height]}
 return {renderer,scene,camera,resize,dispose,button,el,range,r,on,pointer,releases}
}

// Tiled random signal. Hardware bilinear interpolation for animated fields.
export function field(app){
 const rand=seeded(17812),size=256,d=Uint8Array.from({length:size*size*4},()=>rand(0,256))
 const t=new T.DataTexture(d,size,size,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;app.releases.push(t)
 return {rng:{value:t},time:{value:0}}
}
export const noise=`
uniform sampler2D rng;
uniform float time;
float n(vec2 p){
 vec2 f=fract(p);return texture2D(rng,(floor(p)+f*f*(3.-2.*f)+.5)/256.).x;
}
float fb(vec2 p){
 mat2 m=mat2(1.71,1.12,-1.12,1.71);
 return .51*n(p)+.27*n(p=m*p)+.14*n(p=m*p)+.08*n(m*p);
}
`
// Constructs a cross-section swept along a centerline. Used for bodies, fins, sponges and branches.
export function loft(){
 const pos=[],idx=[],col=[]
 function ring(n,sections,fn,wrap=true){
   let start=pos.length/3
   for(let j=0;j<sections;j++)for(let k=0;k<n;k++){
     let i=start+j*n+k
     fn(k*tau/n,j,k)
     if(j>0&&(k>0||wrap)){
       let h=k?i-1:i+n-1;idx.push(h-n,h,i,i,i-n,h-n)
     }
   }
 }
 function point(x,y,z,c,b=1){pos.push(x,y,z);col.push(c.r*b,c.g*b,c.b*b)}
 function toGeometry(){return geo(pos,idx,col)}
 return {ring,point,toGeometry}
}
