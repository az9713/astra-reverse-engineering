import {desk,random,tau} from './desk'
const guests='Ingrid Anders Oskar Nora Elias Marco Teresa Lucia Sten Maj Birgit Franco Rosa Chiara Renzo Paola Dario Giulia Petra Hugo Alma Priya Sam Jonas Callum Beatriz Femi Tilda Yusuf Harriet Owen Lila Grace Ravi Marguerite Ada Bruno Kit Stellan Fern Wen Tomasz Dev Lovisa Noor'.split(' ')
const group=guests.map((_,i)=>i<4||i>=8&&i<11||i>=18&&i<21||i===43?0:i<18?1:i<29||i===40?2:i<35||i===41||i===42?3:4)
const colors=['#dfaa1d','#218c79','#854586','#94b746','#6abde1'],groups=['Nora’s family','Elias’s family','University','Work','Climbing club']
const table=s=>s>=58?-1:Math.min(Math.floor(s/8),6)
const names=['Head table','Table 1','Table 2','Table 3','Table 4','Table 5','Long table']
const draft=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,-1,-1,14,15,16,17,18,19,20,-1,21,22,23,24,25,26,27,28,29,30,31,32,33,34,-1,-1,35,36,37,38,39,-1,-1,-1,40,41,42,43,-1,-1,-1,-1,-1,-1,44]
const initialRules=[[24,25,0,20],[8,11,0,20],[34,7,1,6],[23,43,1,6],[25,21,1,6],[3,4,1,20],[0,1,1,20],[6,7,1,6],[8,9,1,6],[11,12,1,6],[18,19,1,6],[29,30,1,6],[31,32,1,6],[35,36,1,6],[37,38,1,6],[40,41,1,6],[17,24,0,20],[28,10,0,20]]
const categories=['Must rules','Preferences','Unseated','Company','Mixing','Balance']
const navy='#1c3e98',red='#b1253b',ink='#112037',mist='#d8e6ef'
export default function mount({canvas,ui,play}){
 const a=desk(canvas,ui),{box,dot,line,label,c,zone,begin,$}=a
 let plan,locked,rules,selected,alternatives,current,side,history=[],future=[],drag=null,mode=0
 function reset(){plan=draft.slice();locked=new Set([0,1,3,4,6,7]);rules=initialRules.map(r=>r.slice());selected=-1;alternatives=[];side=false;current=0;history=[];future=[];mode=0;a.dirty=true}
 reset()
 function evaluate(p){
  const desks=Array.from({length:7},()=>[]),where=[],loss=[0,0,0,0,0,0],issues=[],broken=[],cost=Array(7).fill(0)
  for(let s=0;s<p.length;s++)if(p[s]>=0){let t=table(s),i=p[s];where[i]=t;if(t>=0)desks[t].push(i);else{loss[2]+=5;issues.push([guests[i]+' has no seat',5,i])}}
  for(let r of rules){
   let [i,j,together,weight]=r
   if((where[i]===where[j]&&where[i]>=0)!==!!together){
    broken.push(r);loss[weight===20?0:1]+=weight
    issues.push([guests[i]+' + '+guests[j]+(together?' apart':' together'),weight,i])
    if(where[i]>=0)cost[where[i]]+=weight
   }
  }
  desks.forEach((list,t)=>{
   let freq=[0,0,0,0,0];for(let i of list)freq[group[i]]++
   let alone=freq.filter(v=>v===1).length*3
   let mix=freq.filter(Boolean).length===1?3:0
   let balance=Math.max(0,Math.abs(list.length-(t===6?8:6))-1)
   loss[3]+=alone;loss[4]+=mix;loss[5]+=balance;cost[t]+=alone+mix+balance
   if(alone)issues.push([names[t]+' · solo group',alone,list.find(i=>freq[group[i]]===1)])
   if(mix)issues.push([names[t]+' · one group',mix,list[0]])
   if(balance)issues.push([names[t]+' · size',balance,list[0]])
  })
  return {score:100-loss.reduce((x,y)=>x+y),loss,issues,broken,cost,desks}
 }
 function exchange(p,i,j){[p[i],p[j]]=[p[j],p[i]]}
 function solve(){
  const rng=random(180),free=plan.map((v,i)=>locked.has(v)?-1:i).filter(i=>i>=0)
  let options=[]
  for(let attempt=0;attempt<9;attempt++){
   let p=plan.slice(),s=evaluate(p).score
   for(let k=0;k<8;k++){
    const moves=[];let top=s
    for(let l=0;l<460;l++){
     let i=free[Math.floor(rng()*free.length)],j=free[Math.floor(rng()*free.length)]
     if(i===undefined||table(i)===table(j)||p[i]===p[j]||i===58&&p[i]<0||j===58&&p[j]<0)continue
     exchange(p,i,j);let v=evaluate(p).score;exchange(p,i,j)
     if(v>top){top=v;moves.length=0}
     if(v===top&&v>s)moves.push([i,j])
    }
    if(!moves.length)break
    exchange(p,...moves[Math.floor(rng()*moves.length)]);s=top
   }
   if(!options.some(q=>q.p.join()===p.join()))options.push({p,s})
  }
  alternatives=options.sort((a,b)=>b.s-a.s).slice(0,4).map(v=>v.p)
  current=0;selected=-1;side=true;a.dirty=true
 }
 function snapshot(){return {plan:plan.slice(),locked:new Set(locked),rules:rules.map(r=>r.slice())}}
 function save(){history.push(snapshot());future.length=0;side=false;a.dirty=true;play('seatingfx',.6)}
 function undo(from,to){if(!from.length)return;to.push(snapshot());({plan,locked,rules}=from.pop());selected=-1;side=false;a.dirty=true}
 function move(i,j){
  if(i===j||i<0||j<0||locked.has(plan[i])||locked.has(plan[j]))return
  save();exchange(plan,i,j);selected=-1
 }
 function pick(s){
  if(selected!==-1&&selected!==s&&!locked.has(plan[s])&&!locked.has(plan[selected]))move(selected,s)
  else selected=selected===s||plan[s]<0?-1:s
  a.dirty=true
 }
 function lock(){if(selected<0||plan[selected]<0)return;save();let g=plan[selected];if(locked.has(g))locked.delete(g);else locked.add(g)}
 function compare(){if(side){side=false;a.dirty=true}else{solve();play('seatingfx')}}
 function adopt(){if(!side)return;save();plan=alternatives[current].slice();selected=-1}
 ui.innerHTML='<button data-suggest>Suggest arrangements</button><button data-next>Next plan</button><button data-use>Use this plan</button><label>Guest <select></select></label><button data-lock>Lock seat</button><button data-rule>Edit rules</button><button data-undo>Undo</button><button data-redo>Redo</button>'
 guests.forEach((n,i)=>$('select').add(new Option(n,i)))
 $('select').onchange=e=>{side=false;selected=plan.indexOf(+e.target.value);a.dirty=true}
 $('[data-suggest]').onclick=compare
 function next(){current=(current+1)%alternatives.length;a.dirty=true;play('seatingfx')}
 $('[data-next]').onclick=next;$('[data-use]').onclick=adopt;$('[data-lock]').onclick=lock
 $('[data-undo]').onclick=()=>undo(history,future);$('[data-redo]').onclick=()=>undo(future,history)
 function edit(){
  const opts=guests.map((g,i)=>'<option value="'+i+'">'+g+'</option>').join('')
  let m=a.details('Seating rules','<p>A mandatory conflict costs 20 points. A preference costs six. Each unseated guest costs five, each lone group member three and each single-group table three. Balance costs one point per guest outside 5–7 at the regular tables and 7–9 at the long table.</p><label>Guests <select>'+opts+'</select><select>'+opts+'</select></label> <select><option>Together</option><option>Apart</option></select> <select><option>Must</option><option>Prefer</option></select> <button data-add>Save pair</button><table>'+rules.map(([i,j,t,w],k)=>'<tr><td>'+guests[i]+' + '+guests[j]+'</td><td>'+(w===20?'Must':'Prefer')+' · '+(t?'together':'apart')+'</td><td><button data-remove="'+k+'">Remove</button></td></tr>').join('')+'</table>')
  let [first,second,kind,level]=m.querySelectorAll('select')
  first.value=selected>=0?plan[selected]:0;second.value=first.value==='1'?2:1
  m.querySelector('[data-add]').onclick=()=>{let i=+first.value,j=+second.value;if(i===j){second.setCustomValidity('Choose two different guests');second.reportValidity();second.onchange=()=>second.setCustomValidity('');return}
   save();rules=rules.filter(r=>!([r[0],r[1]].includes(j)&&[r[0],r[1]].includes(i)))
   rules.unshift([i,j,1-kind.selectedIndex,level.selectedIndex?6:20]);m.close()}
  m.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{save();rules.splice(+b.dataset.remove,1);m.close()})
 }
 $('[data-rule]').onclick=edit
 a.move=(x,y,held,z)=>{if(held&&z?.tag?.seat>=0&&!locked.has(plan[z.tag.seat])&&plan[z.tag.seat]>=0){drag=[x,y,z.tag.seat];a.dirty=true}}
 a.drop=(from,to)=>{let d=drag;drag=null;a.dirty=true;if(d&&to?.tag?.seat!==undefined&&d[2]!==to.tag.seat){move(d[2],to.tag.seat);return true}return false}
 const serif=(t,x,y,size=30,col=ink,align='left')=>label(t,x,y,size,col,400,align,'Georgia,serif')
 function button(x,y,w,h,text,act,bg='#fff',fg=ink){
  box(x,y,w,h,bg,7,'#10275555');label(text,x+w/2,y+h/2,18,fg,600,'center',undefined,w-15);zone(x,y,w,h,act)
 }
 function room(p,x0,small,other){
  let ev=evaluate(p),spots=[],centers=small?[[383,225],[196,443],[575,443],[196,692],[575,692],[196,934],[570,934]]:[[646,285],[222,525],[646,525],[1060,525],[222,847],[646,847],[1060,847]]
  let r=small?88:104
  centers.forEach(([dx,y],t)=>{
   let x=dx+x0,wide=t===0||t===6,w=t===0?(small?548:667):t===6?(small?333:419):(small?124:152),h=wide?83:w,R=wide?21:90
   box(x-w/2,y-h/2,w,h,'#fffefa',R,'#8caac2')
   c.setLineDash([6,6]);c.lineCap='round';box(x-w/2+11,y-h/2+10,w-22,h-20,null,R,'#29477e',4);c.setLineDash([])
   box(x-w/2+17,y-h/2+16,w-34,h-32,null,R,'#bac7ce')
   serif(names[t],wide?x-w/2+36:x,wide?y:y-23,small?22:25,ink,wide?'left':'center')
   label(100-ev.cost[t],wide?x+w/2-57:x,wide?y:y+6,26,ev.cost[t]>=10?red:navy,700,'center')
   label(ev.desks[t].length+' of '+(t===6?10:8),wide?x+35:x,wide?y:y+32,16,ink,400,'center')
   for(let i=0;i<(t===6?10:8);i++){
    let ang=tau*i/8-Math.PI/2,xx=x+r*Math.cos(ang),yy=y+r*Math.sin(ang)
    if(wide){xx=x+(t===0?i-3.5:i%5-2)*w/(t===0?8:5);yy=y+(i>=5&&t===6?78:-78)}
    spots.push([xx,yy,wide?0:Math.cos(ang),wide?yy>y?1:-1:Math.sin(ang)])
   }
  })
  spots.push([x0+(small?64:190),1047,1,0])
  const bad=new Set()
  ev.broken.forEach(([i,j,t,w])=>{
   let [x,y]=spots[p.indexOf(i)],[X,Y]=spots[p.indexOf(j)]
   if(w<20)c.setLineDash([9,7]);line(x,y,X,Y,w===20?red:'#bf6677aa',w===20?3:2);c.setLineDash([]);bad.add(i);bad.add(j)
  })
  spots.forEach(([x,y,dx,dy],s)=>{
   let i=p[s],f=small&&i>=0&&other[s]===i,active=!small&&s===selected
   const r=small?17:19
   if(i>=0){
    c.globalAlpha=f?.36:1
    if(active||bad.has(i)||small&&!f)dot(x,y,r+6,'white',active?navy:bad.has(i)?red:navy,3)
    dot(x,y,r,colors[group[i]],'#fff',2)
    label(guests[i].slice(0,2).toUpperCase(),x,y,14,group[i]===1||group[i]===2?'#fff':ink,700,'center')
    let offset=Math.abs(dx)<.16?0:Math.sign(dx)
    if(!small||offset||s>=48)label(guests[i],x+offset*30,y+(offset?dy*16:dy*35),small?16:19,ink,500,offset>0?'left':offset<0?'right':'center',undefined,small?70:98)
    if(locked.has(i)){dot(x+15,y+13,10,'#fff',ink);box(x+10,y+11,10,8,ink,2);dot(x+15,y+10,3,null,ink,1.5)}
    c.globalAlpha=1
   }else if(s!==58||!small){c.setLineDash([4,5]);dot(x,y,r,'#ecf3f9','#93aab8',1.5);c.setLineDash([])}
   if(!small)zone(x-27,y-27,54,54,()=>pick(s),{seat:s})
  })
  return ev
 }
 function draw(){
  begin(mist);box(0,0,1920,62,navy)
  serif('◉  Nora & Elias',22,32,31,'#fff');label('45 guests   ·   58 seats',278,34,17,'#dde7ff')
  button(1415,11,90,40,'Undo',()=>undo(history,future));button(1515,11,133,40,'Edit rules',edit)
  button(1660,11,241,40,side?'Back to draft':'Suggest arrangements',compare)
  $('[data-suggest]').textContent=side?'Back to draft':'Suggest arrangements'
  $('[data-next]').hidden=$('[data-use]').hidden=!side;$('[data-lock]').disabled=selected<0||side
  $('[data-lock]').textContent=locked.has(plan[selected])?'Unlock seat':'Lock seat'
  $('[data-undo]').disabled=!history.length;$('[data-redo]').disabled=!future.length
  $('select').value=selected<0?'':plan[selected]
  if(side){
   let alt=alternatives[current],before=room(plan,0,true,alt),after=room(alt,1150,true,plan),gain=after.score-before.score
   box(0,62,1920,65,'#cbdcea')
   serif('Current plan',18,95);label(before.score,211,95,33,red,700)
   serif('Option '+(current+1),1174,95);label(after.score,1335,95,33,navy,700)
   button(1528,73,156,43,'Next option',next);button(1695,73,196,43,'Use this plan',adopt,navy,'white')
   box(772,62,376,1018,'#fbfcfa')
   const moved=alt.filter((v,i)=>v!==plan[i]&&v>=0).length;serif(gain+(gain===1?' point gained':' points gained'),795,120,34);label('Option '+(current+1)+' of '+alternatives.length+'   /   '+moved+(moved===1?' guest moves':' guests move'),795,167,20)
   let s=before.score
   ;['Current',...categories,'Proposed'].forEach((n,j)=>{
    let y=235+j*43,delta=j===0?s:j===7?after.score:before.loss[j-1]-after.loss[j-1]
    label(n,794,y,17,ink,550);box(916,y-9,151,18,'#e7eff2')
    box(916+(j===0||j===7?0:Math.max(0,Math.min(s,s+delta)))*1.5,y-9,Math.min(150,Math.abs(delta)*1.5),18,delta<0?red:j===0||j===7?ink:'#5279c8')
    label((j>0&&j<7&&delta>0?'+':'')+delta,1123,y,19,navy,700,'right');if(j&&j!==7)s+=delta
   })
   let y=610
   for(let [name,ev,other] of [['Resolved',before,after],['New trade-offs',after,before]]){
    line(794,y-23,1125,y-23,'#bdcbd3');label(name,794,y,21,ink,650);y+=34
    const changes=ev.issues.filter(q=>!other.issues.some(p=>p[0]===q[0]))
    for(let [msg,cost] of changes.slice(0,5)){label(msg,794,y,17);label(cost,1120,y,17,navy,700,'right');y+=28}
    if(changes.length===0)label('None',794,y,18)
    y=Math.min(y+60,872)
   }
  }else{
   let e=room(plan,306,false),sx=1594
   box(0,62,306,1018,'#f9fbfa');box(306,62,1288,76,'#cbdceb');box(sx,62,326,1018,'#fbfcfa')
   label('Guests 45       Rules '+rules.length+'       Tables 7',20,94,19,ink,600)
   button(17,131,130,44,mode?'Family':'Friends',()=>{mode=1-mode})
   button(157,131,134,44,'Edit rules',edit)
   let y=212
   for(let g of (mode?[2,3,4]:[0,1])){
    dot(24,y,7,colors[g]);label(groups[g],41,y,19,ink,700);y+=32
    guests.forEach((name,i)=>{if(group[i]!==g)return
     let seat=plan.indexOf(i)
     if(selected===seat)box(6,y-14,293,30,'#c8daf2')
     label(name,16,y,17);label(names[table(seat)]||'Unseated',257,y,16,'#526074',400,'right');label(locked.has(i)?'●':'○',278,y,17,navy)
     zone(8,y-15,251,31,()=>pick(seat));zone(261,y-15,43,32,()=>{selected=seat;lock()});y+=31
    });y+=15
   }
   button(323,75,299,50,(history.length?'Edited plan':'First draft')+'    /    '+e.score+' points',compare)
   label(selected>=0?guests[plan[selected]]+(locked.has(plan[selected])?' is locked. Unlock to move.':' selected. Pick another seat.'):'Select or drag to swap seats. Filled circles in the list lock a guest.',650,101,21)
   if(selected>=0)button(1383,78,176,46,locked.has(plan[selected])?'Unlock':'Lock seat',lock)
   serif('Seating score',1621,111,30);label(e.score,1621,186,68,e.score<70?red:navy,700)
   label('out of 100',1740,198,20);label((100-e.score)+' points lost',1621,252,21)
   categories.forEach((s,i)=>{let y=311+i*43;label(s,1621,y,19,ink,600);label('−'+e.loss[i],1891,y,20,e.loss[i]?red:navy,700,'right')})
   line(1618,560,1895,560,'#b7c7ce');label('Review a conflict',1619,593,21,ink,650)
   e.issues.slice(0,12).forEach(([s,v,i],j)=>{let y=635+j*32;label(s,1620,y,17,ink,400,'left',undefined,233);label(v,1892,y,17,red,600,'right');zone(1615,y-15,291,30,()=>{selected=plan.indexOf(i);a.dirty=true})})
   label('Unseated',334,1048,18);label('Solid line   /   required          Dashed line   /   preference',1030,1047,18)
   if(drag){dot(drag[0],drag[1],27,colors[group[plan[drag[2]]]],navy,4)}
  }
 }
 return {...a,preset(i){reset();if(i)solve()},update(){if(a.dirty)draw()}}
}
