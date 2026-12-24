import * as esbuild from 'esbuild'
import fs from 'node:fs'
const info={
 koi:['X-ray koi','05','23.75','25.50','Mid-scan','Skeleton','Illustrative anatomy'],
 venice:['Venice speedboat','03','13.50','15.25','Approach','Gate cleared','Canal time trial'],
 thread:['One loose thread','09','43.00','47.25','Village','Unraveling','Knitted miniature'],
 savanna:['Savanna','01','04.75','07.50','Takeoff','Waterhole','Golden hour'],
 portrait:['Portrait lighting','08','37.00','39.50','Catchlight','Studio rig','Lighting study']
}
let one=process.argv[2],ids=one?[one]:Object.keys(info)

const names={koi:'01-Koi',venice:'02-Venice',thread:'03-Thread',savanna:'04-Savanna',portrait:'05-Portrait'}
const data=(path,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path).toString('base64')
let scenes={},sound={},assets={}
for(let id of ids){
 let props=info[id]
 scenes[id]={props,refs:[0,1].map(j=>data('guide-source/frames/'+props[1]+j+'.webp','image/webp'))}
}
for(let f of fs.readdirSync('sound'))if(f.endsWith('.mp3'))sound[f.slice(0,-4)]=data('sound/'+f,'audio/mpeg')
if(fs.existsSync('assets'))for(let f of fs.readdirSync('assets'))if(fs.statSync('assets/'+f).isFile())assets[f]=data('assets/'+f,({'jpg':'image/jpeg','png':'image/png','webp':'image/webp','glb':'model/gltf-binary','json':'application/json'})[f.split('.').pop()]||'application/octet-stream')
if(one){
 const clips={koi:['koi'],venice:['venice','gate'],thread:['thread'],savanna:['savanna','wings'],portrait:['portrait','snap']}
 for(let n in sound)if(!clips[one].includes(n))delete sound[n]
 for(let f in assets)if(one!==(f==='model.glb'?'portrait':'savanna'))delete assets[f]
}
const source=ids.map(id=>'import '+id+' from "./src/'+id+'.js";').join('\n')+'\nconst factories={'+ids.join(',')+'};\n'+fs.readFileSync('src/shell.js','utf8')
const result=await esbuild.build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true,legalComments:'inline',target:'es2020'})
let out=fs.readFileSync('shell.tpl','utf8').replace('<!--BUILD-->',()=>'<script>const DATA='+JSON.stringify({scenes,sound,assets})+';\n'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
let name
{
 fs.mkdirSync('docs/Studies',{recursive:true})
 name='docs/Studies/'+(one?names[one]:'Compare')+'.html'
 out=out.replace('Five Studies · Interactive scenes',one?info[one][0]+' · Five Studies':'Five Studies · Side by side')
}
out=out.replace('</head>','<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n--></head>')
fs.writeFileSync(name,out)
console.log(name,Math.round(out.length/1024)+' KB')

