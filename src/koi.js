import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const {sin,cos,sqrt,abs,pow,PI,max,min}=Math, tau=2*PI
const V=(...a)=>new T.Vector3(...a)
const lerp=(a,b,t)=>a+(b-a)*t
const white=0xf4f0e9

// Each station is x, center height, vertical radius, horizontal radius.
// Both the outside and the skeleton are indexed into these same sections.
const stations=[[-2.72,-.09,.01,.01],[-2.61,-.09,.254,.124],[-2.25,-.087,.28,.16],[-1.66,-.064,.354,.223],[-.75,-.012,.54,.367],[.2,.04,.82,.56],[1.18,.095,1.065,.759],[1.72,.101,1.092,.785],[2.2,.09,1.025,.716],[2.64,.081,.866,.61],[3.1,.061,.59,.41],[3.34,.047,.33,.24],[3.44,.04,.12,.106],[3.462,.04,.001,.001]]
function cross(x){
  let i=0
  while(i<stations.length-2 && x>stations[i+1][0])i++
  let a=stations[max(0,i-1)],b=stations[i],c=stations[i+1],d=stations[min(i+2,stations.length-1)]
  const h=c[0]-b[0],t=T.MathUtils.clamp((x-b[0])/h,0,1)
  return [1,2,3].map(j=>lerp(b[j],c[j],t*t*(3-2*t))+h*t*(1-t)*((1-t)*(c[j]-a[j])/(c[0]-a[0])-t*(d[j]-b[j])/(d[0]-b[0])))
}
function skin(x,a,e=0){
  const [y,r,w]=cross(x)
  return V(x,y+(r+e)*sin(a),(w+e)*cos(a))
}
function paint(p){
  const {x,y,z}=p
  const u=x+.065*sin(12*y+2*x)+.032*cos(17*y+3*z)+.015*cos(31*y+x)
  const v=y+.07*cos(10*x)+.025*sin(24*x+z)
  function spot(h,k,w,r){return ((u-h)/w)**2+((v-k)/r)**2<1}
  if(spot(.8,.48,.37,.48)||spot(.485,.32,.16,.17)||spot(1.23,1.04,.18,.19)||spot(1.97,.145,.15,.21)||spot(-.78,.07,.325,.26)||spot(-1.89,-.06,.13,.1))return 0x13141a
  if(spot(1.55,.63,.59,1.52)||spot(1.79,-.348,.34,.6)||spot(2.78,.328,.46,.394)||spot(2.46,.65,.45,.19)||spot(3.27,-.47,.45,.4)||spot(1.76,1.12,.94,.21)||spot(-.52,.378,.68,.642)||spot(-1.48,-.219,.31,.28)||spot(-2.455,.021,.32,.126))return 0xf5800b
  return white
}
function surface(nu,nv,fn){
  const pos=[],col=[],idx=[]
  for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++){
    const [p,c]=fn(u/nu,v/nv)
    pos.push(p.x,p.y,p.z)
    if(c)col.push(c.r,c.g,c.b)
    if(u&&v){
      let i=v*(nu+1)+u
      idx.push(i-nu-2,i-nu-1,i,i-nu-2,i,i-1)
    }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if(col.length)g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}
export default function mount({canvas,ui}){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(22,16/9,.1,140)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
  renderer.setPixelRatio(min(max(devicePixelRatio,1.36),1.65))
  scene.background=new T.Color(0x182225)
  const cut={value:0},clock={value:0},batches=new Map()
  function add(g,m,parent=scene,name=''){
    const obj=new T.Mesh(g,m)
    obj.name=name;parent.add(obj)
    return obj
  }
  function batch(g,m){
    if(!batches.has(m))batches.set(m,[])
    g.deleteAttribute('uv')
    batches.get(m).push(g)
  }
  function tissue(name,kind,color,config={}){
    let mat=new T.MeshPhongMaterial({color,shininess:40,specular:0x494949,...config})
    mat.name=name
    mat.customProgramCacheKey=()=>kind
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{cut,clock})
      s.vertexShader='uniform float clock; varying float planeX;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        vec3 transformed=vec3(position);
        planeX=position.x;
        float tail=1.0-smoothstep(-5.,1.,position.x);
        transformed.z+=tail*tail*.43*sin(clock*2.5+position.x*1.53);
        transformed.y+=.025*sin(clock*2.+position.x*.8);
      `)
      s.fragmentShader='uniform float cut; varying float planeX;\n'+s.fragmentShader
        .replace('#include <clipping_planes_fragment>',kind==='skin'?'if (planeX<cut) discard;':'if (planeX>=cut) discard;')
        .replace('#include <opaque_fragment>',`
          float d=abs(planeX-cut);
          float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
          outgoingLight+=vec3(.48,1.9,3.4)*exp(-d*12.)+vec3(.35,.58,.82)*exp(-d*3.5);
          ${kind==='shell'?'diffuseColor.a+=.39*edge+.14*exp(-d*9.); outgoingLight=vec3(.26,.46,.58)+edge*vec3(.5,.6,.7);':'outgoingLight+=edge*vec3(.038,.062,.078);'}
          #include <opaque_fragment>
        `)
    }
    return mat
  }
  const flesh=tissue('Sanke skin','skin',0xffffff,{vertexColors:true,shininess:55})
  const scales=tissue('Raised imbricated scales','skin',0xffffff,{vertexColors:true,shininess:48,specular:0x777774})
  const shell=tissue('Soft tissue','shell',0xa6deeb,{transparent:true,opacity:.29,depthWrite:false})
  const bones=tissue('Axial skeleton','bone',0xfff1cc,{emissive:0x8c9386})
  const thin=tissue('Spines and rays','bone',0xfff8dd,{emissive:0x697260})
  const translucent=tissue('Fin membrane','shell',0xadcfde,{transparent:true,opacity:.076,depthWrite:false,side:T.DoubleSide})
  const veil=tissue('Fins','skin',0xfff4db,{transparent:true,opacity:.78,depthWrite:false,side:T.DoubleSide})
  const finRay=tissue('Fin supports','skin',0xe2c9ad,{emissive:0x171313})
  const ivory=tissue('Barbels','skin',0xffd294)
  const amber=tissue('Iris','skin',0xf3a624)
  const dark=tissue('Pupil','skin',0x170f0d,{shininess:100,specular:0xffffff})
  const glint=tissue('Corneal reflection','skin',0xffffff,{emissive:0xffffff})
  const gill=tissue('Gill cleft','skin',0x7e3a1a)
  const color=(p,s=1)=>new T.Color(paint(p)).multiplyScalar(s)
  const body=surface(280,112,(u,v)=>{
    const p=skin(lerp(-2.72,3.462,u),tau*v)
    return [p,color(p,p.x<2.2?.77:1)]
  })
  add(body,flesh,scene,'Koi')
  add(body,shell,scene,'Radiograph').renderOrder=3
  // Convex staggered scale plates follow the local curvature, including the tail.
  let band=0
  for(let x=-2.56;x<2.29;x+=.067+.026*cross(x)[1]){
    let [y,r,w]=cross(x)
    for(let j=0;j<36;j++){
      const a=tau*(j+.5*(band%2))/36
      if(x>2.13+.165*cos(a)*cos(a)+.05*sin(a))continue
      const stain=color(skin(x,a),.93+.085*sin(x*131+33*a))
      const width=.067+.026*r
      const g=surface(10,3,(u,v)=>{
        let q=1-v*.999,dx=q*cos(tau*u),dy=q*sin(tau*u)
        const p=skin(x+dx*width*1.045,a+dy*.156,.004+.027*(1-q*q)-.012*dx)
        return [p,stain.clone().multiplyScalar(.68+.38*(1-q*q))]
      })
      batch(g,scales)
    }
    band++
  }
  function oval(m,p,r,tilt=0){
    batch(new T.SphereGeometry(1,22,14).scale(...r).rotateZ(tilt).translate(...p),m)
  }
  function rod(m,list,r,r2=r,n=9,k=6){
    let c=new T.CatmullRomCurve3(list.map(a=>a.isVector3?a:V(...a)))
    const g=new T.TubeGeometry(c,n,1,k,false),pos=g.attributes.position
    for(let i=0;i<=n;i++){
      let p=c.getPointAt(i/n)
      for(let j=0;j<=k;j++){
        let index=i*(k+1)+j,v=V().fromBufferAttribute(pos,index).sub(p).multiplyScalar(lerp(r,r2,i/n)).add(p)
        pos.setXYZ(index,v.x,v.y,v.z)
      }
    }
    batch(g,m)
  }
  for(let s of [-1,1]){
    const z=.407*s
    oval(amber,[3.07,.226,z],[.097,.106,.048],-.05)
    oval(dark,[3.084,.226,z+.027*s],[.076,.088,.043])
    oval(glint,[3.052,.26,z+.063*s],[.017,.021,.008])
    oval(gill,[3.32,.209,.227*s],[.025,.016,.017],-.4)
    rod(gill,[[3.47,.013,0],[3.41,.001,.164*s],[3.313,-.04,.248*s]],.015,.006)
    rod(ivory,[[3.375,-.02,.173*s],[3.518,-.071,.25*s],[3.59,-.184,.297*s],[3.556,-.314,.33*s]],.023,.004)
    rod(ivory,[[3.417,.031,.11*s],[3.54,.02,.108*s],[3.606,-.114,.098*s]],.019,.003)
    rod(gill,Array.from({length:13},(_,i)=>{
      let a=lerp(-.7,.77,i/12),p=skin(2.15+.72*a*a,a,.012);p.z*=s;return p
    }),.018,.006,22)
  }
  function fin(n,edge){
    const membrane=surface(16,n*2,(u,v)=>[edge(u,v)])
    batch(membrane.clone(),translucent);batch(membrane,veil)
    for(let i=0;i<=n;i++){
      const ray=u=>edge(u,i/n)
      rod(finRay,[ray(0),ray(.4),ray(.76),ray(1)],.009,.004)
      rod(thin,[ray(0),ray(.4),ray(.75)],.014,.006)
      for(let f of [-1,1])rod(thin,[ray(.74),edge(.9,(i+f*.167)/n),edge(1,(i+f*.25)/n)],.008,.0025,4)
    }
  }
  // The caudal fin curves into two tapering lobes.
  fin(20,(u,v)=>{
    const a=2*v-1,l=1.08+.82*pow(abs(a),1.67)
    return V(-2.55-l*u,-.09+a*(.235+1.17*u),.102*sin(u*PI)*cos(PI*v))
  })
  fin(19,(u,v)=>{
    let x=lerp(-.97,1.66,v)
    return V(x-u*(.61+.26*(1-v)),skin(x,PI/2).y-.04+u*(.46+.395*v)+.064*sin(PI*u),.062*sin(PI*u))
  })
  fin(9,(u,v)=>{
    const x=-1.46+v*.741
    const t=u*(.53+.47*sqrt(max(0,4*v*(1-v))))
    return V(x-t*(.71-.18*v),skin(x,-PI/2).y+.035-t*(.47+.31*v),-.06*sin(PI*u))
  })
  // Project each lateral fan onto a rounded, asymmetric margin. Shorter
  // peripheral rays and a curled leading edge give the membrane a taper.
  function fan(u,v,s,pectoral){
    const a=T.MathUtils.clamp(v,0,1)
    const arc=sqrt(4*a*(1-a))
    const length=u*(.51+.49*arc)*(1+.011*sin(PI*v*20)*pow(u,6))
    const curl=sin(PI*u)
    const ripple=.035*sin(2*PI*v)*u*u
    if(pectoral)return V(1.995+.28*v-length*(.97-.71*v)-.062*curl,
      -.36-.145*v-length*(1.31-.49*v)+.075*curl,
      s*(.529+.49*length+.098*curl+ripple))
    return V(.05+.295*v-length*(.66-.44*v)-.029*curl,
      -.644-length*(.76+.23*v),s*(.187+.45*length+.09*v+.063*curl+ripple))
  }
  for(let s of [-1,1]){
    fin(12,(u,v)=>fan(u,v,s,false))
    fin(16,(u,v)=>fan(u,v,s,true))
  }
  const axis=x=>cross(x)[0]+.143*cross(x)[1]
  for(let i=0;i<=39;i++){
    const x=-2.63+i*.128,y=axis(x),r=cross(x)[1],size=.045+.027*r
    oval(bones,[x,y,0],[.079,size,size])
    let h=.65*r
    rod(thin,[[x,y,0],[x-.048,y+.22*h,0],[x-.135,y+h,0]],.023,.006)
    if(i<=14 && i%2===0){
      rod(thin,[[x,y,0],[x-.065,y-.47*r,0],[x-.128,y-r,0]],.02,.005)
    }else if(i>14 && i<=37){
      for(let s of [-1,1]){
        const arc=Array.from({length:9},(_,j)=>{
          let a=lerp(.97,-1.34,j/8)
          let p=skin(x-.13-.139*cos(a),a)
          p.y*=.915;p.z*=s*.85;return p
        })
        rod(bones,[V(x,y,0),V(x-.04,y+.28*r,.104*s),...arc],.028,.012,20)
      }
    }
  }
  oval(bones,[2.56,.401,0],[.6,.238,.39],-.18)
  oval(bones,[3.018,.318,0],[.407,.129,.249],-.337)
  for(let s of [-1,1]){
    oval(bones,[2.547,.182,.253*s],[.323,.336,.143],.18)
    for(let j=0;j<5;j++){
      let x=2.12+j*.068
      rod(thin,[[x,.33,0],[x-.072,.08,.435*s],[x-.065,-.283,.405*s],[x+.14,-.446,.159*s]],.03,.017,12)
    }
    rod(bones,[[2.32,.186,.166*s],[2.2,-.255,.448*s],[2.106,-.426,.549*s]],.085,.044)
    batch(new T.TorusGeometry(.139,.031,8,38).translate(3.04,.238,s*.353),bones)
    // Tie the orbit into the brow, the cheek plate and the nasal roof.
    rod(bones,[[2.701,.266,.266*s],[2.822,.324,.33*s],[2.934,.333,.353*s]],.082,.032)
    rod(bones,[[2.66,.062,.316*s],[2.831,.097,.346*s],[2.937,.145,.353*s]],.052,.027)
    rod(bones,[[2.86,.419,.171*s],[2.99,.402,.31*s],[3.053,.376,.353*s]],.059,.029)
    rod(bones,[[3.165,.298,.353*s],[3.191,.293,.269*s],[3.226,.261,.142*s]],.028,.051)
    rod(bones,[[3.058,.1,.353*s],[3.102,.033,.27*s],[3.175,-.01,.182*s]],.023,.036)
    rod(bones,[[2.51,.077,.273*s],[2.775,-.306,.287*s],[3.147,-.242,.154*s],[3.418,-.043,0]],.046,.026)
    rod(bones,[[2.673,-.105,.335*s],[3.005,-.044,.254*s],[3.419,.039,0]],.031,.027)
    for(let j=0;j<4;j++)
      rod(thin,[[2.51+j*.053,.083,.387*s],[2.606+j*.05,-.204,.344*s],[2.64+j*.063,-.343,.317*s]],.026,.008)
  }
  const organ=tissue('Swim bladder','bone',0xabcdd8,{emissive:0x596565,transparent:true,opacity:.64,depthWrite:false})
  oval(organ,[1.48,-.321,0],[.53,.169,.19],.265)
  oval(organ,[.68,-.495,0],[.358,.111,.128],.116)
  for(let [m,geos] of batches){
    const obj=add(mergeGeometries(geos),m,scene,m.name)
    geos.forEach(g=>g.dispose())
    obj.frustumCulled=false
  }
  batches.clear()
  // Slotted carriage rides the rails. The metal back arc leaves the specimen visible.
  const rig=new T.Group();scene.add(rig)
  const track=new T.MeshBasicMaterial({color:0x111a1e})
  const metal=new T.MeshPhongMaterial({color:0x485658,shininess:51,specular:0x9aafbf})
  const rim=new T.MeshPhongMaterial({color:0x20272a,shininess:30,specular:0xaecef0})
  const led=new T.MeshBasicMaterial({color:0xcfecff})
  function box(parent,m,x,y,z,w,h,d,b=.03){
    const o=add(new RoundedBoxGeometry(w,h,d,2,b),m,parent,'Scanner rail')
    o.position.set(x,y,z)
    return o
  }
  for(let [r,w,m] of [[2.51,.099,rim],[2.454,.035,metal]]){
    let o=add(new T.TorusGeometry(r,w,15,128,PI),m,rig,'Rear gantry')
    o.rotation.y=PI/2;o.rotation.z=-PI/2
  }
  for(let i of [-1,1]){
    box(rig,metal,0,i*2.494,0,.267,.20,.295)
    box(rig,led,0,i*2.487,.149,.154,.025,.006)
    box(scene,track,0,-2.84,i*.629,34,.039,.057)
    box(scene,track,0,-2.824,i*.644,34,.019,.014)
    box(rig,metal,0,-2.76,i*.628,.572,.13,.272)
  }
  box(rig,rim,0,-2.642,0,.555,.255,1.94)
  box(rig,led,0,-2.64,.972,.318,.018,.007)
  add(new T.TorusGeometry(2.41,.0065,8,160),led,rig,'Luminous glass edge').rotation.y=PI/2
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 xy;void main(){xy=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xy;void main(){float r=length(xy);
      float glow=.012+.19*pow(r,17.)+.055*pow(r,5.);
      gl_FragColor=vec4(.38,.68,1.,glow);}`})
  let disk=add(new T.CircleGeometry(2.41,160),glass,rig,'Scan plane')
  disk.rotation.y=PI/2;disk.renderOrder=6
  // The soft halo follows the local radius so the glow dies out beyond the nose.
  const haze=add(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;void main(){float r=dot(st,st);
      gl_FragColor=vec4(.54,.79,1.,.51*exp(-5.*r));}`
  }),rig,'Beam scattering')
  haze.renderOrder=8
  const lamp=new T.PointLight(0xbdeaff,3.05,2.65);lamp.position.set(0,.282,1.35);rig.add(lamp)
  const light=(c,b,p)=>{let l=new T.DirectionalLight(c,b);l.position.set(...p);scene.add(l)}
  light(0xffeee3,2.24,[3,5,3]);light(0xafdafe,1.86,[-1,2,-3])
  scene.add(new T.HemisphereLight(0xf0fbff,0xb7a69b,1.35))
  let floor=add(new T.PlaneGeometry(160,160),new T.ShaderMaterial({
    uniforms:{cut},vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`varying vec3 wp;uniform float cut;void main(){
      vec2 p=wp.xz;
      float d=length((p-vec2(.4,-.4))/vec2(3.23,.87));
      float scan=length((p-vec2(cut-.2,.0))/vec2(.637,2.034));
      float sh=exp(-d*d*1.26)*.97;
      float l=exp(-scan*scan)*.177;
      float rimlight=length((p-vec2(cut-.13,-.12))/vec2(.55,2.27));
      l+=.12*exp(-abs(rimlight-1.)*8.);
      float poolX=clamp((p.x+2.8)/6.28,0.,1.);
      float thickness=.18+.91*pow(sin(poolX*3.14159),.49)*smoothstep(0.,.72,poolX);
      float under=1.-smoothstep(thickness*.62,thickness+.27,abs(p.y-.46-.11*p.x));
      float caustic=sin(24.*p.x+3.*sin(p.y*2.)+sin(p.x*16.)*.35);
      l+=under*(.13+.05*caustic+.29*exp(-32.*abs(p.y-.39-.11*p.x)))*smoothstep(.0,.3,cut-p.x)*smoothstep(.02,.08,poolX)*(1.-smoothstep(.91,1.,poolX));
      vec2 ref=(p-vec2(.6,.47))/vec2(3.25,1.36);
      float lit=(1.-smoothstep(.2,1.1,length(ref)))*smoothstep(-.04,.06,cut-p.x);
      l+=lit*(.096+.034*sin(p.x*23.-2.*p.y+sin(p.x*9.)*.6+5.*sin(p.y)));
      vec3 base=vec3(.092,.132,.142)+vec3(.041,.056,.049)*exp(-length(p)*.11);
      base=mix(base,vec3(.094,.133,.145),smoothstep(5.,18.,length(p)));
      gl_FragColor=vec4(base*(1.-sh)+l*vec3(.87,.94,.96),1.);}`}),scene,'Studio')
  floor.rotation.x=-PI/2;floor.position.y=-2.855
  ui.innerHTML='<button data-auto class="active">Auto scan</button><label>Scan <input aria-label="Scan" type="range" min="0" max="1000" value="556"></label><button data-p="0">Skin</button><button data-p="1">X-ray</button><label>View <input aria-label="View" type="range" min="-65" max="65" value="-18"></label>'
  const autoBtn=ui.querySelector('button'),[slide,angle]=ui.querySelectorAll('input')
  let auto=true,phase=.537,motion=0,drag=false
  function setAuto(v){auto=v;autoBtn.classList.toggle('active',auto)}
  function set(p){cut.value=lerp(-4.88,3.86,p);slide.value=Math.round(p*1000)}
  function scrub(p){setAuto(false);set(p);phase=Math.acos(1-p*2)/PI}
  autoBtn.onclick=()=>setAuto(!auto)
  slide.oninput=()=>scrub(+slide.value/1000)
  for(let b of ui.querySelectorAll('[data-p]'))b.onclick=()=>scrub(+b.dataset.p)
  function view(){
    const yaw=+angle.value*PI/180
    camera.position.set(16*sin(yaw)-.02,1.96,16*cos(yaw))
    camera.lookAt(-.02,-.084,0)
  }
  angle.oninput=view
  function move(e){
    if(!drag)return
    const b=canvas.getBoundingClientRect(),q=(e.clientX-b.left)/b.width
    let ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(q*2-1,0),camera)
    let hit=ray.ray.intersectPlane(new T.Plane(V(0,0,1),0),V())
    if(hit)scrub(T.MathUtils.clamp((hit.x+4.88)/8.74,0,1))
  }
  function down(e){drag=true;canvas.setPointerCapture(e.pointerId);move(e)}
  function up(){drag=false}
  canvas.style.touchAction='none';canvas.style.cursor='ew-resize'
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('lostpointercapture',up)
  view();set(.558)
  return {renderer,scene,camera,
    resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()},
    update(dt){
      motion+=dt;clock.value=motion
      if(auto && dt){phase=(phase+dt/5)%2;set(.5-.5*cos(phase*PI))}
      rig.position.x=cut.value
      const [yc,r,w]=cross(cut.value)
      haze.visible=cut.value>-2.72&&cut.value<3.46
      haze.position.set(-.12,yc,0);haze.quaternion.copy(camera.quaternion)
      haze.scale.set(1.38*w+.51,4*r,1)
      renderer.render(scene,camera)
    },
    preset(i){angle.value=i?-28:-21;view();set(i?1:.558);phase=i?1:.537;motion=0},
    dispose(){
      canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('lostpointercapture',up)
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose()
    }}
}

