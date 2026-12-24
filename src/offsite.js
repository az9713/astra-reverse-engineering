import {geoOrthographic,geoPath,geoGraticule10,geoInterpolate,geoArea,geoDistance} from 'd3-geo'
import land from './land.json'
import {desk,random,clamp,tau} from './desk'
const ink='#0e1a1a',yellow='#ffdb0e',blue='#254bbd',red='#a60754',green='#07775a'
const groups=[['New York',[-74,40.7],blue],['London',[-.12,51.51],red],['Singapore',[103.8,1.3],green]]
// Hypothetical travel times, fares, hotel and meeting allowances in USD.
const cities=[
 ['Athens',[23.73,37.98],[9.33,3.67,12],[840,180,620],225,890,'Pangrati','Acropolis promenade'],
 ['Vienna',[16.37,48.21],[8.6,2.25,13],[830,155,710],236,842,'Leopoldstadt','Museum quarter'],
 ['Istanbul',[28.98,41.01],[9.8,3.9,11.25],[790,174,665],171,792,'Karaköy','Galata waterfront'],
 ['Lisbon',[-9.14,38.72],[7,2.75,17.5],[692,158,950],205,891,'Avenida','Belém'],
 ['Dubai',[55.27,25.2],[12.5,7,7.5],[946,464,430],187,811,'Business Bay','Creek district'],
 ['London',[-.12,51.51],[7.2,0,13.9],[740,0,820],360,999,'South Bank','Tate Modern']
]
const polygons=land.map(points=>{const p={type:'Polygon',coordinates:[points]};if(geoArea(p)>tau)points.reverse();return p})
const money=n=>'$'+Math.round(n).toLocaleString('en-US')
const hm=n=>Math.floor(n)+'h '+String(Math.round((n%1)*60)).padStart(2,'0')+'m'
const dates=['12 Apr','13 Apr','14 Apr','15 Apr','16 Apr']
const agenda=[
 [['08:15','Early arrivals','Airport','hotel'],['09:30','Transfer and check-in','hotel','hotel'],['16:00','Walk the neighbourhood','hotel','walk']],
 [['09:50','New York arrives','Airport','Airport'],['11:00','Transfer to hotel','Airport','hotel'],['15:40','London team arrives','Airport','Airport'],['16:45','Meet the coach','Airport','hotel'],['19:00','Welcome dinner','hotel','dinner']],
 [['09:00','Opening workshop','hotel','hotel'],['12:00','Team lunch','hotel','dinner'],['14:30','Working groups','dinner','hotel'],['18:30','Evening walk','hotel','walk']],
 [['09:30','Project reviews','hotel','hotel'],['13:30','Team visit','hotel','walk'],['17:00','Return and debrief','walk','hotel'],['19:00','Closing dinner','hotel','dinner']],
 [['08:30','Breakfast and checkout','hotel','hotel'],['10:30','Airport transfer','hotel','Airport'],['13:00','Departures','Airport','Airport']]
]
const cost=([,,,fares,hotel,meeting])=>{
 const base=[fares.reduce((x,y)=>x+y)*12,hotel*108,hotel*12,meeting*36]
 return [...base,Math.round(base.reduce((x,y)=>x+y)*.08)]
}
const totals=cities.map(v=>cost(v).reduce((x,y)=>x+y))
const flightTimes=[33+50/60,39+40/60,8.25]
export default function mount({canvas,ui,play}){
 const a=desk(canvas,ui),{c,zone,begin,line,label,dot,box,$}=a
 const projection=geoOrthographic().scale(443).translate([866,511]).clipAngle(90)
 const layer=document.createElement('canvas');layer.width=1532;layer.height=968
 const g=layer.getContext('2d'),path=geoPath(projection,g)
 let pick=0,mode=0,day=1,step=1,time=4+1/3,totalBudget=90000,longitude=21,latitude=36,drag=null,moved=false,refresh=true,pins=new Set([0,1,2]),running=true
 ui.innerHTML='<label>City <select aria-label="City"></select></label><button data-route>Day by day</button><button data-pin>Unpin</button><button data-compare>Pinned costs</button><label>Budget $<input aria-label="Budget" type="number" min="10000" max="999999" step="1000" value="90000" style="font:inherit;background:#202829;border:1px solid #495457;border-radius:5px;padding:6px;width:95px"></label><button data-play>Hold</button><label>Time <input aria-label="Time" type="range" min="0" max="1000" step="1"></label>'
 cities.forEach((v,i)=>$('select').add(new Option(v[0],i)))
 function change(i){pick=i;mode=0;time=4+1/3;longitude=21;latitude=36;refresh=a.dirty=true;play('offsitefx',.55)}
 function toggle(){mode=1-mode;time=mode?1.45:4+1/3;step=1;day=1;running=true;a.dirty=true;play('offsitefx',.65)}
 function pin(i){if(pins.has(i))pins.delete(i);else pins.add(i);a.dirty=true}
 function hold(){running=!running;a.dirty=true}
 $('select').onchange=e=>change(+e.target.value)
 $('[data-route]').onclick=toggle;$('[data-pin]').onclick=()=>pin(pick);$('[data-play]').onclick=hold
 $('[type=number]').oninput=e=>{if(e.target.valueAsNumber>=0)totalBudget=e.target.valueAsNumber;a.dirty=true}
 $('[type=range]').oninput=e=>{running=false;time=+e.target.value/1000*(mode?agenda[day].length-.001:43);a.dirty=true}
 $('[data-compare]').onclick=()=>a.details('Pinned cities · US dollars','<table><tr><th>City</th><th>Total</th><th>Per person</th><th>Budget left</th></tr>'+cities.map((v,i)=>pins.has(i)?'<tr><td>'+v[0]+'</td><td>'+money(totals[i])+'</td><td>'+money(totals[i]/36)+'</td><td>'+money(totalBudget-totals[i])+'</td></tr>':'').join('')+'</table><p>'+(!pins.size?'Pin cities to compare them. ':'')+'Illustrative planning inputs for 13–16 April 2027. Fares and journey times are hypothetical, not airline schedules or quotes. Accommodation assumes 36 individual rooms for three nights plus 12 early rooms. The range applies ±12% to the total. No live booking or routing service is used.</p><p>World coastlines and country boundaries from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>. Local maps are schematic diagrams.</p>')
 function base(){
  projection.rotate([-longitude,-latitude])
  g.fillStyle='#dce8e8';g.fillRect(0,0,1532,968)
  function plot(shape,col,stroke,w){g.beginPath();path(shape);if(col){g.fillStyle=col;g.fill()}if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}}
  plot({type:'Sphere'},'#a9c4cc','#94b1bc',2);plot(geoGraticule10(),null,'#e9f5f56e',1)
  polygons.forEach(p=>plot(p,'#f4f9f6','#c5d4d4',.8))
  let shade=g.createRadialGradient(828,462,320,866,511,444)
  shade.addColorStop(0,'#8dd4ec00');shade.addColorStop(.92,'#6484931a');shade.addColorStop(1,'#214d6044')
  plot({type:'Sphere'},shade,'white',2);refresh=false
 }
 function tag(text,x,y,col=ink,bg='white',s=18){
  let w=text.length*s*.54+20;box(x-w/2,y-15,w,31,bg,4);label(text,x,y,s,col,700,'center',undefined,w-8)
 }
 function visible(ll){return geoDistance(ll,[longitude,latitude])<Math.PI/2}
 function globe(){
  if(refresh)base();c.drawImage(layer,0,0)
  const dest=cities[pick],to=dest[1]
  let arrived=0
  groups.forEach(([name,from,color],i)=>{
   const dur=dest[2][i],elapsed=clamp(1+(time-flightTimes[i])/Math.max(.1,dur),0,1)
   if(!dur||elapsed===1)arrived+=12
   if(!dur)return
   let route=geoInterpolate(from,to)
   const track=(end,stroke,l)=>{c.beginPath();let on=false;for(let j=0;j<=80;j++){
    let pt=route(j/80*end),ok=visible(pt),xy=projection(pt)
    if(ok){if(on)c.lineTo(...xy);else c.moveTo(...xy)}on=ok
   }c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
   track(1,color+'42',5)
   if(elapsed>0)track(elapsed,color,5)
   if(elapsed>0&&elapsed<1)for(let j=0;j<12;j++){
    let pt=route(Math.max(0,elapsed-j*.013));if(visible(pt))dot(...projection(pt),6,'#fff',color,2)
   }
  })
  cities.forEach(([name,ll],i)=>{
   if(!visible(ll)||i===5&&pick!==5)return
   let [x,y]=projection(ll)
   if(i===pick){dot(x,y,25,'white',ink,2);dot(x,y,18,yellow);label(arrived,x,y,15,ink,700,'center');tag(name,x,y+46,ink,yellow,20)}
   else{dot(x,y,7,pins.has(i)?ink:'#fff',ink,2)
    let dd=[[-42,28],[-52,-21],[59,-18],[-50,10],[47,9],[0,0]][i]
    label(name,x+dd[0],y+dd[1],17,ink,600,'center')}
   zone(x-18,y-18,36,36,()=>change(i))
  })
  groups.forEach(([name,ll,color],i)=>{
   if(!visible(ll)||!dest[2][i])return
   const [x,y]=projection(ll),dx=[21,-64,-37][i],dy=i===1?-36:38
   dot(x,y,9,color,'white',3);tag(name,x+dx,y+dy,'white',color)
   tag(hm(dest[2][i])+' · '+(dest[2][i]>13?'via hub':'direct'),x+dx,y+dy+(dy>0?30:-30),color,'#f7fbf6d9',16)
  })
  // Each team has its own airborne interval within the common local timeline.
  box(28,590,317,218,'#f9fbf8ea',7)
  label('Team arrivals',48,617,21,ink,700)
  groups.forEach(([name,,color],i)=>{
    let dur=dest[2][i],f=dur?clamp(1+(time-flightTimes[i])/dur,0,1):1,y=658+i*54
    label(name,48,y,18,ink,600)
    label(!dur?'Local':f===1?'Arrived':f===0?'Waiting':hm((1-f)*dur)+' left',322,y,16,color,600,'right')
    box(48,y+17,274,4,'#d6e3e4');box(48,y+17,274*f,4,color);dot(48+274*f,y+19,5,color)
  })
  let hour=Math.floor(time)
  label((time<24?'Mon 12':'Tue 13')+' Apr, '+String(hour%24).padStart(2,'0')+':'+String(Math.floor(time%1*60+.000001)).padStart(2,'0'),84,871,24,ink,700)
  label(arrived+' of 36 arrived  ·  local time',84,904,19)
  label('Drag to turn the globe',84,930,17,'#455858')
 }
 a.down=(z,x,y)=>{moved=false;if(!mode&&!z&&Math.hypot(x-866,y-511)<455)drag=[x,y,longitude,latitude]}
 a.move=(x,y,held)=>{if(drag&&held){longitude=drag[2]-(x-drag[0])*.17;latitude=clamp(drag[3]+(y-drag[1])*.15,-77,77);moved=true;refresh=a.dirty=true}}
 a.drop=()=>{drag=null;return moved}
 function local(){
  const city=cities[pick],rng=random(46+pick*15485863)
  box(0,0,1532,968,'#eef3ed')
  // Schematic urban fabric. Streets align within districts and meet larger routes.
  const roads=random(433+pick)
  for(let i=0;i<14;i++){
    const x=420+roads()*713,y=201+roads()*522
    c.save();c.translate(x,y);c.rotate((roads()-.5)*1.4)
    let pitch=11+roads()*15,cols=3+Math.floor(roads()*6),rows=4+Math.floor(roads()*5)
    for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
      if(roads()<.16)continue
      box(j*pitch,k*pitch*1.25,pitch-3,pitch*1.25-3,roads()<.08?'#dbe8d9':'#e6ece7',1)
    }
    c.restore()
  }
  for(let j=0;j<22;j++){
    let x=(j%6)*305-15,y=Math.floor(j/6)*308-22
    c.beginPath();c.moveTo(x,y)
    for(let k=0;k<6;k++){x+=(j%2?52:12)+roads()*32;y+=(j%2?13:56)+roads()*21;c.lineTo(x,y)}
    c.strokeStyle='#d2dedc';c.lineWidth=2;c.stroke()
  }
  for(let j=0;j<9;j++){
    let theta=j*.7+pick*.18,dx=Math.cos(theta),dy=Math.sin(theta)
    c.beginPath();c.moveTo(693,438)
    for(let k=1;k<=14;k++)c.lineTo(693+k*dx*74+(roads()-.5)*52,438+k*dy*72+(roads()-.5)*51)
    c.strokeStyle='#bdcfcf';c.lineWidth=5;c.stroke();c.strokeStyle='#f9fbfa';c.lineWidth=3;c.stroke()
  }
  c.fillStyle='#acc8cf';c.beginPath()
  if(pick===0||pick===3||pick===4){
  c.moveTo(0,390)
  for(let j=0;j<=65;j++){let x=j*11;c.lineTo(x,411+Math.pow(j/65,1.5)*596+Math.sin(j*.5)*30+rng()*39)}
  c.lineTo(0,980);c.closePath();c.fill();if(!pick)label('Saronic Gulf',254,777,24,'#5b808f',500,'center','Georgia')
  }else{
   c.strokeStyle='#aec8d2';c.lineWidth=pick===2?86:34
   c.moveTo(-100,680);c.bezierCurveTo(365,990,605,180,1010,655);c.bezierCurveTo(1295,919,1345,238,1612,406);c.stroke()
  }
  step=Math.floor(time)%agenda[day].length
  let coords={Airport:[1322,515],hotel:[601,363],dinner:[781,726],walk:[833,470]}
  let [, ,src,dst]=agenda[day][step];if(day===1&&step>=2&&step<=3&&pick===5)src=dst='hotel'
  if(pick!==0){
   coords.Airport=[[0,0],[1260,780],[292,275],[815,150],[1280,257],[195,491]][pick]
   coords.hotel=[[0,0],[691,469],[912,511],[543,623],[624,512],[986,528]][pick]
   coords.walk=[535+pick*100,318];coords.dinner=[620+pick*110,750]
  }
  let pts=[coords[src],coords[dst]]
  if(src==='Airport'&&dst==='hotel'||src==='hotel'&&dst==='Airport'){
   pts=[coords.Airport,[1251,605],[1143,630],[1080,541],[1052,350],[1004,241],[940,231],[878,276],[812,267],[726,342],[675,309],coords.hotel]
   if(pick!==0){
    pts=Array.from({length:12},(_,j)=>coords.Airport.map((v,axis)=>v+(coords.hotel[axis]-v)*j/11+Math.sin(j*Math.PI/11)*(Math.sin(j/2+pick+axis)*84+(rng()-.5)*55)))
   }
   if(src==='hotel')pts.reverse()
  }
  let pos=(time%1)*(pts.length-1),index=Math.floor(pos),p=pts[index],q=pts[index+1]
  let here=p.map((x,i)=>x+(q[i]-x)*(pos-index))
  function drawpath(arr,color,w){c.lineJoin='round';c.beginPath();arr.forEach(pt=>c.lineTo(...pt));c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  drawpath(pts,'white',12);drawpath(pts,'#adb9e2',7);drawpath([...pts.slice(0,index+1),here],blue,7)
  for(let [id,point] of Object.entries(coords)){
   let name=({Airport:city[0]+' airport',hotel:'Hotel & meetings',walk:city[7],dinner:'Dinner · '+city[6]})[id]
   dot(...point,12,id==='hotel'?yellow:'white',ink,3);tag(name,point[0],point[1]-40,ink,id==='hotel'?yellow:'white')
  }
  if(src!==dst){
    dot(...here,29,'#254bbd28')
    tag(day===0||day===1&&step<4?'12':'36',...here,'white',blue,19)
  }
  label('Schematic itinerary  ·  routes for illustration',1023,937,18)
  label(dates[day],89,885,26,ink,700);label(agenda[day][step][1],89,920,19)
 }
 function draw(){
  begin('#dce8e8');if(mode)local();else globe()
  let city=cities[pick],name=city[0],price=totals[pick],diff=totalBudget-price
  box(0,0,471,193,yellow)
  label('OFFSITE FOR 36   /   13–16 APRIL 2027',28,32,18,ink,700)
  label('↗ Meet in '+name,27,83,49,ink,750,'left',undefined,425)
  label(money(price)+' including an 8% reserve.',29,135,22,ink,600)
  label(money(Math.abs(diff))+(diff<0?' over':' under')+' the '+money(totalBudget)+' budget.',29,166,19,ink,450,'left',undefined,422)
  box(786,18,292,53,ink,6)
  for(let i=0;i<2;i++){let x=791+i*108,w=i?174:108;if(i===mode)box(x,23,w,43,yellow,4)
   label(i?name+' by day':'Routes',x+w/2,44,19,i===mode?ink:'white',700,'center',undefined,w-9);zone(x,22,w,46,()=>{if(i!==mode)toggle()})}
  dot(44,894,24,ink);label(running?'Ⅱ':'▶',44,893,18,'white',700,'center');zone(17,867,54,54,hold)
  let prog=time/(mode?agenda[day].length:43)
  box(28,948,305,5,'#fff');box(28,948,305*prog,5,ink);dot(28+305*prog,951,8,ink)
  zone(28,939,305,25,x=>{time=clamp((x-28)/305,0,.999)*(mode?agenda[day].length:43);running=false})
  box(1532,0,388,968,'#f7faf7')
  const text=(s,y,size=20,b=400,col=ink)=>label(s,1558,y,size,col,b,'left',undefined,336)
  if(!mode){
   text(name,48,38,750);text('Tue 13 – Fri 16 April 2027',94,22,650)
   groups.forEach(([n,,col],i)=>{dot(1565,148+i*40,6,col);label(n+'   × 12',1584,148+i*40,20,ink,600);label(city[2][i]?hm(city[2][i]):'Local',1886,148+i*40,19,ink,600,'right')})
   text('Budget breakdown',301,24,700)
   cost(city).forEach((v,i)=>{let y=351+i*43;text(['Airfares','Three nights','Early rooms × 12','Venue & meals','Reserve · 8%'][i],y);label(money(v),1888,y,20,ink,600,'right')})
   line(1558,558,1888,558,'#b4c8c8');text('Estimate   '+money(price),596,25,700)
   text('Range    '+money(price*.88)+' – '+money(price*1.12),638)
   text('Base in '+city[6],708,22,700);text('Three nights in individual rooms,',751,19);text('plus an early night for Singapore.',781,19)
   text('Scenario only · no live fare quotes.',827,18,500,'#44615c')
  }else{
   dates.forEach((d,i)=>{let x=1546+i*72;box(x,23,67,48,day===i?yellow:'white',5,'#becbcb');label(d,x+33,47,16,ink,650,'center');zone(x,19,67,55,()=>{day=i;time=0;running=true})})
   text(['Early arrivals','Arrival day','Team workshop','Project reviews','Departure day'][day],129,34,750)
   text(name+'  /  '+dates[day]+' 2027',176,20,600)
   agenda[day].forEach(([hour,event],i)=>{let y=232+108*i;if(step===i)box(1532,y,388,105,yellow)
    const notes=[
     ['12 guests from Singapore','12 early rooms reserved','Meet in the lobby'],
     ['12 guests · collect baggage','12 seats · coach to '+cities[pick][6],pick===5?'12 local guests · join at hotel':'12 guests · collect baggage',pick===5?'36 rooms in total':'Coach from the airport','36 places · '+cities[pick][6]],
     ['36 guests · main meeting room','Tables of six · shared menu','Six groups · breakout rooms',cities[pick][7]],
     ['Six presentations · 15 min each',cities[pick][7],'Breakout notes due by 18:00','36 places · '+cities[pick][6]],
     ['Leave bags in the lobby',pick===5?'24 guests · coach to airport':'36 guests · coach to airport','Allow time for check-in']]
    text(hour,y+18,18,650);text(day===1&&pick===5&&i===3?'Hotel check-in':event,y+49,22,650)
    text(notes[day][i],y+81,17,450,'#374b48');zone(1532,y,388,105,()=>{time=i;running=true})})
   text('Local times · proposed schedule',825,18)
  }
  box(1556,873,339,61,ink,5);label(mode?'Return to the globe →':'Open day-by-day plan →',1726,903,21,'white',650,'center')
  zone(1556,873,339,61,toggle)
  cities.forEach((ct,i)=>{
   let x=i*320,f=i===pick,fg=f?ink:'white'
   box(x,968,320,112,f?yellow:ink);line(x,970,x,1080,'#637474')
   label(ct[0],x+19,1003,25,fg,700);label(totals[i]>totalBudget?'Over budget':i===0?'Featured':'Within budget',x+19,1036,17,fg,600)
   label(money(totals[i])+'  ·  '+Math.round(ct[2].reduce((x,y)=>x+y)*24)+' person-hours',x+19,1061,16,fg)
   zone(x,968,320,112,()=>change(i))
   box(x+230,979,78,35,pins.has(i)?'#f6faf9':ink,5,fg);label(pins.has(i)?'Pinned':'Pin',x+269,997,16,pins.has(i)?ink:'white',600,'center')
   zone(x+222,968,98,52,()=>pin(i))
  })
  $('select').value=pick;$('[data-route]').textContent=mode?'Routes':'Day by day';$('[data-pin]').textContent=pins.has(pick)?'Unpin':'Pin';$('[data-play]').textContent=running?'Hold':'Play';$('[type=range]').value=prog*1000
 }
 return {...a,preset(i){change(0);mode=i;day=1;time=i?1.45:4+1/3;running=true},update(dt){
  if(dt&&running){let prev=Math.floor(time);time=(time+dt*(mode?.245:2.15))%(mode?agenda[day].length:43);if(mode&&Math.floor(time)!==prev)play('offsitefx',.25);a.dirty=true}
  if(a.dirty)draw()
 }}
}
