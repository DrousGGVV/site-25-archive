'use strict';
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
 let current=null,timer,visited=false,caughtThisSession=false,previous='',bag=[],lastAction='';
 const canVisit=()=>!caughtThisSession&&phase==='workspace'&&!document.hidden&&!workspace.hidden&&menu.hidden&&!box.open&&!document.querySelector('.osMenu:not([hidden]),.iconMoving')&&!workspace.querySelector('.fosWindow:not([hidden])');
 function unschedule(){clearTimeout(timer);timer=null}
 function schedule(){
  // A click can assign hidden=true to an already closed menu. Keep the existing deadline.
  if(timer!=null||!canVisit()||current)return;
  timer=setTimeout(visit,visited?rand(18000,32000):rand(2800,4700));
 }
 function stop(){
  if(!current)return;
  const job=current;current=null;
  job.controller.abort();job.origin?.classList.remove('otherSelected');
  job.win.remove();job.cursor.remove();clearTimeout(job.dismiss);
 }
 function refresh(){
  if(caughtThisSession&&current&&phase==='workspace')return; // Let the last glitch finish.
  if(!canVisit()){unschedule();stop()}else schedule()
 }
 async function visit(){
  unschedule();
  if(current||!canVisit())return;
  let first=!visited;
  let untilGame=2+Math.floor(Math.random()*4);
  const cursor=document.createElement('button'),win=document.createElement('div');
  const job=current={cursor,win,controller:new AbortController()};
  const signal=job.controller.signal;
  let frame,pending;
  function clearMotion(){cancelAnimationFrame(frame);clearTimeout(pending)}
  function releaseActivity(){job.cleanup?.();job.cleanup=null}
  signal.addEventListener('abort',()=>{clearMotion();releaseActivity()},{once:true});
  function done(){if(current===job){visited=true;stop();schedule()}}
  function caught(e){
   e.preventDefault();e.stopPropagation();
   if(signal.aborted)return;
   caughtThisSession=true;
   unschedule();
   job.controller.abort();
   cursor.classList.remove('departing','torn');
   cursor.querySelectorAll('.echo').forEach(el=>el.remove());
   cursor.classList.add('caught');win.classList.add('caught');
   job.dismiss=setTimeout(done,1440)
  }
  cursor.id='secondPointer';cursor.type='button';cursor.setAttribute('aria-label','Поймать второй курсор');
  cursor.innerHTML='<svg viewBox="0 0 18 24" shape-rendering="crispEdges" aria-hidden="true"><path stroke="#000" stroke-width="1.5" fill="#fafafa" d="M1 1L16 15H10L14 21L10 23L6 16L1 21Z"/><path fill="#111" d="M4 8L10 13H7L4 16Z"/></svg>';
  cursor.onpointerdown=cursor.onclick=caught;
  win.id='otherWindow';win.hidden=true;win.setAttribute('aria-hidden','true');
  win.innerHTML='<header>'+icon('doc')+'<strong></strong><i>×</i></header><main></main><footer></footer>';
  const main=win.querySelector('main'),footer=win.querySelector('footer'),title=win.querySelector('strong');
  const pos={x:rand(.32,.75)*innerWidth,y:rand(.31,.67)*workspace.clientHeight};
  const move=(x,y)=>{pos.x=x;pos.y=y;cursor.style.transform='translate3d('+Math.round(x-15)+'px,'+Math.round(y-13)+'px,0)'};
  move(pos.x,pos.y);workspace.append(win);document.body.append(cursor);
  // One cancellable job per visit, including pauses to inspect files.
  const pause=(lo,hi=lo)=>new Promise(resolve=>{pending=setTimeout(resolve,rand(lo,hi))});
  const pace=rand(.86,1.14);
  const transit=(length,draw,continuous=!slow)=>{
   const start=performance.now();
   return new Promise(resolve=>{
    function step(now){
     if(signal.aborted)return;
     const u=Math.min(1,Math.max(0,(now-start)/length));
     if(continuous||u===1)draw(u);
     if(u<1)frame=requestAnimationFrame(step);else resolve()
    }
    frame=requestAnimationFrame(step)
   })
  };
  // One quick reach, sometimes followed by a much smaller correction.
  async function reach(x,y,ms,precise=false){
   const x0=pos.x,y0=pos.y,dx=x-x0,dy=y-y0,d=Math.hypot(dx,dy);
   const length=ms||pace*(rand(145,245)+Math.min(640,Math.sqrt(d)*16));
   const bend=rand(-.116,.116),bias=rand(-.24,.24);
   const adjust=!slow&&!precise&&d>105&&Math.random()<.54;
   const miss=adjust?rand(-12,8):0,side=adjust?rand(-5,5):0;
   const mx=miss*dx/(d||1)-side*dy/(d||1),my=miss*dy/(d||1)+side*dx/(d||1);
   await transit(length,u=>{
    const v=u+u*(1-u)*.36,t=v*v*(3-2*v);
    const arc=t*(1-t)*4*bend*(1+bias*(2*t-1));
    move(x0+(dx+mx)*t-dy*arc,y0+(dy+my)*t+dx*arc)
   });
   if(adjust){
    await pause(48,154);
    await transit(rand(96,210),u=>move(x+mx*(1-u)**2,y+my*(1-u)**2))
   }
  }
  function go(el,a=.4,b=.51,ms){
   const r=el.getBoundingClientRect();
   return reach(r.x+a*r.width,r.y+b*r.height,ms)
  }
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
  // Keep the same pointer and its coordinates through the entire desktop session.
  while(canVisit()&&!signal.aborted&&!job.departing){
   await activity();first=false;
   if(signal.aborted||job.departing)return;
   await pause(470,1650)
  }
  async function activity(){
  win.querySelector('header i').onclick=depart;
  win.querySelector('header svg').outerHTML=icon('doc');
  const notes=['alone','whose','why','rewrite','draft'];
  const drawings=['eye','tally','house'];
  const extra=['disk','urgent','mirrorText','ledger','fileFind','spool','checksum','radio','eraseCode','dirWalk','contact','surname','shred','tabRead','clipbook','count','times','recent','labels','archive','index','path','queue','browse','paper'];
  const actions=['read','attachment','search','department','sort','portraits','zoom','cctv','hesitate','card','copies','move','look','properties',...notes,...drawings,'calendar','findName','inbox','rename','compare','terminal',...extra];
  if(!bag.length)bag=actions.slice();
  const group=k=>notes.includes(k)?'note':drawings.includes(k)?'paint':k;
  let choices=bag.filter(k=>group(k)!==group(lastAction));
  if(!choices.length)choices=bag;
  const writing=choices.filter(k=>notes.includes(k));
  const task=untilGame--<=0&&choices.includes('disk')?'disk':pick(first&&writing.length&&Math.random()<.53?writing:choices);
  if(task==='disk')untilGame=24+Math.floor(Math.random()*24);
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
  const fromList=staff.offsetWidth&&['department','sort','portraits','search','card','findName','compare'].includes(task);
  job.origin=task==='cctv'||task==='hesitate'?blackFile:fromList?staff:key;
  const app=group(task);
  if(app==='note'||app==='paint'||task==='disk'){
   const shortcut=document.querySelector('#fastLaunch [data-launch="'+(task==='disk'?'paint':app)+'"]');
   job.origin=shortcut?.offsetWidth?shortcut:by('start')
  }
  if(task==='calendar')job.origin=by('clock');
  if(task==='urgent')job.origin=by('importantNote');
  if(['terminal','inbox','spool','radio','shred','dirWalk','recent','queue','times','clipbook'].includes(task))job.origin=by('start');
  const room=workspace.clientWidth,high=workspace.clientHeight;
  const freeX=Math.max(12,room-355),freeY=Math.max(12,high-246);
  win.style.left=Math.round(freeX*rand(.24,.84))+'px';
  win.style.top=Math.round(freeY*rand(.21,.76))+'px';
  async function finish(){
   if(!win.hidden){await go(win.querySelector('header i'));await pause(170,405);win.hidden=true}
   releaseActivity();job.origin.classList.remove('otherSelected');
   cursor.classList.remove('writing');main.replaceChildren();
   if(Math.random()<.4){await go(workspace,rand(.25,.78),rand(.27,.75));await pause(210,690)}
  }
  async function depart(){
   if(signal.aborted||job.departing)return;
   job.departing=true;
   clearMotion();
   releaseActivity();
   win.hidden=true;
   main.querySelector('video')?.pause();
   job.origin.classList.remove('otherSelected');
   cursor.classList.remove('writing');
   cursor.classList.add('departing');
   const x0=pos.x,y0=pos.y;
   // Leave enough screen for the escape even when the close button is against an edge.
   const dir=slow?(x0<room/2?-1:1):x0<room*.32?1:x0>room*.68?-1:pick([-1,1]);
   const endX=dir>0?room+60:-60,dx=endX-x0;
   if(slow){
    await transit(620,u=>move(x0+dx*u*u*(3-2*u),y0),true);
    done();return
   }
   await pause(155,260);
   const echoes=[1,2].map(()=>{
    const copy=cursor.firstElementChild.cloneNode(true);
    copy.classList.add('echo');cursor.append(copy);return copy
   });
   // A tracking error cuts the arrow into three displaced bands. Only the
   // real arrow receives clicks. Its two delayed images follow the same path.
   const offset=(i,x,y)=>{echoes[i].style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)'};
   cursor.classList.add('torn');
   const jolts=[2,-5,9,0,0,-12,4,0,7,-4,0];
   await transit(352,u=>{
    const j=jolts[Math.floor(u*(jolts.length-1))]*dir;
    move(x0+j,y0);offset(0,-j*1.94,1);offset(1,j*.78,-1)
   });
   cursor.classList.remove('torn');
   const endY=Math.max(38,Math.min(high-35,y0+rand(-.28,.28)*high));
   const bend=(y0>high*.5?-1:1)*Math.min(high*.10,Math.abs(dx)*.12);
   const duration=rand(790,970),stall=rand(.31,.48);
   function sample(u){
    const t=Math.min(1,Math.max(0,Math.floor(u*30)/30));
    // The mouse sticks, skips backwards a few pixels, then breaks free.
    const d=t<stall?t:t<stall+.09?stall:t<stall+.145?stall-.027:
      stall-.027+(t-stall-.145)*(1.027-stall)/(1-stall-.145);
    const k=d*d*(2.25-1.25*d);
    return [x0+dx*k,y0+(endY-y0)*k+bend*Math.sin(k*Math.PI)]
   }
   await transit(duration+100,u=>{
    const t=u*(duration+100)/duration;
    const [x,y]=sample(t);move(x,y);
    for(let i=0;i<2;i++){
     const [a,b]=sample(t-(i+1)*.046);offset(i,a-x,b-y)
    }
   });
   done()
  }
  async function lookAround(){
   for(let j=0;j<3;j++){await go(workspace,rand(.23,.76),rand(.24,.69));await pause(390,830)}
  }
  const cadence=rand(.82,1.26);
  async function printTo(row,string){
   let previous='';
   for(const letter of string){
    const rest=letter==='\n'?rand(470,980):/[?!.,]/.test(letter)?rand(265,690):
     previous===' '?rand(150,390):previous===letter?rand(51,105):rand(66,196);
    await pause(rest*cadence);
    row.append(letter);previous=letter
   }
  }
  function toolIcon(id){win.querySelector('header svg').outerHTML=icon(id)}
  const piece=(tag,container,cls,text)=>{
   const el=document.createElement(tag);el.className=cls||'';
   if(text!=null)el.textContent=text;
   container.append(el);return el
  };
  async function eraseLetters(row,count){
   for(let i=0;i<count;i++){
    row.textContent=row.textContent.slice(0,-1);
    await pause(i===0?125:55,i===0?243:116)
   }
  }
  async function writeNote(){
   // This is a separate, disposable view. Never focus or type into the reader's editor.
   show('Безымянный — Блокнот','Стр. 1     Столбец 1');
   toolIcon('noteIcon');main.className='visitNote';
   piece('div',main,'visitMenu','Файл     Правка     Поиск     Справка');
   const paper=piece('div',main,'visitPaper'),type=piece('span',paper,'visitText');
   const caret=piece('i',paper,'visitCaret');
   const change=()=>{
    const lines=type.textContent.split('\n');
    footer.textContent='Стр. '+lines.length+'     Столбец '+(lines.at(-1).length+1)
   };
   const update=new MutationObserver(change);
   update.observe(type,{childList:true});
   job.cleanup=()=>update.disconnect();
   await go(paper,.24,.25);await pause(290,640);cursor.classList.add('writing');
   await go(paper,rand(.43,.69),rand(.35,.61),rand(210,440));await pause(405,1090);
   if(task==='alone'){
    await printTo(type,'Я');await pause(1060,1970);
    await printTo(type,' один');await pause(690,1250);
    if(Math.random()<.42)await printTo(type,'?')
   }else if(task==='whose'){
    await printTo(type,'Чей');await pause(470,1040);await printTo(type,'?')
   }else if(task==='why'){
    if(Math.random()<.5){
     await printTo(type,'Зачм');await pause(310,690);await eraseLetters(type,1);
     await pause(122,313);await printTo(type,'ем')
    }else await printTo(type,'Зачем');
    await pause(810,1590);if(Math.random()<.54)await printTo(type,'?')
   }else if(task==='rewrite'){
    await printTo(type,'Ты');await pause(640,1280);
    await eraseLetters(type,2);await pause(401,890);await printTo(type,'Я');
    await pause(890,1580);if(Math.random()<.5)await printTo(type,' здесь')
   }else{
    const pair=pick([['Кто',' здесь?'],['Я',' тебя вижу'],['Ты',' один?'],['Это',' моё?'],['Ты здесь?','\nЯ здесь.'],['Я',' помню']]);
    await printTo(type,pair[0]);await pause(720,1460);await printTo(type,pair[1])
   }
   await pause(1370,2350);await go(caret,.5,.75);await pause(490,1040);
   if(task==='rewrite'||task==='draft'||Math.random()<.28){
    type.classList.add('noteSelected');await pause(320,815);
    type.textContent='';type.classList.remove('noteSelected');await pause(520,1150)
   }
   cursor.classList.remove('writing');return finish()
  }
  async function drawNote(){
   show('Безымянный — Paint','Карандаш');toolIcon('paintIcon');
   main.className='visitPaint';
   const tools=piece('div',main,'visitTools');
   tools.innerHTML='<svg viewBox="0 0 20 20" fill="#ffcf31" stroke="#111"><path d="M2 18L4 12L14 2L18 6L8 16Z"/><path fill="#fff" d="M2 18L4 12L8 16Z"/></svg>';
   for(const color of ['black','white','#911727','navy','#086331'])piece('i',tools).style.background=color;
   const canvas=piece('canvas',main);canvas.width=320;canvas.height=154;
   const pen=canvas.getContext('2d');pen.lineWidth=1.75;pen.lineJoin=pen.lineCap='round';
   const ring=(x,y,r)=>Array.from({length:28},(_,n)=>{
    const a=2*Math.PI*n/27;
    return [x+Math.cos(a)*r+rand(-1,1),y+Math.sin(a)*r+rand(-1,1)]
   });
   const sketches={
    eye:[[[66,78],[89,60],[121,46],[150,40],[173,41],[204,49],[228,61],[249,76]],
     [[249,76],[230,90],[202,103],[172,111],[138,109],[111,102],[84,89],[66,78]],
     ring(157,76,33),ring(157,76,12),ring(157,76,9),ring(157,76,6),ring(157,76,3)],
    tally:[...Array.from({length:4},(_,j)=>[[103+j*24,42+rand(-3,4)],[101+j*24,111+rand(-4,3)]]),
     [[86,99],[188,55]],[[218,38],[215,110]]],
    house:[[[90,72],[159,21],[224,72]],[[104,62],[103,126],[212,125],[212,63]],
     [[142,124],[143,81],[172,82],[171,124]],[[185,76],[201,76],[201,94],[185,94],[185,76]],
     [[192,76],[192,94]],[[184,84],[201,84]]]
   };
   await go(tools,.47,.12);await pause(260,640);
   const b=canvas.getBoundingClientRect();
   const point=(x,y)=>[b.left+x/320*b.width,b.top+y/154*b.height];
   for(const points of sketches[task]){
    const [x0,y0]=points[0];
    await reach(...point(x0,y0),rand(147,334),true);await pause(81,261);
    const pixels=[];
    let next=0;
    for(let i=1;i<points.length;i++){
     const [x,y]=points[i-1],[u,v]=points[i],n=Math.max(2,Math.round(Math.hypot(u-x,v-y)/4));
     for(let j=1;j<=n;j++)pixels.push([x+(u-x)*j/n+rand(-.68,.68),y+(v-y)*j/n+rand(-.68,.68)])
    }
    pen.beginPath();pen.moveTo(x0,y0);
    await transit(Math.min(1050,195+pixels.length*12)*pace,t=>{
     const count=Math.ceil(pixels.length*(t-.055*Math.sin(t*2*Math.PI)));
     while(next<count&&next<pixels.length)pen.lineTo(...pixels[next++]);
     pen.stroke();
     if(next)move(...point(...pixels[next-1]))
    });
    await pause(65,207)
   }
   await go(canvas,.87,.82);await pause(1310,2580);return finish()
  }
  async function explore(){
   if(task==='calendar'){
    show('Дата и время','Местное время');toolIcon('pc');
    const date=new Date();date.setDate(1);
    main.className='visitCalendar';
    const month=piece('div',main,'month');
    const back=piece('b',month,'','◀'),label=piece('span',month),forward=piece('b',month,'','▶');
    const days=piece('div',main,'days');
    const display=()=>{
     label.textContent=date.toLocaleDateString('ru-RU',{year:'numeric',month:'long'});days.replaceChildren();
     for(const d of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'])piece('b',days,'',d);
     for(let i=0;i<(date.getDay()+6)%7;i++)piece('span',days);
     const last=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
     for(let i=1;i<=last;i++)piece('span',days,'',i)
    };
    display();await go(back);
    for(let i=0;i<3;i++){await pause(204,469);date.setMonth(date.getMonth()-1);display()}
    const day=days.lastChild.previousSibling;await go(day);day.classList.add('on');
    await pause(1180,1910);await go(forward);date.setMonth(date.getMonth()+1);display();await pause(635,990)
   }else if(task==='findName'){
    show('Управление персоналом','Найдено записей — '+records.length);
    const find=line('Найти   ','doc');find.classList.add('query');
    const rows=roster(),term=name.split(' ').at(-1).slice(0,4);let filter='';
    await go(find);await pause(310,603);
    for(const ch of term){
     await printTo(find,ch);filter+=ch;
     rows.forEach((row,i)=>row.hidden=!records[i].person.includes(filter));
     footer.textContent='Найдено записей — '+rows.filter(row=>!row.hidden).length
    }
    await inspect(rows[records.indexOf(record)]);await detail()
   }else if(task==='inbox'){
    show('Почта — Личные папки','Зона 25');toolIcon('mail16');
    line('Входящие','folder');const drafts=line('Черновики  (1)','folder');line('Отправленные','folder');
    await inspect(drafts);show('Черновики','1 сообщение');
    await inspect(line('Без темы','mail16'));
    show('Без темы — Сообщение','Черновик');main.className='reading';
    const to=piece('div',main,'query','Кому:  ');await go(to);await printTo(to,name);
    piece('div',main,'query','Тема:  ');const body=piece('p',main);
    await pause(640,1280);await go(main,.3,.6);await printTo(body,pick(['Это ты?','Ответь.','Я жду.','Ты ещё там?']));
    await pause(1210,2130);await go(to,.55);await pause(533,977);to.textContent='Кому:  ';await pause(645,1034)
   }else if(task==='rename'){
    show('Мои документы','1 объект');const row=line('Безымянный.txt','noteIcon');
    await inspect(row);await pause(320,870);row.classList.remove('on');
    row.textContent='';row.classList.add('query');await printTo(row,pick(['я.txt','не моё.txt','чей.txt']));
    await pause(935,1650);row.textContent='Безымянный.txt';row.classList.remove('query');await pause(640,1010)
   }else if(task==='compare'){
    show('Управление персоналом','Сотрудники');const rows=roster();
    const first=records.indexOf(record),second=(first+1)%records.length;
    await inspect(rows[first]);await pause(300,660);await inspect(rows[second]);
    const both=[record,records[second]];show('Карточки сотрудников','Выбрано — 2');
    for(const r of both){
     line(r.person,'doc').classList.add('query');line(r.dept,'folder');line(r.code||r.source.dataset.site,'key')
    }
    await go(main,.56,.27);await pause(880,1340);await go(main,.33,.79);await pause(1090,1820)
   }else{
    show('Командная строка FOS','Сеанс СБ-04');toolIcon('dos');main.className='reading readout';
    const text=piece('p',main,'','C:\\FOS>');await go(main,.45,.4);
    await printTo(text,'dir /b');await pause(405,770);
    text.append('\nPERSONAL\nARCHIVE\nTEMP\n\nC:\\FOS>');await pause(660,1280);
    await printTo(text,'cd TEMP');await pause(520,920);text.append('\nC:\\FOS\\TEMP>');
    await printTo(text,'dir');text.append('\nФайлов: 0');main.scrollTop=main.scrollHeight;
    await pause(1250,1970)
   }
   return finish()
  }
  // Everything below lives in the visitor's private window. Never modify real notes,
  // send messages or inspect files selected by the user.
  async function otherActivity(){
   const site=source.dataset.site||'Site 25',id=code||site;
   const labels=source.dataset.labels.split('|').filter(Boolean);
   const fields=[...sheet.querySelectorAll('#sheet1 dt')].map(e=>[e.textContent.trim(),e.nextElementSibling.textContent.trim()]);
   const pages=[...sheet.querySelectorAll('#sections .sheet')];
   const attachments=[...sheet.querySelectorAll('.exhibits>*')].map(e=>e.dataset.name).filter(Boolean);
   const reading=async lines=>{
    main.className='reading';const paper=piece('p',main);
    for(const text of lines)piece('div',paper,'',text);
    await go(paper,.28,.23);await pause(710,1380);
    main.scrollTop=main.scrollHeight;await go(main,.59,.63);await pause(1130,1960)
   };
   const rows=async(items,icon='doc',n=Math.floor(Math.random()*items.length))=>{
    const list=items.map(s=>line(s,icon));await pause(330,820);
    await inspect(list[n]);return n
   };
   const type=async (label,word)=>{
    const field=piece('div',main,'query',label);
    await go(field);await pause(190,490);await printTo(field,word);await pause(570,1030);return field
   };
   const scan=async (n)=>{
    show(labels[n]||name,name);
    const para=pages[n]?.querySelectorAll('p')||[];
    const extract=[...para].map(p=>p.textContent.trim()).filter(Boolean);
    await reading(extract.length?[pick(extract).slice(0,390)]:[name,dept,record.position||'',id]);
   };
   const short=name.trim().split(/\s+/).at(-1);
   const stamp=by('clock').textContent.trim();
   if(task==='urgent'){
    show('ВАЖНО!! — Блокнот','Только чтение');toolIcon('noteIcon');
    await reading(['О ГОСПОДИ, У НАС Д КЛАСС НА СТАНОК НАМОТАЛО.','Я НЕ МОГУ НАПИСАТЬ НА ПЕЙДЖЕР, НАДЕЮСЬ ЭТО КТО-ТО УВИДИТ!!']);
    await pause(730,1490);show('Пейджер','Исходящие');toolIcon('mail16');
    await type('Кому:  ',pick(['СБ','Дежурный','Медпункт']));line('Нет связи','pc');await pause(940,1830)
   }else if(task==='mirrorText'||task==='eraseCode'||task==='paper'){
    show('Безымянный — Блокнот','Изменён');toolIcon('noteIcon');main.className='visitNote';
    piece('div',main,'visitMenu','Файл     Правка     Поиск     Справка');
    const page=piece('div',main,'visitPaper'),txt=piece('span',page,'visitText');
    piece('i',page,'visitCaret');cursor.classList.add('writing');await go(page,.26,.23);
    const word=task==='mirrorText'?pick(['Я один','Чей?','Зачем','Кто здесь','Это я?']):task==='eraseCode'?id:pick(['Перезвони','Я ещё здесь','Уже поздно?','Чья смена?','Ты тоже видишь?','Уходи','Здесь тихо','Где все?']);
    await printTo(txt,word);await pause(1160,1780);
    if(task==='mirrorText'){await printTo(txt,'\n'+[...word].reverse().join(''));await pause(1460,2000)}
    else if(task==='eraseCode'){await eraseLetters(txt,word.length);await printTo(txt,short+'?');await pause(700,1730)}
    else{await go(page,.59,.49);await pause(430,970);await eraseLetters(txt,word.length)}
   }else if(task==='spool'||task==='queue'){
    const doc=pick(labels);
    if(task==='spool'){
     show('Печать',name);await rows([doc,'Все страницы','Выделенный фрагмент'],'doc',0);
     await inspect(line('Печать','pc'))
    }
    show('Очередь печати','Принтер 01');toolIcon('pc');
    const row=line(doc+'   —   ожидает','doc');line(name,'doc');await inspect(row);
    const action=pick(['Приостановить','Отменить печать']);
    await inspect(line(action,'pc'));row.classList.remove('on');row.textContent=action==='Приостановить'?'Приостановлено':'Удаление…';
    await pause(860,1650);if(action!=='Приостановить'){row.remove();await pause(620,880)}
   }else if(task==='disk'){
    show('Безымянный — Paint','Готово');
    const dos=line('DOOM','dos');await inspect(dos);
    show('DOOM (1993) — Paint','Автоигра');toolIcon('dos');
    main.className='visitGame';
    const player=document.createElement('iframe');
    player.tabIndex=-1;player.title='Автоигра';player.src='play26.html?v=26';
    player.onload=()=>{
     if(!player.isConnected||signal.aborted||job.departing)return;
     player.contentWindow.postMessage({type:'boot',files:'shareware',auto:true,visitor:true},location.origin)
    };
    main.append(player);
    job.cleanup=()=>{player.onload=null;player.remove()};
    await go(main,.54,.67);await pause(2250,3400);
    for(let i=0;i<8;i++){
     await go(main,rand(.29,.72),rand(.29,.56),rand(190,490));await pause(650,1380)
    }
   }else if(task==='dirWalk'||task==='checksum'){
    show('Командная строка FOS',task==='disk'?'Дисковод A:':site);toolIcon('dos');main.className='reading readout';
    const prompt=piece('p',main,'','C:\\FOS>');await go(main,.31,.2);
    const cmd=async(command,out)=>{await printTo(prompt,command);await pause(380,690);prompt.append('\n'+out+'\n');main.scrollTop=main.scrollHeight;await pause(930,1490)};
    if(task==='dirWalk'){await cmd('cd ..','C:\\>');await cmd('tree /a','+---FOS\n+---PERSONAL\n|   +---PHOTO\n|   +---TEMP\n\\---BACKUP');await cmd('dir BACKUP','Доступ запрещён.')}
    else{await cmd('verify on','C:\\FOS>');await cmd('fc LIST.TXT LIST.BAK','Сравнение файлов LIST.TXT и LIST.BAK\n***** LIST.TXT\n'+name+'\n***** LIST.BAK\n*****')}
   }else if(task==='contact'||task==='radio'){
    show(task==='radio'?'Журнал связи':'Адресная книга',site);toolIcon('mail16');
    if(task==='radio'){
     const n=await rows(['Пост 01','Пост 02','Дежурная часть'],'pc');
     show(['Пост 01','Пост 02','Дежурная часть'][n],'Последний сеанс');
     await reading([stamp,'Вызов…','Нет ответа.'])
    }else{
     await rows(records.map(e=>e.person),'doc',records.indexOf(record));show(name,dept);
     await inspect(line('Создать сообщение','mail16'));
     show('Новое сообщение','Черновики');line(name,'doc');
     await type('Тема:  ',pick(['Где вы?','Смена','Срочно','Вчера']));await go(main,.42,.71);await pause(800,1550)
    }
   }else if(task==='times'||task==='ledger'){
    show('Журнал доступа',site);const i=await rows(task==='times'?['За сегодня','За неделю','За месяц']:['Вход','Выход','Отказ'],'folder');
    show('Журнал доступа',stamp);const n=await rows(records.map(r=>r.person),'doc');
    const r=records[n];show(r.person,site);await reading([r.code||r.dept,task==='times'?['За сегодня','За неделю','За месяц'][i]:['Вход','Выход','Отказ'][i],'Последняя запись',stamp])
   }else if(task==='shred'||task==='clipbook'){
    show(task==='shred'?'Корзина':'Просмотр буфера обмена','Сеанс СБ-04');
    if(task==='shred'){
     await rows(['Черновик.txt','Список.bak','Новый документ.txt']);
     await inspect(line('Восстановить','folder'));await pause(650,1200);footer.textContent='Исходная папка не найдена';await pause(990,1440)
    }else{
     await reading([short,id]);await inspect(line('Вставить в блокнот','noteIcon'));show('Безымянный — Блокнот','Стр. 1');
     toolIcon('noteIcon');await reading([short,id,'','?'])
    }
   }else if(task==='surname'||task==='fileFind'||task==='index'){
    const term=task==='index'?name.charAt(0):task==='surname'?short:pick(labels);
    show(task==='fileFind'?'Поиск файлов':'Управление персоналом','Найти');toolIcon('folder');
    await type('Найти:  ',term.slice(0,24));
    if(task==='fileFind'){await inspect(line(term+'.txt','doc'));await scan(labels.indexOf(term))}
    else{
     const found=records.filter(r=>r.person.includes(term));footer.textContent='Найдено: '+found.length;
     await rows(found.map(r=>r.person),'doc',found.indexOf(record));await detail()
    }
   }else if(task==='recent'||task==='path'||task==='archive'){
    show(task==='recent'?'Документы':'Проводник','C:\\FOS');toolIcon('folder');
    if(task==='path')for(const dir of ['PERSONAL',site,dept]){await inspect(line(dir,'folder'));show(dir,'Папка')}
    if(task==='archive'){await inspect(line('Архив','folder'));show('Архив',site)}
    await rows(records.map(r=>r.person),'folder',records.indexOf(record));
    show(name,dept);const n=await rows(labels);await scan(n)
   }else if(task==='labels'||task==='count'){
    show(name,'Свойства');const list=task==='count'?attachments:labels;
    await inspect(line(task==='count'?'Вложения':'Разделы','folder'));
    show(name,'Объектов: '+list.length);
    if(list.length){
     const n=await rows(list);
     if(task==='labels')await scan(n);
     else{await go(footer);await pause(790,1210)}
    }else await reading(['Папка пуста.'])
   }else if(task==='tabRead'){
    show(name,'Карточка сотрудника');
    if(fields.length){const n=await rows(fields.map(f=>f[0]),'doc');show(fields[n][0],name);await reading([fields[n][1]])}
    else await detail()
   }else{
    show(name,dept);const n=await rows(labels);await scan(n);
    if(labels.length>1){await go(footer);await scan((n+1)%labels.length)}
   }
   return finish()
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
  await pause(370,790);
  if(task==='look'){
   await lookAround();await go(observer,.52,.45);await pause(1480,2530);
   await go(observer,.51,.51,230);await pause(1050,1870);return finish()
  }
  await go(job.origin,rand(.37,.59),rand(.36,.58));job.origin.classList.add('otherSelected');await pause(210,430);
  if(job.origin.closest('#bar'))job.origin.classList.remove('otherSelected');
  if(app==='note')return writeNote();
  if(app==='paint')return drawNote();
  if(extra.includes(task))return otherActivity();
  if(['calendar','findName','inbox','rename','compare','terminal'].includes(task))return explore();
  if(task==='hesitate'){
   await pause(1450,2350);await go(blackFile,.48,.84,310);await pause(800,1370);
   await go(key);await pause(730,1080);await go(blackFile);await pause(910,1355);return finish()
  }
  if(task==='cctv'){
   show('Архив наблюдения','СБ-04    /    03:17:42');
   const recording=line('CAM 02     ПЛОЩАДЬ','snapshot');
   await pause(560,870);await inspect(recording);
   show('CAM 02    /    ПЛОЩАДЬ','03:17:42    ▷');
   main.className='cameraReplay';
   const movie=document.createElement('video');movie.muted=true;movie.playsInline=true;
   movie.src=cam.src;movie.poster=cam.poster;
   main.append(movie);job.cleanup=()=>{movie.pause();movie.removeAttribute('src');movie.load()};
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
   function follow(){if(!dragging||signal.aborted||job.departing)return;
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
 }
 const obs=new MutationObserver(refresh);
 obs.observe(workspace,{childList:true,attributes:true,subtree:true,attributeFilter:['hidden']});
 for(const node of [menu,box])obs.observe(node,{attributes:true,attributeFilter:['hidden','open']});
 document.addEventListener('visibilitychange',refresh);
 addEventListener('resize',()=>{stop();refresh()});
 return {refresh,visit};
})();
new MutationObserver(()=>{
 visitor.refresh()
}).observe(document.body,{attributes:true,attributeFilter:['data-phase']});


// A single horizontal displacement per TV line, applied AFTER composing the picture and lettering.
const syncPicture=(()=>{
 const map=by('lineNoise'),width=by('trackingWidth'),patterns=[];
 let last='',target=null;
 function prepare(){
  const strip=document.createElement('canvas');strip.width=2;strip.height=288;
  const g=strip.getContext('2d');
  for(let n=0;n<12;n++){
   for(let y=0;y<288;){
    const band=(y+288-23*n)%288<5;
    const dx=band?(.86-n%2*1.6):.36*Math.sin(y*.35+n*2.7)+.5*(Math.random()-.5);
    g.fillStyle='rgb('+Math.round(128+dx*125)+',128,128)';
    const h=1+Math.floor(Math.random()*2);
    g.fillRect(0,y,2,h);y+=h;
   }
   patterns.push(strip.toDataURL());
  }
 }
 return function(t,amount=0){
  if(slow||document.hidden)return;
  const surface=phase==='reel'?by('tapePicture'):film;
  const step=Math.floor(t*18),burst=Math.max(0,Math.min(1,amount)),key=phase+':'+step+':'+Math.round(burst*6);
  if(last===key&&target===surface)return;
  last=key;
  if(!handheld&&!patterns.length)prepare();
  if(target!==surface){target?.classList.remove('tracking');target=surface;target.classList.add('tracking')}
  const strength=Math.min(innerWidth,1250)*.023*burst;
  if(handheld){
   surface.style.setProperty('--slip',Math.round((step%2?1:-1)*strength*.55)+'px');
  }else{
   map.setAttribute('href',patterns[step%patterns.length]);
   width.setAttribute('scale',(2.4+strength).toFixed(2));
  }
  surface.style.setProperty('--gain',(1-[0,.026,.008,.012,.034,.01][step%6]-burst*.125).toFixed(3));
 }
})();
