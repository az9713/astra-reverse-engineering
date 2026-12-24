import {desk,random,tau} from './desk'
// Month-day bins transcribed from the 53.25 s reference. March 25 through April 21.
const bins=[[2023],[2021],[],[],[1990,2026],[2018],[],[1998,2002,2004,2020,2022],[1959],[1977,1989,1992,2013,2015],[1999,2008,2014,2016,2024,2025],[1930,1987,2009,2010,2019],[1942,2001],[1955,1967,1973,1979,1991,1993,1997,2007],[1902,1938,1951,1971,2003,2006],[1944,1961,1981,1983,1985,1994,1995,2000,2005,2011,2017],[1975,2012],[1908,1922,1953,1963,1969],[1900,1914,1996],[1957],[1910,1912,1918,1932,1934],[1906],[1928],[1904,1947,1949],[1926],[1940],[1924,1936,1965],[1916]]
const records=bins.flatMap((ys,d)=>ys.map(y=>({y,d}))).sort((a,b)=>a.y-b.y)
const early=records.slice(0,22),late=records.slice(-22)
const avg=a=>Math.round(a.reduce((s,p)=>s+p.d,0)/a.length)
const when=d=>d<7?'March '+(25+d):'April '+(d-6)
const gold='#dbbe84',paper='#fff5dd',ink='#b5c1d4',rose='#ff938e'
export default function mount({canvas,ui,play}){
 const a=desk(canvas,ui),{c,box,line,label,dot,begin,zone,$}=a,rand=random(32)
 let amount=81,active=0,cut=avg(early),running=false
 const serif=(t,x,y,size,col=paper,align='left')=>label(t,x,y,size,col,400,align,'Georgia,serif')
 const sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1080
 const g=sheet.getContext('2d'),grad=g.createLinearGradient(0,0,450,1060)
 grad.addColorStop(0,'#263961');grad.addColorStop(1,'#122239');g.fillStyle=grad;g.fillRect(0,0,1920,1080)
 for(let i=0;i<34000;i++){let x=rand()*1920,y=rand()*1080;g.strokeStyle=i%2?'#fff7cf09':'#00041915';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rand()*12,y-5,x+rand()*24,y+rand()*16-8);g.stroke()}
 const fold=g.createLinearGradient(1130,0,1255,0);['#ffffff00','#fff1d10a','#070c24aa','#0b142450','#00000000'].forEach((k,i)=>fold.addColorStop([0,.45,.49,.58,1][i],k));g.fillStyle=fold;g.fillRect(1130,0,125,1080)
 function petals(x,y,year,r,single=false){
  let u=(year-1900)/126,R=145+109*u,G=118+57*u,B=78+124*u
  c.save();c.translate(x,y);c.rotate(Math.sin(year)*.39+(single?Math.PI:0));c.scale(r/20,r/20)
  const tone=f=>'rgb('+[R*f,G*f,B*f].join(',')+')'
  for(let i=0;i<(single?1:5);i++){
   c.rotate(single?0:tau/5)
   let grad=c.createRadialGradient(0,1,1,1,-8,14)
   grad.addColorStop(0,tone(.62));grad.addColorStop(.6,tone(1.04));grad.addColorStop(1,tone(.95))
   c.beginPath();c.moveTo(0,1);c.bezierCurveTo(-15,-10,-8,-25,0,-18);c.bezierCurveTo(9,-25,15,-8,0,1)
   c.shadowColor='#070a25a0';c.shadowBlur=3;c.shadowOffsetY=2;c.fillStyle=grad;c.fill();c.shadowColor='transparent'
   for(let j=-2;j<=2;j++)line(0,0,j*2.55,-16+Math.abs(j)*1.4,'#83294839',.6)
  }
  if(!single)for(let j=0;j<11;j++){let t=j*tau/11;dot(Math.cos(t)*4,Math.sin(t)*4,.87,'#ffe6a9')}
  c.restore()
 }
 ui.innerHTML='<button data-run>Replay</button><label>Springs <input type="range" min="1" max="81" value="81"><output>81</output></label><button data-end>Show all</button><label>Visit <select></select></label><button data-table>All 81 dates</button>'
 bins.forEach((_,i)=>$('select').add(new Option(when(i),i)))
 $('select').value=cut
 const setCut=d=>{cut=d;$('select').value=cut;a.dirty=true}
 $('select').onchange=e=>setCut(+e.target.value)
 function seek(n){amount=n;running=false;active=0;a.dirty=true}
 $('input').oninput=e=>seek(+e.target.value)
 $('[data-end]').onclick=()=>seek(81)
 function run(){if(amount===81)amount=0;running=!running;a.dirty=true;play('kyotofx')}
 $('[data-run]').onclick=run
 const table=()=>a.details('Kyoto · 81 springs','<p>Calendar dates transcribed from <a href="https://www.youtube.com/watch?v=9dtmORfyRyg&t=68s" target="_blank" rel="noopener">Arena at 01:08.75</a>. The figure credits Our World in Data and the Aono and Saito records. These are the years shown in the video, a partial sample through 1989 and every spring from 1990. Absent years are omitted. Averages use calendar offsets from March 25, rounded to whole days.</p><table><tr><th>Year</th><th>Peak bloom</th></tr>'+records.map(p=>'<tr><td>'+p.y+'</td><td>'+when(p.d)+'</td></tr>').join('')+'</table>')
 $('[data-table]').onclick=table
 function draw(){
  begin('#13253d');c.drawImage(sheet,0,0)
  const n=Math.floor(amount),focus=a.hover||active,done=n===81
  $('input').value=n;$('output').textContent=n;$('[data-run]').textContent=running?'Hold':done?'Replay':'Continue'
  serif('Kyoto’s cherry blossoms are climbing the calendar',126,94,72)
  serif(n+' springs from 1900 to '+(records[n-1]?.y||1900)+'. Each flower marks a peak bloom. The oldest have faded to ochre.',130,158,25,ink)
  label(running?'Ⅱ   Hold':done?'▶   Replay 1900–2026':'▶   Continue',1788,162,19,gold,500,'right')
  zone(1510,132,291,53,run)
  const yy=i=>212+i*181,xx=i=>190+i*140
  for(let j=0;j<=4;j++)line(130,yy(j),1790,yy(j),j===1?gold:'#d9c59d73',j===1?2:1)
  for(let i=0;i<8;i++)line(xx(i),212,xx(i),936,'#f8ecc731')
  ;['March','April'].forEach((m,i)=>{serif(m,130,yy(i)+19,17,gold);serif(i?'四':'三',147,yy(i)+53,32,gold,'center');serif('月',147,yy(i)+91,30,gold,'center')})
  bins.forEach((years,j)=>{
   let x=xx(j%7),y=yy(Math.floor(j/7)),visible=years.filter(yr=>yr<=(records[n-1]?.y||0))
   zone(x,y,140,181,()=>setCut(j))
   if(j===cut)box(x,y,140,181,'#f7cb8112')
   let num=j<7?25+j:j-6
   serif(num,x+10,y+25,31,gold)
   if(done&&(j===avg(early)||j===avg(late))){
    dot(x+26,y+25,20,null,rose,1.8);label('Mean',x+53,y+15,13,rose);label(j===avg(early)?'1900–1944':'2005–2026',x+53,y+32,14,rose)
   }
   let cols=years.length>=6?4:3,rows=Math.ceil(years.length/cols),r=cols===4?16:18
   visible.forEach((yr,k)=>{
    let row=Math.floor(k/cols),ct=Math.min(cols,years.length-row*cols)
    let px=x+70+(k%cols-(ct-1)/2)*(cols===4?34:40),py=y+147-(rows-1-row)*(rows===3?54:62)
    if(rows===3){r=13;py=y+54+row*47}
    if(years.length===1&&j<7)py-=32
    let sel=yr===focus
    if(sel)dot(px,py,r+4,'#ffe27828',paper,1.7)
    petals(px,py,yr,r);label(yr,px,py+r+8,rows===3?13:14,sel?paper:ink,500,'center')
    zone(px-r,py-r,r*2,r*2+14,()=>{active=yr;setCut(j);play('kyotofx',.55)},yr)
   })
  })
  const X=y=>1237+(y-1900)*3.32,Y=d=>225+d*25.78
  for(let i=0;i<=126;i++){let x=X(1900+i);line(x,211,x,i%20===0?200:206,'#cedbed80');if(i%20===0)label(1900+i,x,191,15,ink,400,'center')}
  bins.forEach((_,j)=>label(j<7?25+j:j-6,1211,Y(j),13,ink,400,'center'))
  for(let p of records.slice(0,n)){
   const x=X(p.y),y=Y(p.d)
   if(p.y===focus){line(x,210,x,932,'#ebd5a688');dot(x,y,12,null,paper,1.5)}
   petals(x,y-8,p.y,17,true);zone(x-6,y-10,12,20,()=>{active=p.y;setCut(p.d);play('kyotofx',.5)},p.y)
  }
  if(done){
   const A=avg(early),B=avg(late)
   for(let [d,lo,hi] of [[A,1900,1944],[B,2005,2026]]){
    line(X(lo),Y(d)-5,X(hi),Y(d)-5,rose,3);c.setLineDash([3,5]);line(X(hi),Y(d)-5,1692,Y(d)-5,rose);c.setLineDash([])
    label(when(d),1700,Y(d)-5,19,rose)
   }
   line(1680,Y(B)+5,1680,Y(A)-15,rose,2)
   for(let sign of [-1,1])for(let r of [-1,1]){let y=sign<0?Y(B)+5:Y(A)-15;line(1680,y,1680+r*6,y-sign*9,rose,2)}
   label((A-B)+' days',1700,Y((A+B)/2),19,rose)
   label('First March peak in this sample',1237,293,20,ink);label('1990  →',1469,329,16,ink)
   label('Last peak after April 17',1460,842,19,ink);label('←  1965',1470,883,16,ink)
  }
  const count=g=>g.filter(p=>p.d<cut).length
  const f=records.find(p=>p.y===focus)
  serif(f?f.y+'   ·   Peak bloom on '+when(f.d):done?'By '+when(cut)+', peak bloom had passed in '+count(early)+' of 22 early springs (1900–1944) and '+count(late)+' of 22 recent springs (2005–2026).':'Spring '+(records[n-1]?.y||1900)+'    /    '+n+' of 81 observations',130,977,28)
  label('Source   /   Dates transcribed from the Arena chart at 01:08.75, credited there to Our World in Data and Aono & Saito.',130,1020,16,ink)
  label('Select a blossom to link both views. Select a calendar square to change the visit date.',130,1047,16,ink)
  label('All 81 dates  ↗',1785,1032,18,gold,500,'right');zone(1620,1000,180,70,table)
 }
 return {...a,preset(i){seek(i?44:81);running=!!i;setCut(avg(early))},update(dt){
  if(dt&&running){let before=Math.floor(amount);amount=Math.min(81,amount+dt*6);if(before!==Math.floor(amount)){a.dirty=true;if(Math.floor(amount)%7===0)play('kyotofx',.38)}if(amount===81)running=false}
  if(a.dirty)draw()
 }}
}
