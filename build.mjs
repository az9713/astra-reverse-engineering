import * as esbuild from 'esbuild'
import fs from 'node:fs'
const catalog=JSON.parse(fs.readFileSync('catalog.json','utf8'))
const one=process.argv[2]
if(!one)throw Error("Pass a scene ID, or run npm run build for all scenes")
const ids=[one]
const scenes={},assets={},sound={}
const props=catalog[one].props
const data=(path,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path).toString('base64')
scenes[one]={props,refs:[0,1].map(j=>data('guide-source/frames/'+props[1]+j+'.webp','image/webp'))}
const clips=[one,one+'fx',...({savanna:['wings'],venice:['gate'],portrait:['snap']}[one]||[])]
for(let c of clips)if(fs.existsSync('sound/'+c+'.mp3'))sound[c]=data('sound/'+c+'.mp3','audio/mpeg')
for(let f of fs.readdirSync('assets')){
 const shared=one==='savanna'&&['african-elephant.glb','walking-elephant.glb','giraffe.glb'].includes(f)||one==='portrait'&&f==='model.glb'
 if(shared||f.startsWith(one+'.')||f.startsWith(one+'-'))assets[f]=data('assets/'+f,({jpg:'image/jpeg',png:'image/png',webp:'image/webp',glb:'model/gltf-binary',json:'application/json'})[f.split('.').pop()]||'application/octet-stream')
}
const source=ids.map(id=>'import '+id+' from "./src/'+id+'.js";').join('\n')+'\nconst factories={'+ids.join(',')+'};\n'+fs.readFileSync('src/shell.js','utf8')
const result=await esbuild.build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true,legalComments:'inline',target:'es2020'})
let out=fs.readFileSync('shell.tpl','utf8').replace('<!--BUILD-->',()=>'<script>const DATA='+JSON.stringify({scenes,sound,assets,catalog})+';\n'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
fs.mkdirSync('docs/Studies',{recursive:true})
const name='docs/Studies/'+catalog[one].file+'.html'
out=out.replace('Astra Studies · Interactive scenes',props[0]+' · Astra Studies')
if(one==='offsite')for(const lib of ['d3-geo','d3-array','internmap'])out=out.replace('</head>','<!--\n'+fs.readFileSync('node_modules/'+lib+'/LICENSE','utf8')+'\n--></head>')
out=out.replace('</head>','<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n--></head>')
fs.writeFileSync(name,out)
console.log(name,Math.round(out.length/1024)+' KB')

