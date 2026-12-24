import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const V=(...v)=>new T.Vector3(...v),{sin,cos,PI,max,min,pow,abs}=Math,R=PI/180
const modes=['Eye','Portrait','Studio']
const looks={
  Loop:[23,22,68,88,105,5650,.13],
  Rembrandt:[35,30,76,92,105,5600,.05],
  Butterfly:[2,46,87,72,95,5200,.12],
  Clamshell:[0,26,103,108,92,6000,.46],
  'Rim + card':[122,18,56,124,118,4300,.39]
}
const params=[
  ['w','Width',20,150,1,' cm'],['h','Height',20,150,1,' cm'],['d','Distance',62,210,1,' cm'],
  ['az','Azimuth',-155,155,1,'°'],['el','Elevation',-22,72,1,'°'],['p','Power',-3,3,.1,' EV'],['k','Temperature',2900,8800,50,' K'],
  ['exp','Exposure',-2,2,.1,' EV'],['freck','Freckles',0,100,1,'%']
]
export default function mount({canvas,ui,assets,play}){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true})
  renderer.setPixelRatio(min(max(devicePixelRatio,1.45),1.65))
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(11,1.51,.02,12)
  scene.background=new T.Color(0x211f1a)
  const c={exp:0,freck:95,p:0,fill:.05},outer=canvas.parentElement
  let mode=1,width=1000,height=562,disposed=false,drag,dirty=true,clay=false,setup=''
  const panel=document.createElement('div'),toolbar=document.createElement('div'),inset=document.createElement('button')
  panel.style.cssText='position:absolute;right:0;top:0;height:100%;width:19%;background:#111417;color:#e8eaeb;border-left:1px solid #ffffff21;line-height:1.15;overflow:auto;scrollbar-width:thin'
  toolbar.style.cssText='position:absolute;bottom:2.4%;left:40%;transform:translateX(-50%);background:#101214cb;padding:4px;border-radius:7px;display:flex;gap:2px'
  inset.style.cssText='position:absolute;left:1.5%;bottom:2.5%;height:28%;width:12%;padding:0;border:1px solid #8b999c88;background:#151718be;color:#eef5f3;overflow:hidden;display:flex;flex-direction:column;text-align:left;align-items:stretch'
  outer.append(panel,toolbar,inset)
  inset.innerHTML='<b style="padding:.45em .6em;font-size:.92em">Lighting plan</b><div style="flex:1"></div>'
  const help=document.createElement('span')
  help.textContent='Drag to move the softbox'
  help.style.cssText='position:absolute;left:1.5%;top:2.7%;color:#e1eeeb;background:#10181bcc;border-radius:5px;padding:.45em .68em;font:12px system-ui;pointer-events:none'
  outer.append(help)
  const inner=inset.lastElementChild
  const rows=params.map(([id,title,a,b,step])=>`<label style="display:block;margin:.65em 0;color:#dadddf;font-size:1em"><span style="display:flex;justify-content:space-between">${title} <output data-out="${id}" style="color:#add8d4"></output></span><input aria-label="${title}" data-param="${id}" type="range" min="${a}" max="${b}" step="${step}" style="display:block;width:100%;max-width:none;margin:.26em 0 0;height:.9em;accent-color:#a3e0d8"></label>`)
  panel.innerHTML=`<div style="padding:1em">
    <strong style="font-size:1.2em">Catchlight</strong>
    <div style="margin:.65em 0 .4em;padding:.62em .7em;border:1px solid #649292;background:#1e282c;border-radius:4px;color:#c4eeea">Key softbox</div>
    <div style="display:flex;gap:.4em"><button data-card style="flex:1">White card</button><button data-reset>Reset</button></div>
    ${rows.slice(0,7).join('')}
    <div style="border-block:1px solid #ffffff20;margin:1em 0;padding:.8em 0;display:grid;grid-template-columns:1fr 1fr;gap:.8em .2em"></div>
    <strong>Lighting presets</strong>
    <div style="display:flex;gap:.27em;flex-wrap:wrap;margin:.55em 0">${Object.keys(looks).map(key=>'<button style="flex:auto" data-look="'+key+'">'+key+'</button>').join('')}</div>
    ${rows.slice(7).join('')}
    <button style="width:100%;background:#daede9;color:#121819;font-weight:bold" data-save>Save portrait</button>
  </div>`
  toolbar.innerHTML=modes.map((v,i)=>'<button data-mode="'+i+'">'+v+'</button>').join('')
  for(let b of [...panel.querySelectorAll('button'),...toolbar.querySelectorAll('button')]){
    b.style.fontSize='.94em';b.style.padding='.55em .52em';b.style.borderRadius='.36em'
  }
  let stats=panel.querySelector('div[style*="grid-template"]')
  ui.innerHTML='<label>View <select aria-label="Lighting view">'+modes.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label><label>Preset <select aria-label="Lighting preset">'+Object.keys(looks).map(key=>'<option>'+key+'</option>').join('')+'<option disabled>Custom</option></select></label><button data-save>Save portrait</button>'
  const [view,presets]=ui.querySelectorAll('select')
  const expand=document.createElement('button')
  expand.textContent='All light controls'
  ui.insertBefore(expand,ui.querySelector('[data-save]'))
  const controls=document.createElement('div')
  controls.className='exposure-panel'
  controls.hidden=true
  ui.append(controls)
  for(const [id,title] of params){
    const original=panel.querySelector('[data-param="'+id+'"]')
    const label=document.createElement('label'),copy=document.createElement('input'),value=document.createElement('output')
    copy.type='range';copy.min=original.min;copy.max=original.max;copy.step=original.step
    copy.oninput=()=>{original.value=copy.value;original.dispatchEvent(new Event('input',{bubbles:true}))}
    label.append(title,copy,value);controls.append(label)
    label.update=()=>{copy.value=original.value;value.textContent=panel.querySelector('[data-out="'+id+'"]').textContent}
  }
  function syncExpanded(){for(const label of controls.children)label.update()}
  expand.onclick=()=>{controls.hidden=!controls.hidden;syncExpanded();expand.setAttribute('aria-expanded',!controls.hidden);expand.textContent=controls.hidden?'All light controls':'Close light controls'}
  // Dimensions are metres. The head is kept in model space inside the subject group.
  function group(parent=scene){let g=new T.Group();parent.add(g);return g}
  function mat(color,r=.6,m=0){return new T.MeshStandardMaterial({color,roughness:r,metalness:m})}
  function mesh(parent,name,geo,m,p){
    const o=new T.Mesh(geo,m);o.name=name;o.position.set(...p);parent.add(o);return o
  }
  function oval(parent,name,m,p,r){
    let obj=mesh(parent,name,new T.SphereGeometry(1,28,20),m,p);obj.scale.set(...r);return obj
  }
  function box(parent,name,m,p,size,r=.005){
    return mesh(parent,name,new RoundedBoxGeometry(...size,2,r),m,p)
  }
  function beam(parent,name,m,a,b,r,r2=r){
    const from=V(...a),to=V(...b),dir=to.clone().sub(from)
    const o=mesh(parent,name,new T.CylinderGeometry(r2,r,dir.length(),16),m,from.lerp(to,.5).toArray())
    o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
    return o
  }
  const rig=group(),body=group(),head=group(body),board=group(rig),fillPanel=group(rig)
  body.rotation.y=-.28;head.position.set(0,1.178,0);head.scale.setScalar(.188);head.rotation.y=-.033
  const aim=V(-.025,1.223,.09)
  const key=new T.DirectionalLight(0xffe6d6,3.4)
  scene.add(key,key.target);key.target.position.copy(aim)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-.235,right:.235,top:.235,bottom:-.235,near:.08,far:3.3})
  key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00024;key.shadow.normalBias=.00051
  key.shadow.camera.updateProjectionMatrix()
  const fill=new T.DirectionalLight(0xfff7ee,.25),rim=new T.DirectionalLight(0xaacbff,.46)
  fill.position.set(-1,0,1);rim.position.set(.8,1,-1.15)
  const ambient=new T.HemisphereLight(0xfff5ee,0xf2ccb5,.295)
  scene.add(fill,ambient,rim)
  const navy=mat(0x172331,.8),dark=mat(0x11181c),metal=mat(0x636e72,.32,.48),wood=mat(0x774b2e,.63),skin=mat(0xd89379),gold=mat(0xf8bb62,.26,.46),pearl=mat(0xfff8e2,.24)
  const ground=-.015
  // A continuous coved photographic backdrop.
  const curve=new T.Shape()
  curve.moveTo(4,ground);curve.lineTo(-.92,ground);curve.quadraticCurveTo(-1.59,ground,-1.59,.67);curve.lineTo(-1.59,4.1);curve.lineTo(-1.6,4.1);curve.lineTo(-1.6,-.027);curve.lineTo(4,-.027);curve.closePath()
  const sweep=mesh(rig,'Studio cyclorama',new T.ExtrudeGeometry(curve,{depth:7,bevelEnabled:false}),mat(0x535450),[3.5,0,0]);sweep.rotation.y=-PI/2
  // Mottled muslin on the curved studio sweep. The studio lamp determines the
  // position of the pool and the direction of the contact shadow under the sitter.
  const lightAnchor={value:new T.Vector3()}
  sweep.material.onBeforeCompile=s=>{
    s.uniforms.lightAnchor=lightAnchor
    s.vertexShader='varying vec3 backdrop;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     backdrop=(modelMatrix*vec4(position,1.)).xyz;`)
    s.fragmentShader=`
      varying vec3 backdrop;
      uniform vec3 lightAnchor;
      float dye(vec2 c){vec3 t=fract(c.xyx*vec3(.1031,.11369,.13787)); t+=dot(t,t.yzx+19.19); return fract((t.x+t.y)*t.z);}
      float cloth(vec2 p){
        vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
        return mix(mix(dye(a),dye(a+vec2(1,0)),b.x),mix(dye(a+vec2(0,1)),dye(a+1.),b.x),b.y);
      }
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uvb=vec2(backdrop.x,backdrop.y-backdrop.z);
      float n=.45*cloth(uvb*3.)+.32*cloth(uvb*9.)+.16*cloth(uvb*24.)+.07*cloth(uvb*120.);
      float floorFade=1.-smoothstep(.0,.18,backdrop.y);
      vec2 b=backdrop.xz;
      float light=exp(-.38*dot(backdrop-vec3(.08,.76,-.22),backdrop-vec3(.08,.76,-.22)));
      float occ=.70*exp(-13.*dot(b,b))+.38*exp(-18.*dot(b-vec2(0,1.54),b-vec2(0,1.54)));
      vec2 foot=b-vec2(-.12,.39);
      occ+=.74*exp(-68.*dot(foot,foot));
      vec2 shadow=b+lightAnchor.xz*.31;
      occ+=.44*exp(-5.*dot(shadow,shadow));
      occ+=.53*exp(-18.*dot(b-lightAnchor.xz,b-lightAnchor.xz));
      vec3 base=vec3(.048,.046,.044)*(.53+.99*light);
      outgoingLight=(base+light*vec3(.049,.039,.017)*n)*(.65+.82*n)*(1.-min(.92,occ)*floorFade);
      #include <opaque_fragment>`)
  }
  const stool=group(rig)
  beam(stool,'Stool seat',wood,[0,.471,0],[0,.526,0],.185)
  beam(stool,'Seat support',metal,[0,.04,0],[0,.472,0],.024)
  for(let i=0;i<5;i++){
    let a=i*2*PI/5
    beam(stool,'Chair base',wood,[0,.065,0],[.22*sin(a),0,.22*cos(a)],.017,.012)
  }
  oval(body,'Dress bodice',navy,[0,.816,0],[.163,.276,.111])
  oval(body,'Shoulder seam',navy,[0,1.023,-.03],[.219,.078,.127])
  beam(body,'High collar',navy,[0,1.025,0],[0,1.076,0],.115,.079)
  oval(body,'Waist',navy,[0,.621,0],[.165,.109,.139])
  for(let s of [-1,1]){
    const elbow=[s*.181,.724,.036],knee=[s*.078,.533,.393],ankle=[s*.089,.086,.371],wrist=[s*.063,.676,.277]
    oval(body,'Sleeve cap',navy,[s*.162,.99,0],[.066,.088,.081])
    beam(body,'Sleeve',navy,[s*.166,1.005,0],elbow,.064,.046)
    oval(body,'Elbow',navy,elbow,[.047,.047,.047])
    beam(body,'Cuff',navy,elbow,wrist,.048,.035)
    oval(body,'Palm',skin,wrist,[.049,.022,.055])
    for(let i=0;i<4;i++)beam(body,'Finger',skin,[s*(.038+i*.014),.67,.29],[s*(.019+i*.013),.657,.351-.008*abs(2-i)],.007,.005)
    beam(body,'Trousers',navy,[s*.077,.621,.012],knee,.098,.069)
    oval(body,'Knee seam',navy,knee,[.069,.071,.067])
    beam(body,'Trouser leg',navy,knee,ankle,.064,.041)
    oval(body,'Shoe',dark,[s*.089,.045,.421],[.049,.053,.105])
    box(body,'Sole',dark,[s*.089,.005,.426],[.094,.021,.186],.01)
  }
  const tripod=(g,x,z,y)=>{
    for(let i=0;i<3;i++){
      const a=2*PI*i/3
      beam(g,'Tripod leg',dark,[x,.56,z],[x+.303*sin(a),0,z+.303*cos(a)],.016,.009)
      beam(g,'Leg brace',metal,[x,.294,z],[x+.18*sin(a),.218,z+.18*cos(a)],.005)
    }
    beam(g,'Column',metal,[x,.22,z],[x,y,z],.014,.009)
    for(let ly of [.257,.551,.77])beam(g,'Lock ring',dark,[x,ly,z],[x,ly+.052,z],.021)
  }
  tripod(rig,0,1.537,1.218)
  box(rig,'Camera body',dark,[0,1.217,1.54],[.154,.104,.085],.014)
  box(rig,'Viewfinder',dark,[0,1.276,1.54],[.066,.04,.06])
  beam(rig,'Lens',dark,[0,1.217,1.50],[0,1.217,1.385],.05,.044)
  for(let z of [1.396,1.45])beam(rig,'Lens ring',metal,[0,1.217,z],[0,1.217,z+.008],.045)
  const stand=group(rig);tripod(stand,0,0,1.12)
  const post=beam(stand,'Light support',metal,[0,1.12,0],[0,2.12,0],.011)
  const diffuser=new T.MeshBasicMaterial({color:0x90d9ff,opacity:.16,transparent:true,side:T.DoubleSide,depthWrite:false})
  mesh(board,'Light modifier',new T.PlaneGeometry(),diffuser,[0,0,0])
  const led=new T.MeshBasicMaterial({color:0xb5eafa})
  // Cutaway modifier. The back shell stays translucent in the studio view
  // so the photographer can see the subject and the lamp's aim through it.
  const housing=group(rig),yoke=group(rig)
  const sheath=new T.MeshBasicMaterial({color:0x416172,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})
  const rods=new T.MeshBasicMaterial({color:0x99b6bc,transparent:true,opacity:.74,depthWrite:false})
  const ferrule=mat(0x9a7951,.32,.32)
  const shellGeo=new T.BufferGeometry()
  shellGeo.setAttribute('position',new T.Float32BufferAttribute([
    -.5,-.5,0, .5,-.5,0, .5,.5,0, -.5,.5,0,
    -.095,-.095,-.178, .095,-.095,-.178, .095,.095,-.178, -.095,.095,-.178
  ],3))
  shellGeo.setIndex([0,1,5,5,4,0, 1,2,6,6,5,1, 2,3,7,7,6,2, 3,0,4,4,7,3])
  shellGeo.computeVertexNormals()
  mesh(board,'Softbox folded sides',shellGeo,sheath,[0,0,0])
  beam(housing,'Speedring',metal,[0,0,-.156],[0,0,-.19],.094)
  beam(housing,'Lamp housing',dark,[0,0,-.183],[0,0,-.314],.071,.054)
  for(let z of [-.21,-.225,-.24])beam(housing,'Cooling fin',metal,[0,0,z],[0,0,z-.004],.074)
  beam(housing,'Output control',ferrule,[0,0,-.313],[0,0,-.323],.022)
  box(yoke,'Tilt yoke bridge',dark,[0,-.13,0],[.201,.028,.033])
  beam(yoke,'Swivel collar',metal,[0,-.175,0],[0,-.127,0],.022)
  beam(yoke,'Tilt axle',metal,[-.122,0,0],[.122,0,0],.014)
  for(let s of [-1,1]){
    box(yoke,'Tilt yoke arm',dark,[.093*s,-.063,0],[.02,.137,.032])
    beam(yoke,'Tilt lock',ferrule,[.091*s,0,0],[.118*s,0,0],.026)
    for(let t of [-1,1]){
      beam(board,'Modifier rib',rods,[s*.5,t*.5,0],[s*.095,t*.095,-.178],.0031)
      beam(board,'Socket brace',rods,[s*.095,t*.095,-.178],[0,0,-.173],.004)
    }
    box(board,'Light rim',led,[s*.5,0,0],[.004,1,.005],.001)
    box(board,'Light rim',led,[0,s*.5,0],[1,.004,.005],.001)
    for(let t of [-1,1])oval(board,'Handle',led,[s*.5,t*.5,0],[.009,.009,.009])
  }
  box(fillPanel,'Bounce card',mat(0xfff9ee),[0,0,0],[.53,.72,.02])
  fillPanel.position.set(-.56,1.16,.41);fillPanel.lookAt(aim)
  for(let s of [-1,1]){
    oval(head,'Gold post',gold,[.371*s,.071,.146],[.021,.024,.023])
    beam(head,'Earring drop',gold,[.371*s,.069,.147],[.376*s,.032,.159],.006)
    oval(head,'Pearl',pearl,[.376*s,.002,.16],[.048,.053,.048])
  }
  let patch={freckles:{value:.75},catchPos:{value:new T.Vector2()},catchSize:{value:new T.Vector2()},catchIntensity:{value:1}}
  // Evaluated in the mesh's local coordinate system to register both irises.
  function details(material){
    material.metalness=0;material.roughness=.89;material.normalScale.set(.73,.73)
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,patch)
      shader.vertexShader='varying vec3 loc;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloc=position;')
      shader.fragmentShader=`
      varying vec3 loc;
      uniform float freckles,catchIntensity;
      uniform vec2 catchPos,catchSize;
      float hsh(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float fleck(vec2 st){
        vec2 grid=floor(st);
        vec2 p=fract(st)-.2-.6*vec2(hsh(grid),hsh(grid-11.));
        float size=.043+.151*hsh(grid+20.);
        return (1.-smoothstep(size*.41,size+.052,length(p)))*smoothstep(.31,.9,hsh(grid-7.));
      }
      `+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=loc.xy;
      vec2 e=p-vec2(sign(p.x)*.175+.023,.291);
      float face=smoothstep(.355,.47,loc.z);
      float mask=face*(1.-smoothstep(.29,.355,abs(p.x)))*smoothstep(.05,.092,length(e*vec2(.61,1.3)));
      float bridge=exp(-pow(abs(p.y-.178)*10.,2.));
      float frecklesField=mix(.23,1.,bridge)*smoothstep(.02,.132,p.y)*(1.-smoothstep(.52,.64,p.y));
      vec2 pt=p+vec2(loc.z*.08,loc.z*.21);
      float dots=fleck(pt*40.)*.91+fleck(pt*71.)*.45;
      diffuseColor.rgb*=1.-mask*frecklesField*freckles*dots*vec3(.68,.86,.93);
      diffuseColor.rgb*=1.+face*(hsh(floor(pt*1260.))-.5)*.078;
      float lip=face*(1.-smoothstep(.3,1.,length((p-vec2(0.,-.067))*vec2(6.7,18.))));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.75,.49,.54),lip);
      float rad=length(e);float iris=face*(1.-smoothstep(.031,.033,rad))*smoothstep(.265,.269,p.y)*(1.-smoothstep(.311,.316,p.y));
      float fibers=.75+.25*hsh(vec2(floor(atan(e.y,e.x)*47.),2.));
      vec3 eye=mix(vec3(.004),vec3(.143,.069,.026)*fibers,smoothstep(.014,.017,rad)*(1.-smoothstep(.026,.033,rad)));
      diffuseColor.rgb=mix(diffuseColor.rgb,eye,iris);
      vec2 gl=abs(e-catchPos)-catchSize;
      float glint=(1.-smoothstep(0.,.0014,max(gl.x,gl.y)))*iris;
      `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=vec3(.84,.94,1.)*glint*catchIntensity;
      `)
    }
  }
  // Eye openings measured on the supplied head. The local depth curves follow
  // the nose bridge and temple and differ slightly from left to right.
  function sculptEyes(){
    const margin=mat(0x44271f,.76),waterline=mat(0xb37460,.53),lash=mat(0x241616,.85)
    const globe=mat(0xf7eee4,.53)
    for(const [m,opacity] of [[waterline,.46],[margin,.72],[lash,.73],[globe,1]]){
      m.transparent=true;m.opacity=opacity;m.depthWrite=false
    }
    globe.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,patch)
      shader.vertexShader='varying vec3 globePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglobePoint=position;')
      shader.fragmentShader=`
      varying vec3 globePoint;
      uniform vec2 catchPos,catchSize;
      uniform float catchIntensity;
      float fiber(float a){return fract(sin(a*27.79)*1728.22);}
      `+shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 e=globePoint.xy-vec2(sign(globePoint.x)*.175+.023,.291);
        float r=length(e), angle=atan(e.y,e.x);
        float stria=.76+.29*fiber(floor(angle*42.))+.18*sin(167.*angle+260.*r);
        float edge=smoothstep(.025,.033,r);
        vec3 iris=mix(vec3(.003,.002,.002),vec3(.134,.064,.021)*stria,smoothstep(.014,.016,r)*(1.-edge));
        float lidShade=mix(.34,1.,smoothstep(.0,.48,1.-vEyeUv.y))*mix(.75,1.,smoothstep(.0,.16,vEyeUv.y));
        vec3 sclera=mix(vec3(.69,.64,.62),vec3(.39,.247,.213),smoothstep(.039,.082,abs(e.x)));
        diffuseColor.rgb=mix(iris,sclera,smoothstep(.031,.033,r))*lidShade;
        diffuseColor.a*=smoothstep(.0,.19,min(vEyeUv.x,1.-vEyeUv.x))*smoothstep(.0,.195,min(vEyeUv.y,1.-vEyeUv.y));
        vec2 proj=vec2(e.x,e.y+.125*e.x*sign(globePoint.x));
        vec2 delta=abs(proj-catchPos)-catchSize;
        float glint=1.-smoothstep(0.,.001,max(delta.x,delta.y));
      `).replace('#include <emissivemap_fragment>',`
        totalEmissiveRadiance+=vec3(.85,.94,1.)*glint*catchIntensity;
      `)
      shader.vertexShader='varying vec2 vEyeUv;\n'+shader.vertexShader.replace('globePoint=position;','globePoint=position;vEyeUv=uv;')
      shader.fragmentShader='varying vec2 vEyeUv;\n'+shader.fragmentShader
    }
    for(const side of [-1,1]){
      const zs=side===1?[.534,.531,.531,.532,.529,.525,.515,.505,.49]:[.538,.535,.535,.537,.537,.535,.531,.518,.501]
      function eye(u,v){
        const a=4*u*(1-u),base=.267+.022*u
        const x=.096+.157*u
        const y=base+a*(v*(.046-.019*u)-(1-v)*(.016+.006*u))
        const i=min(7,Math.floor(u*8)),z=T.MathUtils.lerp(zs[i],zs[i+1],u*8-i)
        const dome=.014*a*(1-.5*pow(2*v-1,2))
        return V(side*x,y,z+.003+dome+.25*(y-.286))
      }
      const cap=new T.PlaneGeometry(1,1,52,20),pos=cap.attributes.position,uv=cap.attributes.uv
      for(let i=0;i<pos.count;i++){
        const u=side===1?uv.getX(i):1-uv.getX(i)
        const p=eye(u,uv.getY(i))
        pos.setXYZ(i,p.x,p.y,p.z)
      }
      cap.computeVertexNormals()
      const pupil=mesh(head,'Corneal dome',cap,globe,[0,0,0])
      pupil.receiveShadow=true;pupil.renderOrder=2
      for(const top of [0,1]){
        const path=new T.CatmullRomCurve3(Array.from({length:40},(_,i)=>eye(i/39,top)))
        const skinEdge=new T.TubeGeometry(path,58,top?.0027:.00142,8,false)
        mesh(head,top?'Upper lid fold':'Lower lid fold',skinEdge,top?margin:waterline,[0,0,0]).renderOrder=3
      }
      const pts=[],indices=[]
      for(let i=0;i<79;i++){
        const u=.07+.91*i/79+.005*sin(i*35.)
        const p=eye(u,1),size=(.009+.022*u+.006*sin(i*3.86))*min(1,4*u)
        const start=pts.length/3
        for(let j=0;j<=6;j++){
          const t=j/6
          const q=p.clone().add(V(side*(u-.32+.18*sin(i*71.))*size*t,t*t*size*.83,size*t*(1.85-t)))
          const w=.00111*(1-t)
          pts.push(q.x-w,q.y,q.z,q.x+w,q.y,q.z)
          const k=start+j*2
          if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);g.computeVertexNormals()
      lash.side=T.DoubleSide;mesh(head,'Upper lashes',g,lash,[0,0,0]).renderOrder=4
    }
  }
  sculptEyes()
  let modelLoaded=false
  const loader=new GLTFLoader()
  loader.register(parser=>{parser.textureLoader=new T.TextureLoader();return {name:'DOMImageMaps'}})
  const ready=loader.loadAsync(assets['model.glb']).then(async result=>{
    if(disposed)return
    result.scene.traverse(o=>{
      if(o.isMesh){o.name='Portrait bust';o.castShadow=true;o.receiveShadow=true;details(o.material)}
    })
    head.add(result.scene);modelLoaded=true;dirty=true;render()
    // Finish the first shader pass before accepting edits on software WebGL.
    const gl=renderer.getContext()
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  })
  function sync(){
    dirty=true
    const a=c.az*R,b=c.el*R
    const dir=V(sin(a)*cos(b),sin(b),cos(a)*cos(b))
    const p=aim.clone().addScaledVector(dir,c.d/100)
    key.position.copy(p);board.position.copy(p);board.lookAt(aim)
    board.scale.set(c.w/100,c.h/100,1)
    housing.position.copy(p);housing.quaternion.copy(board.quaternion)
    yoke.position.copy(p).addScaledVector(dir,.246)
    yoke.rotation.y=a+PI
    const top=yoke.position.y-.16
    stand.position.set(yoke.position.x,0,yoke.position.z);lightAnchor.value.copy(stand.position)
    // Telescope the stand when the head is lowered below its nominal height.
    const base=min(1,top/1.12)
    stand.scale.y=base
    post.scale.y=max(.001,top/base-1.12);post.position.y=(1.12+top/base)/2
    const level=3.62*pow(2,c.p)*pow(105/c.d,2)
    key.intensity=level
    const hot=new T.Color(0xffb773),cold=new T.Color(0xc1daff),white=new T.Color(0xffeee0)
    key.color.copy(c.k<5600?hot.lerp(white,(c.k-2900)/2700):white.lerp(cold,(c.k-5600)/3200))
    key.shadow.radius=min(17,max(.7,9*(c.w+c.h)/168*(105/c.d)))
    fillPanel.visible=c.fill>.18
    fill.position.set(c.az>0?-1:1,setup==='Clamshell'?-.67:.3,1.38)
    fill.intensity=max(.08,level*c.fill)
    patch.freckles.value=c.freck/100
    patch.catchPos.value.set(.022*sin((a+.15)*.81),.019*sin(b))
    patch.catchSize.value.set(.0048*c.w/76*105/c.d,.0049*c.h/92*105/c.d)
    patch.catchIntensity.value=min(1.6,level*.38)*max(.053,cos(a*.59))
    for(let [id,,,,,s] of params){
      const range=panel.querySelector('[data-param="'+id+'"]')
      range.value=c[id];panel.querySelector('[data-out="'+id+'"]').textContent=c[id]+s
    }
    const pattern=abs(c.az)>100?'Rim':abs(c.az)>52?'Split':abs(c.az)>30?'Rembrandt':abs(c.az)>13?'Loop':c.fill>.3?'Clamshell':'Butterfly'
    stats.innerHTML=[['Pattern',pattern],['Key / fill',Math.round(1/c.fill)+' ∶ 1'],['Apparent width',Math.round(2*Math.atan(c.w/(2*c.d))/R)+'°'],['Output',Math.round(100*level/3.62)+'%']].map(([k,v])=>'<div style="color:#acb4b7;font-size:.88em">'+k+'<br><strong style="color:#f4f5f6;font-size:1.13em">'+v+'</strong></div>').join('')
    panel.querySelector('[data-card]').classList.toggle('active',fillPanel.visible)
    for(let b of panel.querySelectorAll('[data-look]'))b.classList.toggle('active',b.dataset.look===setup)
    presets.value=setup||'Custom';view.value=mode
    for(let b of toolbar.querySelectorAll('button'))b.classList.toggle('active',+b.dataset.mode===mode)
    inset.firstElementChild.textContent=mode===2?'Live portrait':'Lighting plan'
    inset.style.background=mode===2?'transparent':'#101418dc'
    inner.innerHTML=mode===2?'':`<svg viewBox="0 0 100 100" width="100%" height="100%"><g stroke="#485051" fill="none"><circle cx="50" cy="46" r="15"/><circle cx="50" cy="46" r="30"/><circle cx="50" cy="46" r="44"/><path d="M50 92V46" stroke-dasharray="3 3"/><rect x="45" y="87" width="10" height="6" fill="#f7f7f7"/><ellipse cx="50" cy="46" rx="5" ry="7" stroke="#f5f5f5" transform="rotate(30 50 46)"/></g><g transform="translate(50 46) rotate(${-c.az})" stroke="#9bd8f1"><path d="M0 0V${min(38,c.d*.27)}" stroke-dasharray="3 2"/><rect x="${-c.w*.133}" y="${min(38,c.d*.27)}" width="${c.w*.266}" height="6" fill="#315661"/></g></svg>`
  }
  function choose(name,click=true){
    setup=name;[c.az,c.el,c.w,c.h,c.d,c.k,c.fill]=looks[name];c.p=0;c.exp=0
    if(click)play('portrait',.6,6.7,.4)
    sync()
  }
  const setMode=i=>{mode=i;sync()}
  function preset(i){mode=i?2:1;choose('Rembrandt',false);if(i){c.az=54;setup='';sync()}}
  for(let b of toolbar.querySelectorAll('button'))b.onclick=()=>setMode(+b.dataset.mode)
  for(let b of panel.querySelectorAll('[data-look]'))b.onclick=()=>choose(b.dataset.look)
  for(let range of panel.querySelectorAll('input'))range.oninput=()=>{
    c[range.dataset.param]=+range.value;setup='';sync()
  }
  panel.querySelector('[data-card]').onclick=()=>{c.fill=c.fill>.18?.05:.41;setup='';sync()}
  panel.querySelector('[data-reset]').onclick=()=>{c.freck=95;preset(0)}
  presets.onchange=()=>choose(presets.value)
  view.onchange=()=>setMode(+view.value)
  inset.onclick=()=>setMode(mode===2?1:2)
  function down(e){help.hidden=true;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:c.az,b:c.el}}
  function move(e){
    if(!drag)return
    const sensitivity=mode===0?360:mode===1?1050:237
    c.az=T.MathUtils.clamp(Math.round(drag.a+(e.clientX-drag.x)*sensitivity/width),-155,155)
    c.el=T.MathUtils.clamp(Math.round(drag.b-(e.clientY-drag.y)*sensitivity/width),-22,72)
    setup='';sync()
  }
  const up=()=>drag=null
  canvas.style.cursor='move';canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('lostpointercapture',up)
  function shoot(i,x,y,w,h){
    camera.aspect=w/h
    if(i===2){
      camera.fov=40;camera.position.set(4.08,1.75,1.02);camera.lookAt(0,1.15,.49)
    }else if(i===1){
      camera.fov=7.95;camera.position.set(-.006,1.229,1.61);camera.lookAt(-.006,1.215,.07)
    }else{
      camera.fov=2.67;camera.position.set(-.014,1.24,1.35);camera.lookAt(.001,1.231,.102)
    }
    camera.updateProjectionMatrix()
    rig.visible=i===2;renderer.toneMappingExposure=i===2?1.04:pow(2,c.exp)*.754
    renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.render(scene,camera)
  }
  function render(){
    if(!modelLoaded||disposed)return
    if(!dirty&&clay===!!scene.overrideMaterial)return
    if(!controls.hidden)syncExpanded()
    clay=!!scene.overrideMaterial;dirty=false
    renderer.setScissorTest(true)
    shoot(mode,0,0,width*.81,height)
    if(mode===2&&!clay){
      shoot(1,.015*width,.025*height,.12*width,.238*height)
      rig.visible=true
    }
    renderer.setScissorTest(false)
  }
  function save(){
    if(!modelLoaded)return
    play('snap')
    renderer.setScissorTest(true)
    const w=Math.round(height*.8)
    shoot(1,0,0,w,height)
    const out=document.createElement('canvas')
    out.width=Math.round(w*renderer.getPixelRatio());out.height=canvas.height
    out.getContext('2d').drawImage(canvas,0,0)
    const a=document.createElement('a')
    a.download='portrait-'+(setup||'custom')+'.png';a.href=out.toDataURL();a.click()
    dirty=true;render()
  }
  panel.querySelector('[data-save]').onclick=ui.querySelector('[data-save]').onclick=save
  preset(0)
  return {renderer,scene,camera,preset,ready,update:render,
    snapshot(){return {values:{...c},setup,mode,expanded:!controls.hidden}},
    restore(s){
      Object.assign(c,s.values);mode=s.mode;setup=s.setup;sync()
      if(s.expanded===controls.hidden)expand.click()
      if(s.expanded)syncExpanded()
    },
    resize(w,h){
    width=w;height=h;renderer.setSize(w,h,false);dirty=true
    panel.style.fontSize=max(8,min(15,h/72))+'px'
    toolbar.style.fontSize=inset.style.fontSize=max(9,min(14,h/54))+'px'
    inset.style.display=w<510?'none':'flex';help.style.fontSize=max(9,min(13,w/70))+'px'
  },dispose(){
    disposed=true
    panel.remove();toolbar.remove();inset.remove();help.remove()
    canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('lostpointercapture',up)
    scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(let t of Object.values(o.material))if(t?.isTexture)t.dispose();o.material.dispose()}})
    key.shadow.dispose();renderer.dispose()
  }}
}


