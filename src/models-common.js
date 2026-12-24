import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const PI=Math.PI, TAU=PI*2, V=(...a)=>new T.Vector3(...a), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t
export function rand(seed=347){return ()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
export function mesh(root,geo,mat,x=0,y=0,z=0,name=''){
 const a=new T.Mesh(geo,mat);a.name=name;a.position.set(x,y,z);root.add(a);return a
}
export function group(root,x=0,y=0,z=0){
 const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
}
export function box(root,mat,w,h,d,x,y,z,r=.015){
 return mesh(root,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),mat,x,y,z)
}
export function cloth(color,options={}){return new T.MeshStandardMaterial({color,roughness:.65,...options})}
export function pipe(points,r=.025,n=24,m=7){return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,m)}
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function free(root){
 const set=new Set()
 root.traverse(o=>{for(const m of [o.material].flat())if(m){set.add(m);for(const x of Object.values(m))if(x?.isTexture)set.add(x)}
 if(o.geometry)set.add(o.geometry);if(o.isInstancedMesh)set.add(o);if(o.shadow)set.add(o.shadow)})
 set.forEach(m=>m.dispose())
}
export function studio(canvas,fov,bg,css=''){
 const scene=new T.Scene(),camera=fov?new T.PerspectiveCamera(fov,16/9,.05,200):new T.OrthographicCamera(-8,8,4.5,-4.5,.05,200)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
 canvas.style.background=bg
 const cover=document.createElement('div')
 cover.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;container-type:inline-size;overflow:hidden;'+css
 canvas.parentElement.append(cover)
 const abort=new AbortController()
 function listen(el,evt,fn){el.addEventListener(evt,fn,{signal:abort.signal})}
 function sun(x,y,z,power=2,color=0xffffff,extent=0){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
 if(extent){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.1,far:90});l.shadow.normalBias=.013;l.shadow.bias=-.0002}
 return l}
 function resize(w,h){if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();cover.style.width=w+'px';cover.style.height=h+'px'}
 function dispose(){abort.abort();cover.remove();free(scene);scene.background?.dispose?.();scene.environment?.dispose?.();renderer.dispose()}
 return {scene,camera,renderer,cover,listen,sun,resize,dispose}
}
export function drag(canvas,move,start=()=>{},end=()=>{}){
 let x,y,id;canvas.style.cursor='grab'
 canvas.onpointerdown=e=>{id=e.pointerId;x=e.clientX;y=e.clientY;canvas.setPointerCapture(id);canvas.style.cursor='grabbing';start(e)}
 canvas.onpointermove=e=>{if(id!==e.pointerId)return;move((e.clientX-x)/canvas.clientWidth,(e.clientY-y)/canvas.clientHeight,e);x=e.clientX;y=e.clientY}
 canvas.onlostpointercapture=e=>{if(id===e.pointerId){id=null;canvas.style.cursor='grab';end(e)}}
}
export function round(w,h,r,x=0,y=0,path=new T.Shape()){
 const l=x-w/2,b=y-h/2,u=x+w/2,t=y+h/2
 path.moveTo(l+r,b);path.lineTo(u-r,b);path.quadraticCurveTo(u,b,u,b+r);path.lineTo(u,t-r);path.quadraticCurveTo(u,t,u-r,t);path.lineTo(l+r,t);path.quadraticCurveTo(l,t,l,t-r);path.lineTo(l,b+r);path.quadraticCurveTo(l,b,l+r,b);return path
}
export function plate(path,depth,r=.02,n=4){
 return new T.ExtrudeGeometry(path,{depth,bevelEnabled:!!r,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:n}).translate(0,0,-depth/2)
}
export function instances(root,geo,mat,items,name){
 const g=new T.InstancedMesh(geo,mat,items.length);g.name=name;root.add(g)
 const obj=new T.Object3D()
 items.forEach(([x,y,z,w,h=w,d=w,color,rx=0,ry=0,rz=0],i)=>{obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix();g.setMatrixAt(i,obj.matrix);if(color!=null)g.setColorAt(i,new T.Color(color))})
 return g
}
