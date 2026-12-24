import {desk,tau,clamp} from './desk'
import raw from './encounters.json'
const LD=384400, month=['January','February','March','April','May','June'],edges=[0,31,59,90,120,151,181]
const records=raw.map(([name,date,km,v],i)=>{
 const [monthName,day]=date.slice(5).split(' ')[0].split('-')
 const t=edges[month.findIndex(s=>s.startsWith(monthName))]+Number(day)-1+(Number(date.slice(-5,-3))+Number(date.slice(-2))/60)/24
 return {name,date,km,v,t,i}
})
const closest=records.reduce((a,b)=>a.km<b.km?a:b)
const angle=d=>-Math.PI*.35+tau*d/181
const speedColor=(v,dark)=>dark?'hsl('+(200-Math.min(v,26)*6)+',86%,70%)':'hsl('+(210+Math.min(v,26)*5.3)+',68%,40%)'
const fmt=d=>new Date(Date.UTC(2025,0,1)+Math.min(d,180.999)*86400000).toLocaleDateString('en-GB',{month:'short',day:'numeric',timeZone:'UTC'})
export default function mount({canvas,ui,play}){
 const a=desk(canvas,ui),{c,box,line,label,dot,zone,begin,$}=a
 let t=32,selected=closest,running=true,rate=7,drag=false
 const polar=(cx,r,d)=>[cx+Math.cos(angle(d))*r,492+Math.sin(angle(d))*r]
 function arc(cx,r,d,e,color,w){
  c.beginPath();c.arc(cx,492,r,angle(d),angle(e));c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 ui.innerHTML='<button data-run>Hold sweep</button><label>Calendar <input aria-label="Calendar day" type="range" min="0" max="181" step="0.05"><output></output></label><select aria-label="Sweep speed"><option value="7">1×</option><option value="21">3×</option><option value="1.4">0.2×</option></select><button data-closest>Closest pass</button><button data-list>All encounters</button>'
 function choose(p){selected=p;t=p.t;running=false;a.dirty=true;play('asteroidsfx',.7)}
 $('[data-closest]').onclick=()=>choose(closest)
 function toggle(){if(t>=181)t=0;running=!running;a.dirty=true}
 $('[data-run]').onclick=toggle
 $('input').oninput=e=>{running=false;t=+e.target.value;a.dirty=true}
 $('select').onchange=e=>rate=+e.target.value
 $('[data-list]').onclick=()=>{
  let m=a.details('One lunar distance · January–June 2025','<p><a target="_blank" rel="noopener" href="https://ssd-api.jpl.nasa.gov/cad.api?date-min=2025-01-01&amp;date-max=2025-06-30&amp;dist-max=1LD&amp;body=Earth&amp;neo=true">NASA/JPL SBDB Close Approach Data</a> · Earth encounters within one lunar distance, queried 24 December 2026. Times use TDB. Nominal distances are geocentric, rounded to the nearest kilometre. One astronomical unit is 149,597,870.7 km. The database can change as orbits are refined.</p><p>Calendar angle encodes encounter date, radius encodes distance. The trails illustrate speed and do not trace trajectories. Select an object to locate it.</p><table><tr><th>Object</th><th>Time · TDB</th><th>km</th><th>km/s</th></tr>'+records.map(r=>'<tr><td><button data-index="'+r.i+'">'+r.name+'</button></td><td>'+r.date+'</td><td>'+r.km.toLocaleString('en-US')+'</td><td>'+r.v.toFixed(2)+'</td></tr>').join('')+'</table>')
  m.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{choose(records[+b.dataset.index]);m.close()})
 }
 function scrub(x,y){
  const cx=x<960?480:1440
  t=((Math.atan2(y-492,x-cx)-angle(0)+tau)%tau)*181/tau;running=false;a.dirty=true
 }
 a.down=(hit,x,y)=>{drag=!hit&&Math.abs(Math.hypot(x-(x<960?480:1440),y-492)-400)<48;if(drag)scrub(x,y)}
 a.move=(x,y,held)=>{if(held&&drag)scrub(x,y)}
 a.drop=()=>{let r=drag;drag=false;return r}
 function chart(cx,night){
  let fg=night?'#caecf5':'#122f2b',sub=night?'#8eb5bd':'#336c63',grid=night?'#295360':'#aecac3',r=365
  let focus=a.hover||selected
  if(night){
   let g=c.createRadialGradient(cx,492,10,cx,492,455);g.addColorStop(0,'#113645');g.addColorStop(1,'#041219')
   dot(cx,492,456,g)
   for(let j=0;j<115;j++)arc(cx,182,t-j*.19-.2,t-j*.19,'rgba(60,248,188,'+(.24*(1-j/115))+')',364)
   line(cx,492,...polar(cx,r,t),'#85f5c3',1.9)
  }else dot(cx,492,410,'#f4f9f4','#19624f',2)
  for(let m=0;m<6;m++){
   let d=edges[m],e=edges[m+1],h=(d+e)/2
   if(!night)arc(cx,420,d+.08,e-.08,m%2?'#256f5c':'#136249',25)
   line(cx,492,...polar(cx,408,d),grid,1)
   for(let j=d;j<e;j++)line(...polar(cx,night?366:409,j),...polar(cx,(night?366:409)-(j-d)%7*0.1-((j-d)%7===0?15:6),j),sub,1)
   c.save();c.translate(...polar(cx,night?426:420,h));c.rotate(angle(h)+Math.PI/2+(Math.sin(angle(h))>0?Math.PI:0))
   label(month[m],0,0,night?20:18,'#f5fffb',600,'center')
   if(night)label(records.filter(r=>r.t>=d&&r.t<e).length+' passes',0,24,15,sub,400,'center')
   c.restore()
   if(!night)for(let j of [3,8,22,27])label(j,...polar(cx,420,d+j-.6),13,'#d9ffeb',500,'center')
  }
  for(let j=1;j<=20;j++){
   if(night&&j%5)continue
   const major=night||j%4===0,R=r*j/20
   c.setLineDash(major?[]:[2,5]);dot(cx,492,R,null,j===20?fg:grid,j===20?2.5:major?1.3:.8);c.setLineDash([])
   if(major){let x=cx+8,y=492-R-23
    label(Number((j/20).toFixed(2))+' LD',x,y,15,fg,650)
    label((LD*j/20).toLocaleString('en-US')+' km',x,y+15,14,sub)
   }
  }
  dot(cx,492,40,null,sub);dot(cx,492,7,night?'#8bf7ff':'#113c34');label('Earth',cx-13,491,15,fg,600,'right')
  dot(cx,127,6,night?'#fff4ec':'#455b56')
  if(!night)label('Moon',cx-15,105,16,fg,500,'right')
  if(!night){line(cx,492,...polar(cx,407,t),'#213f3dc2',2);dot(...polar(cx,406,t),6,'#142e2b')}
  const drawMark=p=>{
   let [x,y]=polar(cx,p.km/LD*r,p.t),q=p===focus
   const diff=(t-p.t+181)%181,active=diff<13
   let v=p.v,sz=3+Math.min(4,v/5),color=speedColor(v,night)
   if(night&&p.t>t&&!q){dot(x,y,4,null,'#457383',1.4)}
   else{
    c.save();c.translate(x,y);c.rotate(angle(p.t))
    if(night&&active){dot(0,0,15+diff*.55,null,'#aaffcb80',1);c.shadowColor=color;c.shadowBlur=15}
    const length=v*2.15+9
    c.beginPath();c.moveTo(-sz,0);c.quadraticCurveTo(-3,length*.35,4,length);c.lineTo(sz,0);c.closePath();c.fillStyle=color
    c.globalAlpha=night?.55:.41;c.fillStyle=color;c.fill();c.globalAlpha=1;dot(0,0,sz,color,'#fff',.85);c.restore()
   }
   if(q){dot(x,y,12,null,night?'#bcffe6':'#bc2b53',2)
    let dx=x<cx?1:-1,dy=y<492?1:-1
    line(x+10*dx,y+10*dy,x+54*dx,y+56*dy,fg,1.6)
    let xx=clamp(x+(dx>0?46:-220),cx-390,cx+203),yy=y+56*dy-25
    box(xx,yy,184,54,night?'#103644':'#fffffc',7,sub)
    label(p.name+(p===closest?' · closest':''),xx+92,yy+15,16,fg,700,'center')
    label((p.km/LD).toFixed(3)+' LD · '+p.v+' km/s',xx+92,yy+37,15,fg,400,'center')
   }
   zone(x-9,y-9,18,18,()=>choose(p),p)
  }
  records.forEach(p=>{if(p!==focus)drawMark(p)});drawMark(focus)
 }
 function draw(){
  begin('#dfede8');box(960,0,960,1080,'#041219')
  label('01    /    ENCOUNTER CALENDAR',36,39,18,'#1a644f',700)
  label('JAN — JUN 2025',920,39,18,'#1a644f',600,'right')
  label('02    /    TIME SWEEP',998,39,18,'#abf7db',650)
  const total=records.filter(p=>p.t<=t).length,f=a.hover||selected
  label(fmt(t)+'     '+total+' / '+records.length,1876,39,21,'#abf7db',600,'right')
  chart(480,false);chart(1440,true)
  line(35,952,920,952,'#93b9ab');line(998,952,1880,952,'#2e555d')
  label(f.name,38,991,32,'#123b32',600)
  label(f.date+' TDB    /    '+f.km.toLocaleString('en-US')+' km    /    '+f.v+' km/s',916,992,22,'#123b32',500,'right')
  label('NASA/JPL   ·   Earth at centre. Drag the rim to change date. Select any encounter.',38,1040,19,'#255449')
  label('Relative speed',998,989,22,'#bfddd9',550)
  for(let i=0;i<280;i++)box(1220+i,982,1.1,14,speedColor(i/11.2,true))
  label('0',1200,989,18,'#addccb');label('25+ km/s',1516,989,18,'#addccb')
  label('Angle shows date. Tails illustrate speed. 1 LD = 384,400 km.',998,1039,19,'#9fbfc6')
  $('input').value=t;$('output').textContent=fmt(t);$('[data-run]').textContent=running?'Hold sweep':t===181?'Replay':'Continue'
 }
 return {...a,preset(i){t=i?117:32;running=true;selected=closest;a.dirty=true},update(dt){
  if(dt&&running){let last=t;t=Math.min(181,t+dt*rate)
   if(records.some(p=>p.t>last&&p.t<=t))play('asteroidsfx',.35)
   if(t===181)running=false;a.dirty=true}
  if(a.dirty)draw()
 }}
}
