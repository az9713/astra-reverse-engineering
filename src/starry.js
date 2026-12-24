// The Starry Night, 1889. Pigments and local structure sampled from the public domain
// Google Art Project reproduction via Wikimedia Commons. No picture plane in the scene.
import * as T from 'three'
import {study,geo,v,sin,cos,smooth,mix,floor,hypot,clamp,PI,tau,min,max} from './worlds'

// A palette-knife mark with a curled nose, rounded ridge and pinched tail.
function stroke(){
 let p=[],tri=[],uv=[]
 for(let [x,y,w,h] of [[-.56,.1,.05,.08],[-.26,-.04,.47,.86],[.22,-.055,.51,1],[.51,.1,.11,.32]]){
   for(let [a,b] of [[-1,0],[-.56,.83],[.46,1],[1,.2],[.64,-.48],[-.72,-.34]]){
     p.push(x,y+a*w,b*h);uv.push(x,a)
   }
 }
 for(let i=0;i<18;i++){let j=i%6===5?i-5:i+1;tri.push(i,i+6,j,j,i+6,j+6)}
 for(let i=1;i<5;i++)tri.push(0,i,i+1,18,19+i,18+i)
 const g=geo(p,tri);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
}

// Rounded, tapered knife mark with three parallel ridges and a rising, curled tip.
function ribbon(){
 const p=[],idx=[],uv=[]
 const edge=[[-1,.02],[-.71,.83],[-.51,.36],[-.16,1],[.18,.59],[.55,.91],[1,.08],[.69,-.4],[-.57,-.34]]
 for(let i=0;i<=7;i++){
   let u=i/7,x=u-.5,w=.049+.56*Math.sin(u*PI)**.52
   for(let [a,b] of edge){
     p.push(x,a*w+4.5*x*x+.14*sin(u*6.),b*w+.29*sin(u*4.1)*a+.09*cos(17.*u+6.*a))
     uv.push(x,a)
   }
 }
 for(let i=0;i<63;i++){
   let j=i%9===8?i-8:i+1
   idx.push(i,i+9,j,j,i+9,j+9)
 }
 for(let i=1;i<8;i++)idx.push(0,i,i+1,63,64+i,63+i)
 const g=geo(p,idx);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
}

export default function mount(api){
 api.canvas.getContext("webgl2",{antialias:false,preserveDrawingBuffer:true})
 const app=study(api,45.75,1889,6000),{scene,camera,renderer,r,range,button,on,pointer}=app,{canvas,play,assets}=api
 camera.near=.8;camera.updateProjectionMatrix()
 scene.add(new T.HemisphereLight(0xfff9ee,0x9eaada,1.75))
 const key=new T.DirectionalLight(0xffffed,1.7);key.position.set(-1,2,3);scene.add(key)
 const pigment=new T.MeshBasicMaterial(),opening={value:0}
 pigment.onBeforeCompile=s=>{
  s.uniforms.opening=opening
  s.vertexShader='uniform float opening; varying vec2 mark; varying float ramp;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   mark=uv;ramp=.76+.29*normal.z+.18*normal.y;
   ramp+=.12*sin(dot(instanceMatrix[3].xy,vec2(7.62,2.73)));
   #include <begin_vertex>`).replace('#include <project_vertex>',`
     vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
     vec2 offset=instanceMatrix[3].xy-vec2(16.,169.);
     float r=length(offset);
     float curl=opening*(1.-smoothstep(0.,270.,r))*smoothstep(-102.,-66.,instanceMatrix[3].z);
     float a=curl*1.3;
     mvPosition.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*(offset+normalize(offset)*148.*curl)-offset;
     mvPosition.z-=99.*curl;
     mvPosition=modelViewMatrix*mvPosition;
     gl_Position=projectionMatrix*mvPosition;`)
  s.fragmentShader='varying vec2 mark; varying float ramp;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float t=mark.y+mark.x*.12+.016*sin(13.*mark.x+mark.y*8.);
   float fleck=fract(sin(dot(floor(mark*vec2(233.,79.)),vec2(41.114,76.58)))*4358.532);
   float detail=1.-smoothstep(.035,.24,fwidth(t));
   float press=(.55*sin(t*11.+mark.x)+.3*cos(55.*t+mark.x*8.)+.2*sin(t*88.));
   diffuseColor.rgb*=1.+detail*(.27*press+.21*(fleck-.5));
   diffuseColor.rgb+=detail*vec3(.056,.063,.075)*pow(max(0.,press),4.);
   diffuseColor.rgb*=mix(vec3(.95,.97,1.),vec3(1.22,1.08,.95),smoothstep(.14,.58,diffuseColor.r));
   float groove=sin(t*25.)*.092+sin(t*47.+mark.x*5.)*.057+sin(t*107.)*.033;
   diffuseColor.rgb*=ramp+groove*(1.-smoothstep(.02,.18,fwidth(t)));
   diffuseColor.rgb+=pow(max(0.,sin(16.*t+mark.x)),12.)*.008;`)
 }
 const img=new Image();img.src=assets['starry.jpg']
 let painting,tunnel,dropped=false
 const ready=img.decode().then(()=>{
   if(dropped)return
   const cv=document.createElement('canvas'),w=cv.width=1280,h=cv.height=1014
   const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h)
   const pixels=ctx.getImageData(0,0,w,h).data
   const lum=new Float32Array(w*h)
   for(let i=0;i<w*h;i++)lum[i]=(pixels[4*i]+pixels[4*i+1]*2+pixels[4*i+2])/4
   // Hand-drawn silhouettes define perspective layers. Sampled in pixel coordinates.
   ctx.clearRect(0,0,w,h)
   function mask(rgb,coords){ctx.fillStyle=rgb;ctx.beginPath();for(let [x,y] of coords)ctx.lineTo(x,y);ctx.fill()}
   mask('#001100',[[0,725],[186,760],[440,739],[562,690],[623,721],[846,619],[943,642],[1110,594],[1250,502],[1280,510],[1280,h],[0,h]])
   mask('#002200',[[0,867],[530,811],[716,793],[938,750],[1280,726],[1280,h],[0,h]])
   mask('#003300',[[549,866],[557,834],[626,838],[667,808],[709,832],[722,636],[741,810],[765,846],[958,824],[959,888],[642,916]])
   mask('#004400',[[0,920],[590,888],[868,934],[1280,922],[1280,h],[0,h]])
   mask('#005500',[[230,h],[145,842],[199,723],[176,606],[205,504],[190,315],[218,435],[246,287],[231,181],[250,45],[266,133],[244,226],[282,315],[291,454],[306,412],[327,701],[345,579],[359,740],[377,581],[399,652],[474,743],[494,848],[601,955],[590,h]])
   const layers=ctx.getImageData(0,0,w,h).data
   const base=stroke(),helper=new T.Object3D(),c=new T.Color()
   function group(n,name){
     const obj=new T.InstancedMesh(base,pigment,n);obj.name=name;scene.add(obj);obj.count=0
     return obj
   }
   function dab(obj,x,y,z,a,b,l,d,depth,index,shine){
     helper.position.set(x,y,z);helper.rotation.set(0,b,a,'ZYX');helper.scale.set(l,d,depth)
     helper.updateMatrix();obj.setMatrixAt(obj.count,helper.matrix)
     c.setRGB(pixels[index]/255,pixels[index+1]/255,pixels[index+2]/255,T.SRGBColorSpace)
     c.multiplyScalar(shine);obj.setColorAt(obj.count++,c)
   }
   painting=group(76000,'Impasto · canvas')
   for(let j=0;j<318;j++)for(let i=0;i<(j<210?217:181);i++){
     const detail=j>=210
     let x=detail?519+(i+r())*2.82:(i+r())*5.9,y=detail?751+(j-210+r())*2.46:(j+r())*4.82
     if(!detail&&x>519&&x<1027&&y>751)continue
     let index=floor(clamp(y,8,h-9))*w+floor(clamp(x,13,w-14)),k=index*4,layer=layers[k+1]/17
     let xx=0,xy=0,yy=0
     for(let u=-6;u<=6;u+=2)for(let q=-6;q<=6;q+=2){
       const t=index+u+w*q,gx=lum[t+1]-lum[t-1],gy=lum[t+w]-lum[t-w]
       xx+=gx*gx;xy+=gx*gy;yy+=gy*gy
     }
     let angle=-.5*Math.atan2(2*xy,xx-yy)+PI/2+r(-.07,.07)
     if(r()<.5)angle+=PI
     let small=detail?.32:layer>0&&layer<5?.63:1
     let z=[-45,190,310,410,562,747][layer]+(detail?r(-6,4):r(-23,17))+lum[index]*.16
     if(layer===1||layer===2)z=mix(-47,z,smooth(y,640,860))
     if(layer===3&&y<770)z=mix(90,z,smooth(y,650,770))
     if(!layer){
       for(let [a,b] of [[138,50],[302,173],[450,539],[779,92],[904,236],[1167,173],[173,489],[416,329],[297,33],[444,46],[529,65]]){
         let k=hypot(x-a,y-b)/(a>1000?144:65)
         z+=smooth(k,1,0)*98
       }
     }
     let scale=(1200-z)/1200,edge=smooth(Math.abs(x-640),563,640)
     let X=x-640+edge*(sin(y*.082)+sin(y*.173)+sin(y*.008)) * 27
     dab(painting,scale*X,scale*(507-y),z,angle,r(-.14,.14),scale*r(21,37)*small,scale*r(4,8)*(detail?.49:.68+small*.32),scale*r(1,4),k,r(.76,1.23))
   }
   // A second, coarser pass of paint behind the projecting hills and cypress.
   // Pull colour from the adjacent sky and ridges where the camera can see behind the tree.
   for(let j=0;j<100;j++)for(let i=0;i<103;i++){
     let x=65+11*i+r(-4,4),y=20+10*j+r(-4,4)
     if(y<650 && (x<122 || x>410))continue
     let u=x,v=y
     if(x<451 && x>125)u=462+r(0,85)
     if(y>745)v=715+r(0,64)
     let colorIndex=4*(floor(v)*w+floor(u))
     let z=-82+r(-9,8),s=(1200-z)/1200
     dab(painting,(x-640)*s,(507-y)*s,z,.2*sin(y*.025)+r(-.16,.16),0,r(37,66),r(14,23),3,colorIndex,r(.61,.93))
   }
   // Short overlapping strokes catch the lamplight on painted windowpanes.
   for(let [x,y] of [[609,869],[622,865],[687,895],[703,893],[850,834],[901,854],[933,859],[985,855],[1110,875],[1135,874]]){
     let z=[-45,190,310,410,562,747][Math.round(layers[4*(y*w+x)+1]/17)]+42
     for(let i=-2;i<=2;i++){
       let s=(1200-z)/1200
       dab(painting,(x+i*1.9-640)*s,(507-y+r(-1,1))*s,z++,PI/2+r(-.09,.09),0,s*r(12,16),s*4,2,0,1)
       painting.setColorAt(painting.count-1,c.setRGB(1,.64+r(-.14,.17),.055))
     }
   }
   // A coiled funnel downstream of the central whirl, with bands taken from the sky.
   tunnel=new T.InstancedMesh(ribbon(),pigment,11800)
   tunnel.name='Impasto · curling ridges';tunnel.count=0;scene.add(tunnel)
   for(let i=0;i<11800;i++){
     let s=r(),a=r(0,tau),t=a+5.66*s
     const pinch=1-smooth(s,.65,1)
     let radius=(164+48*cos(3*t+.32*sin(a))+r(-29,29)+99*(1-s))*pinch
     let x=radius*cos(a)+sin(7.6*s)*45,y=radius*sin(a)+sin(s*10.7)*33
     let source=floor(197+91*sin(3*t+1)+r(-25,25))*w+floor(605+52*cos(t))
     let size=.21+.79*pinch
     dab(tunnel,x,y,-s*1530-102,a+1.46-.4*cos(t*3)+.19*sin(i*7.117),r(.21,1.17),size*r(48,132),size*r(4.1,13),size*r(3,17),source*4,r(.79,1.79))
   }
   // Smaller, broken filaments run along the spiralling knife marks.
   const hairs=group(6800,'Broken pigment strands')
   for(let i=0;i<6800;i++){
     const u=r(),a=r(0,tau),phase=a+5.66*u
     const fade=1-smooth(u,.65,1),sz=.20+.82*fade
     const radius=(131+44*cos(3*phase+.32*sin(a))+r(-15,24)+86*(1-u))*fade
     const j=floor(225+54*sin(phase*5)+r(-38,38))*w+floor(638+70*cos(phase))
     dab(hairs,radius*cos(a)+sin(7.6*u)*45,radius*sin(a)+sin(u*10.7)*33,-u*1530-102,
       a+1.43-.44*cos(phase*3)+r(-.22,.22),r(.13,1.24),sz*r(21,62),sz*r(1.1,5.5),sz*r(1.9,5),j*4,r(.64,1.61))
   }
   tunnel.add(hairs)
   tunnel.position.set(16,169,0)
 })
 let progress=0,speed=1,auto=true,px=0,py=0,drag
 function seek(f){progress=clamp(f);slider.value=progress}
 const slider=range('Flight',0,1,0,.001,x=>{auto=false;seek(x)})
 range('Speed',.2,2,1,.1,x=>speed=x)
 const fly=button('Fly through',()=>{if(progress>=.99)seek(0);auto=true;play('starryfx',.72)})
 fly.dataset.play=''
 button('Return to canvas',()=>{preset(0);auto=false;play('starryfx',.62)})
 function preset(i){px=py=0;seek(i?.78:0);auto=true}
 canvas.style.cursor='grab'
 on(canvas,'pointerdown',e=>{drag=[...pointer(e),px,py];canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'})
 on(canvas,'pointermove',e=>{if(drag){let [x,y]=pointer(e);px=clamp(drag[2]+(x-drag[0])*2,-1,1);py=clamp(drag[3]+(y-drag[1])*2,-1,1)}})
 on(canvas,'lostpointercapture',()=>{drag=null;canvas.style.cursor='grab'})
 function update(dt){
   if(!tunnel)return
   if(auto&&dt){seek(progress+dt*speed/26);if(progress===1)auto=false}
   const p=smooth(progress,.055,1),enter=smooth(p,.26,.60)
   const z=1200-2330*p
   const x=16*enter+sin(p*12)*61*sin(PI*p), y=169*enter-205*sin(PI*smooth(p,0,.43))
   camera.position.set(x+px*67,y-py*54,z)
   camera.lookAt(16*enter+px*100,y+55*sin(PI*enter)-py*76,z-219)
   camera.rotateZ(-1.3*enter*enter-1.3*smooth(p,.62,1))
   opening.value=smooth(z,460,100);tunnel.rotation.z=.48*enter
   tunnel.visible=z<495;painting.visible=z> -130
   scene.background=new T.Color(0x121e44).multiplyScalar(smooth(p,0,.36))
   renderer.render(scene,camera)
 }
 return {...app,preset,update,ready,dispose(){dropped=true;app.dispose()}}
}





