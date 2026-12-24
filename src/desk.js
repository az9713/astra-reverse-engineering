// A common 1920 × 1080 drawing surface with pointer and keyboard equivalents in the toolbar.
export const tau=Math.PI*2, clamp=(a,min,max)=>Math.max(min,Math.min(a,max))
export function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function desk(canvas,ui){
 const c=canvas.getContext('2d');canvas.width=1920;canvas.height=1080
 const zones=[],ac=new AbortController()
 const event=(target,name,f)=>target.addEventListener(name,f,{signal:ac.signal})
 const position=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*1920/b.width,(e.clientY-b.top)*1080/b.height]}
 function hit(x,y){for(let i=zones.length-1;i>=0;i--){let z=zones[i];if(x>=z.x&&y>=z.y&&x<=z.x+z.w&&y<=z.y+z.h)return z}}
 function zone(x,y,w,h,action,tag){zones.push({x,y,w,h,action,tag})}
 const api={move:null,drag:null,hover:null,dirty:true}
 let dragging=false,origin=null
 event(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);origin=hit(...position(e));dragging=true;api.down?.(origin,...position(e))})
 event(canvas,'pointermove',e=>{let [x,y]=position(e),z=hit(x,y);canvas.style.cursor=z?'pointer':'default';if(api.hover!==z?.tag){api.hover=z?.tag;api.dirty=true}
 api.move?.(x,y,dragging,origin,z)})
 event(canvas,'pointerleave',()=>{api.hover=null;api.dirty=true})
 event(canvas,'pointercancel',()=>{dragging=false;origin=null;api.dirty=true})
 event(canvas,'pointerup',e=>{let [x,y]=position(e),z=hit(x,y)
 if(dragging&&(!api.drop||!api.drop(origin,z,x,y)))z?.action?.(x,y)
 dragging=false;origin=null;api.dirty=true})
 function box(x,y,w,h,color,r=0,stroke=null,l=1){c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}}
 function dot(x,y,r,color,stroke=null,l=1){c.beginPath();c.arc(x,y,r,0,tau);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}}
 function line(x,y,X,Y,color,l=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=l;c.strokeStyle=color;c.stroke()}
 function label(str,x,y,size=20,ink='#122432',weight=400,align='left',family='Segoe UI,Arial,sans-serif',max=2000){
 c.font=weight+' '+size+'px '+family;c.textAlign=align;c.textBaseline='middle';c.fillStyle=ink;c.fillText(str,x,y,max)}
 function begin(col){zones.length=0;api.dirty=false;box(0,0,1920,1080,col)}
 function details(title,html){
  const modal=document.createElement('dialog')
  modal.style.cssText='color:#ebf4f2;background:#151d20;padding:22px;max-width:min(92vw,730px);max-height:86vh;border:1px solid #54706c;border-radius:14px'
  modal.innerHTML='<style>dialog::backdrop{background:#000c}dialog table{width:100%;border-collapse:collapse;text-align:left}dialog td,dialog th{padding:5px 10px;border-bottom:1px solid #ffffff22}</style><form method="dialog"><button style="float:right">Close</button></form><h2>'+title+'</h2>'+html
  canvas.parentElement.append(modal);modal.onclose=()=>modal.remove();modal.showModal()
  return modal
 }
 return Object.assign(api,{c,zone,hit,box,dot,line,label,begin,details,event,$:q=>ui.querySelector(q),resize(){api.dirty=true},dispose(){ac.abort();canvas.parentElement.querySelectorAll('dialog').forEach(d=>d.remove())}})
}
