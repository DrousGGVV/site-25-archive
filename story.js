'use strict';
// A single silent master keeps all four camera clocks locked, including on phones.
const gridVideo=by('gridFeed'),gridStill=by('gridStill'),gridScreen=$('#mosaic canvas');
const monitor=gridScreen.getContext('2d',{alpha:false});
let lastMonitor=-1;
function startGrid(){
 by('mosaic').hidden=false;lastMonitor=-1;
 if(!slow){gridVideo.currentTime=0;gridVideo.play().catch(()=>{})}
}
function endGrid(){
 gridVideo.pause();by('mosaic').hidden=true
}
const angles=[
 ['01','ПЛАТФОРМА',.434],
 ['02','ПЛОЩАДЬ',.47],
 ['03','ЛАБОРАТОРИЯ',.3],
 ['04','ПЕРЕХОД',.685]
];
function drawGrid(t){
 if(t>=4.4){if(!by('mosaic').hidden)endGrid();return}
 const frame=Math.floor(20*t);if(frame===lastMonitor)return;
 const feed=(!slow&&gridVideo.readyState>=2)?gridVideo:gridStill;
 if(feed===gridStill&&!gridStill.naturalWidth)return;
 lastMonitor=frame;
 const d=Math.min(2,devicePixelRatio,1680/innerWidth,1680/innerHeight);
 const w=Math.round(innerWidth*d/2),h=Math.round(innerHeight*d/2),c=monitor;
 if(gridScreen.width!==w*2||gridScreen.height!==h*2){gridScreen.width=w*2;gridScreen.height=h*2}
 c.fillStyle='#050506';c.fillRect(0,0,w*2,h*2);
 angles.forEach(([n,label,x],i)=>{
  const left=i%2,row=i>>1;
  c.save();c.translate(left*w,row*h);c.beginPath();c.rect(2,2,w-4,h-4);c.clip();
  const scale=Math.max(w/640,h/360),sw=w/scale,sh=h/scale;
  c.drawImage(feed,left*640+(640-sw)*x,row*360+(360-sh)*.5,sw,sh,0,0,w,h);
  c.fillStyle='#0307082e';c.fillRect(0,0,w,h);
  c.fillStyle='#0a0a0c29';for(let j=0;j<h;j+=3)c.fillRect(0,j,w,1);
  const fs=Math.min(w*.06,h*.062,22*d),pad=w*.046;
  c.font='bold '+fs+'px "Courier New",monospace';c.textAlign='left';c.fillStyle='#f0f1eb';c.shadowColor='#080a09';c.shadowBlur=2;c.shadowOffsetX=1;c.shadowOffsetY=1;
  c.fillText('CAM '+n,pad,pad+fs*.85);
  c.fillText(label,pad,h-pad);
  c.textAlign='right';c.fillText(stamp.textContent.slice(0,8),w-pad,pad+fs*.85);
  c.restore();
 })
}

const early=by('early');
let signalled=0,choiceTimer;
function signalAnswer(){
 if(phase!=='question'||yes.disabled||!early.hidden)return;
 signalled=performance.now();early.querySelector('time').textContent=stamp.textContent.slice(0,8);
 early.hidden=false
}
yes.addEventListener('focus',signalAnswer);
yes.addEventListener('pointerenter',signalAnswer);
document.addEventListener('pointermove',e=>{
 if(phase!=='question'||yes.disabled||!early.hidden||e.pointerType==='touch')return;
 const r=yes.getBoundingClientRect();
 if(e.clientX>=r.left-34&&e.clientX<=r.right+22&&e.clientY>=r.top-30&&e.clientY<=r.bottom+30)signalAnswer();
},{passive:true});
function commitChoice(){
 signalAnswer();yes.disabled=by('no').disabled=true;
 choiceTimer=setTimeout(()=>{if(phase==='question')respond()},Math.max(60,690-(performance.now()-signalled)));
}
const replyTakes=[
 [0,'<span class="dots">...</span>'],
 [1.13,'<span class="laugh a">Ха</span>'],
 [2.41,'<span class="laugh b">Ха</span>'],
 [2.93,'<span class="laugh c">Ха</span>'],
 [3.83,'<span class="then">Ну, что ж</span>'],
 [5.06,''],
 [5.58,'<span class="welcome">ДОБРО ПОЖАЛОВАТЬ :)</span>']
];
function drawReply(t){
 const take=replyTakes.reduce((out,[at],i)=>t>=at?i:out,0);
 const label=by('reply');
 if(label.dataset.take===String(take))return;
 label.dataset.take=take;
 label.innerHTML=replyTakes.slice(take===2||take===3?1:take,take+1).map(pair=>pair[1]).join('');
 by('returnEyes').hidden=take<5;
}

// This window reads detached copies of the archive. It cannot change the viewer's session.
const visitor=(()=>{
 const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
 const keys=all('#workspace .personFile[data-case]');
 let current=null,timer,visited=false,previous='',bag=[],lastAction='';
 const canVisit=()=>phase==='workspace'&&!document.hidden&&!slow&&menu.hidden&&!box.open&&!workspace.querySelector('.fosWindow:not([hidden])');
 function schedule(){
  clearTimeout(timer);
  if(!canVisit()||current)return;
  timer=setTimeout(visit,visited?rand(92500,212000):rand(14500,33100));
 }
 function stop(){
  if(!current)return;
  const job=current;current=null;
  job.controller.abort();job.origin?.classList.remove('otherSelected');
  job.win.remove();job.cursor.remove();clearTimeout(job.dismiss);
 }
 function refresh(){
  if(!canVisit()){clearTimeout(timer);stop()}else schedule()
 }
 async function visit(){
  if(current||!canVisit())return;
  clearTimeout(timer);
  visited=true;
  const cursor=document.createElement('button'),win=document.createElement('div');
  const job=current={cursor,win,controller:new AbortController()};
  const signal=job.controller.signal;
  let frame,pending;
  signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);clearTimeout(pending)});
  function done(){if(current===job){stop();schedule()}}
  function caught(e){
   e.preventDefault();e.stopPropagation();
   if(signal.aborted)return;
   job.controller.abort();
   cursor.classList.add('caught');win.classList.add('caught');
   job.dismiss=setTimeout(done,1440)
  }
  cursor.id='secondPointer';cursor.type='button';cursor.setAttribute('aria-label','Поймать второй курсор');
  cursor.innerHTML='<svg viewBox="0 0 18 24" shape-rendering="crispEdges" aria-hidden="true"><path stroke="#000" stroke-width="1.5" fill="#fafafa" d="M1 1L16 15H10L14 21L10 23L6 16L1 21Z"/><path fill="#111" d="M4 8L10 13H7L4 16Z"/></svg>';
  cursor.onpointerdown=cursor.onclick=caught;
  win.id='otherWindow';win.hidden=true;win.setAttribute('aria-hidden','true');
  win.innerHTML='<header>'+icon('doc')+'<strong></strong><i>×</i></header><main></main><footer></footer>';
  const main=win.querySelector('main'),footer=win.querySelector('footer'),title=win.querySelector('strong');
  const pos={x:rand(.34,.88)*innerWidth,y:rand(.18,.73)*workspace.clientHeight};
  const move=(x,y)=>{pos.x=x;pos.y=y;cursor.style.transform='translate3d('+Math.round(x-15)+'px,'+Math.round(y-13)+'px,0)'};
  move(pos.x,pos.y);workspace.append(win,cursor);
  // One cancellable job per visit, including pauses to inspect files.
  const pause=(lo,hi=lo)=>new Promise(resolve=>{pending=setTimeout(resolve,rand(lo,hi))});
  const go=(el,a=.4,b=.51,ms)=>{
   const r=el.getBoundingClientRect(),x=r.x+a*r.width,y=r.y+b*r.height;
   const x0=pos.x,y0=pos.y,dx=x-x0,dy=y-y0,bend=rand(-.16,.16);
   const length=ms||Math.min(1550,Math.hypot(dx,dy)*1.32+rand(295,560));
   const start=performance.now();
   return new Promise(resolve=>{
    function step(now){
     const u=Math.min(1,(now-start)/length),t=1-Math.pow(1-u,1.66),offset=Math.sin(t*Math.PI)*bend;
     move(x0+dx*t-dy*offset,y0+dy*t+dx*offset);
     if(u<1)frame=requestAnimationFrame(step);else resolve()
    }
    frame=requestAnimationFrame(step)
   })
  };
  function show(caption,status){
   title.textContent=caption;footer.textContent=status;
   main.replaceChildren();main.className='';main.scrollTop=0;win.hidden=false;
  }
  function line(label,iconName){
   const el=document.createElement('div');el.className='otherRow';el.innerHTML=icon(iconName);
   el.append(document.createTextNode(label));main.append(el);return el
  }
  async function inspect(row){
   row.scrollIntoView({block:'nearest'});
   await go(row,rand(.19,.62),.57);await pause(150,360);
   row.classList.add('on');await pause(390,765)
  }
  const records=keys.map(el=>{
   const source=by('case-'+el.dataset.case),sheet=source.content,person=sheet.querySelector('h1').textContent;
   const fields=Object.fromEntries([...sheet.querySelectorAll('#sheet1 dt')].map(e=>[e.textContent.trim(),e.nextElementSibling.textContent.trim()]));
   const code=fields['Код сотрудника']||fields['Служебный номер']||'';
   const parts=[...sheet.querySelectorAll('.exhibits>.extract')].filter(el=>el.querySelector('p')?.textContent.length>25);
   return {el,source,sheet,person,code,parts,photo:sheet.querySelector('.scan img'),dept:source.dataset.dept,position:fields['Должность']};
  });
  const actions=['read','attachment','search','department','sort','portraits','zoom','cctv','hesitate','card','copies','move','look','properties'];
  if(!bag.length)bag=actions.slice();
  const task=pick(bag.filter(k=>k!==lastAction));
  bag.splice(bag.indexOf(task),1);lastAction=task;win.dataset.activity=task;
  const pool=records.filter(r=>{
   if(task==='attachment')return r.parts.length;
   if(task==='search'||task==='card')return r.code;
   if(task==='portraits'||task==='zoom')return r.photo;
   return true
  });
  const record=pick(pool.filter(r=>r.el.dataset.case!==previous))||pick(pool);
  const {el:key,source,sheet,person:name,code,parts,photo:portrait,dept}=record;
  previous=key.dataset.case;
  const staff=by('staffIconButton');
  const fromList=staff.offsetWidth&&['department','sort','portraits','search','card'].includes(task);
  job.origin=task==='cctv'||task==='hesitate'?blackFile:fromList?staff:key;
  const room=workspace.clientWidth,high=workspace.clientHeight;
  const freeX=Math.max(12,room-355),freeY=Math.max(12,high-246);
  win.style.left=Math.round(freeX*rand(.24,.84))+'px';
  win.style.top=Math.round(freeY*rand(.21,.76))+'px';
  async function finish(){
   if(!win.hidden){await go(win.querySelector('header i'));await pause(170,405);win.hidden=true}
   job.origin.classList.remove('otherSelected');
   await go(workspace,rand(.15,.83),rand(.18,.82));done()
  }
  async function lookAround(){
   for(let j=0;j<3;j++){await go(workspace,rand(.23,.76),rand(.24,.69));await pause(390,830)}
  }
  async function printTo(row,string){
   for(const letter of string){row.append(letter);await pause(94,235)}
  }
  const roster=()=>records.map(r=>line(r.person,'doc'));
  const detail=async()=>{
   show(name,dept);
   if(portrait)main.append(portrait.cloneNode());
   main.className='reading';
   const info=document.createElement('p');
   info.textContent=[record.position,code,source.dataset.site].filter(Boolean).join('\n\n');main.append(info);
   await go(main,.61,.23);await pause(690,1200);await go(main,.56,.67);await pause(820,1850);
  };
  await pause(450,990);
  if(task==='look'){
   await lookAround();await go(observer,.52,.45);await pause(1480,2530);
   await go(observer,.51,.51,230);await pause(1050,1870);return finish()
  }
  await go(job.origin,.46,.39);job.origin.classList.add('otherSelected');await pause(390,660);
  if(task==='hesitate'){
   await pause(1450,2350);await go(blackFile,.48,.84,310);await pause(800,1370);
   await go(key);await pause(730,1080);await go(blackFile);await pause(910,1355);return finish()
  }
  if(task==='cctv'){
   show('Архив наблюдения','СБ-04    /    03:17:42');
   const cams=angles.map(([n,place])=>line('CAM '+n+'     '+place,'snapshot'));
   const a=pick([0,1,2,3]);await pause(560,870);await inspect(cams[a]);
   show('CAM '+angles[a][0]+'    /    '+angles[a][1],'03:17:42    ▷');
   main.className='cameraReplay';
   const movie=document.createElement('video');movie.muted=true;movie.playsInline=true;
   movie.src=gridVideo.src;movie.poster=gridStill.src;
   movie.style.left=a%2?'-100%':'0';movie.style.top=a>1?'-100%':'0';
   main.append(movie);signal.addEventListener('abort',()=>movie.pause(),{once:true});
   movie.play().catch(()=>{});
   await go(main,rand(.20,.61),.3);await pause(1000,1640);
   await go(main,rand(.25,.78),.65);await pause(690,1440);
   movie.pause();footer.textContent='03:17:'+String(42+Math.floor(movie.currentTime))+'    Ⅱ';
   await pause(1380,1960);return finish()
  }
  if(task==='search'){
   show('Управление персоналом','Найдено записей — '+records.length);
   const find=line('Найти   ','doc');find.classList.add('query');
   const rows=roster();await go(find);await pause(440,810);
   for(const ch of code.slice(-4)){
    find.append(ch);const term=find.textContent.trim().split(/\s+/).pop();
    rows.forEach((row,i)=>row.hidden=!records[i].code.includes(term));
    footer.textContent='Найдено записей — '+rows.filter(row=>!row.hidden).length;
    await pause(160,355)
   }
   await inspect(rows[records.indexOf(record)]);await detail();return finish()
  }
  if(task==='sort'){
   show('Управление персоналом','Фамилия, имя   /   Код сотрудника');
   const head=line('Код сотрудника    ▾','staffIcon');head.classList.add('query');
   let rows=roster();
   for(const order of [1,-1]){
    await inspect(head);rows.forEach(r=>r.remove());
    head.textContent='Код сотрудника    '+(order===1?'▴':'▾');
    rows=[...records].sort((a,b)=>a.code.localeCompare(b.code,'ru',{numeric:true})*order).map(r=>line((r.code||'—')+'    '+r.person,'doc'));
    head.classList.remove('on');await go(rows[2],.59);await pause(810,1480)
   }
   await pause(810,1210);return finish()
  }
  if(task==='department'){
   show('Управление персоналом','Фильтр по отделу');
   const depts=[...new Set(records.map(r=>r.dept))];
   const options=depts.map(d=>line(d,'folder'));await pause(550,750);await inspect(options[depts.indexOf(dept)]);
   show(dept,'Штат отдела');
   const list=records.filter(r=>r.dept===dept);
   const rows=list.map(r=>line(r.person,'doc'));await pause(640,1230);await inspect(rows[list.indexOf(record)]);
   await detail();return finish()
  }
  if(task==='card'){
   show('Пропуска сотрудников',source.dataset.site);
   const valid=records.filter(r=>r.code),rows=valid.map(r=>line(r.code+'.key','key'));
   await inspect(rows[valid.indexOf(record)]);show('Проверка пропуска','Только чтение');
   main.className='reading readout';const field=document.createElement('p');main.append(field);
   await printTo(field,'> '+code);await pause(520,890);
   field.append('\n\n'+name+'\n'+dept+'\n'+source.dataset.site);
   await go(main,.61,.74);await pause(1680,2780);return finish()
  }
  if(task==='portraits'||task==='zoom'){
   const subjects=[record,pick(records.filter(r=>r.photo&&r!==record))];
   show('Фототека','Архив  /  Личные дела');
   const rows=subjects.map(r=>line(r.person,'snapshot'));await inspect(rows[0]);
   show('Фототека',name);main.className='portraits';
   function printPhoto(r){
    const pic=document.createElement('figure');pic.append(r.photo.cloneNode());main.append(pic);
    return pic
   }
   const first=printPhoto(record);
   await go(first,.52,.43);await pause(1030,1840);
   if(task==='zoom'){
    first.classList.add('closer');footer.textContent=name+'    200%';
    await go(first,.44,.49);await pause(1100,1680);first.classList.remove('closer');footer.textContent=name+'    100%';
   }else{
    const second=printPhoto(subjects[1]);footer.textContent=name+'    /    '+subjects[1].person;
    await go(second,.5,.38);await pause(1030,1800);await go(first,.5,.49);await pause(720,1150)
   }
   await pause(650,1050);return finish()
  }
  if(task==='properties'){
   show('Свойства — '+name,'Только чтение');
   line('Тип    Личное дело','doc');line('Расположение    '+source.dataset.site,'folder');
   const row=line('Вложения    '+sheet.querySelectorAll('.exhibits>*').length,'folder');
   await pause(880,1490);await inspect(row);
   show('Вложения',name);
   for(const f of sheet.querySelectorAll('.exhibits>*'))line(f.dataset.name,f.matches('figure')?'snapshot':'doc');
   await go(main,.49,.3);await pause(1300,2700);return finish()
  }
  if(task==='copies'){
   show('Недавние документы','Личные дела');
   const options=records.filter(r=>r!==record);
   const second=pick(options);
   line(name,'doc');line(second.person,'doc');
   const newer=pick([record,second]);
   await inspect(main.children[newer===record?0:1]);
   show(newer.person,newer.dept);line(newer.position,'doc');line(newer.source.dataset.site,'folder');
   await go(main,.41,.26);await pause(1600,2300);
   show('Недавние документы','Личные дела');line(name,'doc');line(second.person,'doc');await pause(1000,1630);return finish()
  }
  show(name,'Личное дело  /  '+source.dataset.site);
  const folders=[];
  for(const name of ['Анкета','Вложения'])folders.push(line(name,'folder'));
  if(task==='move'){
   const handle=win.querySelector('header');await go(handle,.47,.47);await pause(320,680);
   const dx=win.offsetLeft-pos.x,dy=win.offsetTop-pos.y;
   let dragging=true;
   function follow(){if(!dragging||signal.aborted)return;
    win.style.left=Math.max(2,Math.min(room-win.offsetWidth-2,pos.x+dx))+'px';
    win.style.top=Math.max(2,Math.min(high-win.offsetHeight-2,pos.y+dy))+'px';
    requestAnimationFrame(follow)
   }
   follow();await go(workspace,rand(.27,.75),rand(.07,.55),910);dragging=false;await pause(560,970)
  }
  const allPhotos=portrait;
  const sections=[...sheet.querySelectorAll('#sections .sheet')];
  const inFiles=task==='attachment';
  await pause(520,1150);await inspect(folders[+inFiles]);
  const pages=inFiles?parts:sections;
  show(name+'  /  '+(inFiles?'Вложения':'Анкета'),pages.length+' зап.    '+source.dataset.dept);
  const entries=pages.map((node,n)=>line(inFiles?node.dataset.name:source.dataset.labels.split('|')[n]+'.txt','doc'));
  const i=Math.floor(Math.random()*entries.length);
  if(entries.length>1&&Math.random()<.55){await go(entries[(i+1)%entries.length],.37,.65);await pause(350,830)}
  await inspect(entries[i]);
  const page=pages[i],photo=allPhotos&&!inFiles&&Math.random()>.35;
  show(entries[i].textContent,name);main.className='reading';
  if(photo){const img=allPhotos.cloneNode();img.alt='';main.append(img)}
  const text=[...page.querySelectorAll('dt,p,tr')].map(e=>e.tagName==='DT'?e.innerText+' — '+e.nextElementSibling.textContent:e.tagName==='TR'?[...e.cells].map(i=>i.textContent).join('   '):e.textContent);
  const body=document.createElement('p');body.textContent=text.join('\n')||page.textContent.trim();main.append(body);
  await pause(500,940);
  await go(main,photo?.44:.12,.19);
  for(let n=0;n<3;n++){
   await go(main,rand(.53,.87),.21+n*.22,rand(530,1130));
   await pause(550,1220);
   if(n<2)await go(main,photo?.4:.12,.35+n*.22,315);
  }
  if(main.scrollHeight>main.clientHeight+30){
   main.scrollTop=Math.min(main.scrollHeight-main.clientHeight,Math.round(rand(.47,.91)*main.clientHeight));
   await pause(420,820);await go(main,.3,.38);await pause(850,1700)
  }
  return finish()
 }
 const obs=new MutationObserver(refresh);
 obs.observe(workspace,{childList:true,attributes:true,subtree:true,attributeFilter:['hidden']});
 for(const node of [menu,box])obs.observe(node,{attributes:true,attributeFilter:['hidden','open']});
 document.addEventListener('visibilitychange',refresh);
 addEventListener('resize',()=>{stop();schedule()});
 return {refresh,visit};
})();
new MutationObserver(()=>{
 if(phase!=='camera')endGrid();
 if(phase!=='question'){clearTimeout(choiceTimer);early.hidden=true}
 visitor.refresh()
}).observe(document.body,{attributes:true,attributeFilter:['data-phase']});

