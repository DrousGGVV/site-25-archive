'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], by=id=>document.getElementById(id);
const login=by('login'),cmd=by('console'),menu=by('menu'),desk=by('desktop'),bar=by('bar'),film=by('film'),doc=by('case'),pin=by('pin'),box=by('box'),terminal=by('terminal'),initial=terminal.textContent;
let phase='preflight',drag=null,raf=0;
function focusWindow(w){
 w.hidden=false;
 for(const x of [login,cmd]){
 x.classList.toggle('active',w===x);x.style.zIndex=x===w?4:2;
 $('[data-win="'+x.id+'"]').classList.toggle('pressed',x===w);
 }
}
function hide(w,close=false){
 fold(w,false,close);
 w.hidden=true;if(close)$('[data-win="'+w.id+'"]').hidden=true;
 const other=w===cmd?login:cmd;if(!other.hidden)focusWindow(other);
 else all('.task').forEach(t=>t.classList.remove('pressed'));
}
function openWin(w){const restore=w.hidden;$('[data-win="'+w.id+'"]').hidden=false;focusWindow(w);if(restore)fold(w,true)}
function reset(){
 cmd.classList.remove('max');for(let x of [cmd,login]){x.removeAttribute('style');openWin(x)}
 pin.value='5595';terminal.textContent=initial;terminal.scrollTop=0;menu.hidden=true;
}
function notice(c,m){
 by('caption').textContent=c;by('msg').innerHTML=m;box.showModal();
}
function tick(){let now=new Date();by('clock').textContent=now.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});by('clock').title=now.toLocaleDateString('ru-RU')}
tick();setInterval(tick,10000);
for(const w of [cmd,login]){
 w.addEventListener('pointerdown',()=>focusWindow(w));
 w.querySelector('.close').onclick=()=>hide(w,true);
 const h=w.querySelector('header');
 h.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0||w.classList.contains('max'))return;
 const r=w.getBoundingClientRect();halt(w);drag={w,x:e.clientX-r.left,y:e.clientY-r.top,last:e.timeStamp,mx:e.clientX,my:e.clientY,vx:0,vy:0};h.setPointerCapture(e.pointerId);
 };
 h.onpointermove=e=>{
 if(!drag||drag.w!==w)return;
 const area=desk.getBoundingClientRect(),r=w.getBoundingClientRect(),scale=area.width/desk.offsetWidth;
 const dt=Math.max(9,e.timeStamp-drag.last);
 drag.vx=.55*drag.vx+.45*(e.clientX-drag.mx)/dt;
 drag.vy=.55*drag.vy+.45*(e.clientY-drag.my)/dt;
 if(!slow&&Math.hypot(e.clientX-drag.mx,e.clientY-drag.my)>6&&e.timeStamp-(drag.ghost||0)>43){wire(r);drag.ghost=e.timeStamp}
 drag.last=e.timeStamp;drag.mx=e.clientX;drag.my=e.clientY;
 w.style.transform='none';w.style.translate='none';
 w.style.left=Math.max(0,Math.min(area.width-r.width,e.clientX-drag.x))/scale+'px';
 w.style.top=Math.max(0,Math.min(area.height-r.height,e.clientY-drag.y))/scale+'px';
 };
 h.onlostpointercapture=e=>{if(drag&&drag.w===w&&e.timeStamp-drag.last<70)glide(w,drag);drag=null};
}
function center(){for(let w of [cmd,login])for(let s of ['left','top','transform','translate'])w.style.removeProperty(s)}
addEventListener('resize',()=>{if(phase==='entry')center()});
$('.bmin').onclick=()=>hide(cmd);
$('.bmax').onclick=()=>{const r=cmd.getBoundingClientRect();cmd.style.left=cmd.style.top='';cmd.classList.toggle('max');grow(cmd,r)};
$('#console header').ondblclick=e=>{if(!e.target.closest('button'))$('.bmax').click()};
all('.scroll button').forEach((b,i)=>b.onclick=()=>terminal.scrollBy(0,i?40:-40));
all('.task').forEach(b=>b.onclick=()=>{const w=by(b.dataset.win);if(!w.hidden&&w.classList.contains('active'))hide(w);else openWin(w)});
$('#cancel').onclick=()=>{pin.value='5595';hide(login)};
const output=by('sound'),cam=by('cam'),feed=by('feed'),stamp=by('stamp');
function dock(){by('tray').insertBefore(output,by('expand'))}
dock();
new MutationObserver(()=>by('start').setAttribute('aria-expanded',String(!menu.hidden))).observe(menu,{attributes:true,attributeFilter:['hidden']});
$('#start').onclick=()=>{menu.hidden=!menu.hidden};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu,#start'))menu.hidden=true});
menu.onclick=()=>menu.hidden=true;
all('[data-open]').forEach(b=>b.onclick=()=>openWin(by(b.dataset.open)));
$('#reset').onclick=()=>{reset();center();intro()};
$('#help').onclick=()=>notice('Вход в архив','Терминал SITE-25 / SB-04<br>Код доступа &nbsp; <b>5595</b>');
$('#about').onclick=()=>notice('О программе','<b>FOS 13.6</b><br>Site 25, архив Фонда SCP<br><br>Художественная имитация терминала. Вход не требует личных данных.<br><br>ОС Фонда из <a href="https://scp-wiki.wikidot.com/scp-2242" target="_blank" rel="noopener">SCP-2242</a>, Dillinger PhD. <a href="https://scp-wiki.wikidot.com/glossary-of-terms" target="_blank" rel="noopener">SCiPNET</a> — сеть Фонда.<br><br><a href="https://commons.wikimedia.org/wiki/File:SCP_Foundation_logo.svg" target="_blank" rel="noopener">Логотип SCP</a> — ZiYueCommentary, TilmannR. Цвет инвертирован. <a href="https://commons.wikimedia.org/wiki/File:SCP_Foundation_(emblem).svg" target="_blank" rel="noopener">Эмблема</a> — far2, Aelanna и участники Wikimedia Commons. <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>.<br>Звуки: ArtificiallyInspired, VoiceBosch, Universfield, SoundEffectsFactory, Sanderboah, Helamangile, Freesound Community.<br><br><a href="credits17.html" target="_blank" rel="noopener">Кинохроника и материалы кассеты</a>');
$('dialog .close').onclick=()=>box.close();
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('Полноэкранный режим','В этом браузере можно открыть файл в отдельном окне и нажать F11.')}}
$('#expand').onclick=$('#fs2').onclick=fullscreen;
document.addEventListener('fullscreenchange',()=>{$('#fs2').textContent=$('#expand').title=document.fullscreenElement?'В окне':'Во весь экран'});
pin.oninput=()=>pin.value=pin.value.replace(/[^0-9]/g,'').slice(0,4);
pin.onfocus=()=>pin.select();

const wall=by('wall'),look=by('look'),eye=by('eyes'),decision=by('decision'),haunt=by('haunt'),yes=by('yes'),rail=by('rail'),tape=by('tape'),tc=tape.getContext('2d'),meter=by('meter');
let slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=n=>Math.min(1,Math.max(0,n)),curve=x=>clamp(x)**2*(3-2*clamp(x)),ease=(t,a,b)=>curve((t-a)/(b-a));
const easeOut='steps(4)';
const setPhase=s=>{phase=s;document.body.dataset.phase=s};
const still=w=>w.getAnimations().forEach(a=>a.cancel());
function halt(w){still(w)}
function intro(){
 if(slow)return;
 for(const [w,dir] of [[cmd,-1],[login,1]]){
 w.animate([{opacity:.38,transform:'translate('+dir*26+'px,9px)'},{opacity:1,transform:'translate(0px,0px)'}],{duration:120,delay:dir<0?0:80,easing:'steps(2)',fill:'backwards',composite:'add'})}
}
function grow(w,r){
 if(!r.width||!r.height||slow)return;
 const q=w.getBoundingClientRect();if(!q.width)return;
 const dx=(r.left+r.width/2)-(q.left+q.width/2),dy=(r.top+r.height/2)-(q.top+q.height/2);
 w.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+r.width/q.width+','+r.height/q.height+')'},{transform:'none'}],{duration:280,easing:easeOut,composite:'add'});
}
function wire(r,dest){
 if(slow)return;
 const el=document.createElement('div');el.className='wire';
 const rect=v=>({top:v.top+'px',left:v.left+'px',width:v.width+'px',height:v.height+'px'});
 document.body.append(el);
 const anim=el.animate([{...rect(r),opacity:.65},{...rect(dest||r),opacity:0}],{duration:dest?320:205,easing:'steps(4)'});
 anim.onfinish=()=>el.remove();
}
function fold(w,restore,close){
 if(slow)return;
 const link=$('[data-win="'+w.id+'"]'),r=link.getBoundingClientRect();
 if(restore)grow(w,r);else wire(w.getBoundingClientRect(),r);
}
function glide(w,info){
 if(slow||phase!=='entry'||Math.hypot(info.vx,info.vy)<.12)return;
 const rect=w.getBoundingClientRect(),area=desk.getBoundingClientRect(),k=area.width/desk.offsetWidth;
 const dx=Math.min(area.right-rect.right,Math.max(-rect.left,Math.min(61,Math.max(-61,info.vx*40))))/k;
 const dy=Math.min(area.bottom-rect.bottom,Math.max(-rect.top,Math.min(61,Math.max(-61,info.vy*40))))/k;
 w.style.left=w.offsetLeft+dx+'px';w.style.top=w.offsetTop+dy+'px';
 w.animate([{transform:'translate('+(-dx)+'px,'+(-dy)+'px)'},{transform:'none'}],{duration:200,easing:'steps(6)'});
}
function movement(e){
 if(slow||e.pointerType==='touch')return;
 const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
 if(phase==='entry'){
 wall.style.setProperty('--mx',Math.round(x*5)*4+'px');wall.style.setProperty('--my',Math.round(y*5)*3+'px');

 }else if(phase==='question'){
 eye.style.setProperty('--gx',Math.round(x*5)*3+'px');eye.style.setProperty('--gy',Math.round(y*5)*2+'px');
 }
}
addEventListener('pointermove',movement,{passive:true});
const displayNotice=by('displayNotice'),lessMotion=by('lessMotion');
try{slow=slow||localStorage.getItem('fos25:reduce')==='1'}catch{}
lessMotion.checked=slow;
displayNotice.oncancel=e=>e.preventDefault();
displayNotice.showModal();
function enterArchive(skip){
 if(phase!=='preflight'||displayNotice.classList.contains('closing'))return;
 slow=lessMotion.checked;
 try{localStorage.setItem('fos25:reduce',slow?'1':'0')}catch{}
 document.body.classList.toggle('quietDisplay',slow);
 displayNotice.classList.add('closing');
 if(skip)fx.unlock();
 const enter=()=>{
  displayNotice.close();setPhase('entry');
  if(skip)by('skipIntro').click();else intro()
 };
 if(slow)enter();else setTimeout(enter,280)
}
by('noticeSkip').onclick=()=>enterArchive(true);
by('noticeContinue').onclick=()=>enterArchive(false);
document.addEventListener('visibilitychange',()=>{lastFrame=performance.now()});
let windows=[],lastFrame=0,time=0,st=0,drawn=-1,previousTick=-1;
const answer=by('answer');
const icon=type=>'<svg class="ico" aria-hidden="true"><use href="#'+type+'"/></svg>';
function listing(head,rows){
 return '<div class="gridview"><table><thead><tr>'+head.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(a=>'<td>'+a+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const twoPortraits='<div class="negatives"><figure><img src="media/sanchez.png" alt=""><figcaption>Снимок 01</figcaption></figure><figure><img src="media/roznitsky.png" alt=""><figcaption>Снимок 02</figcaption></figure></div>';
const stairCamera='<video class="stairFeed" muted playsinline loop preload="auto" poster="media/lab17.jpg" src="media/unit17.mp4"></video>';
const fieldMonitor='<div class="auxFeed">'+stairCamera+'<b>СБ-04　 /　 КАМ. 01</b><time></time></div>';
const labMonitor='<div class="auxFeed"><img src="media/lab17.jpg" alt=""><b>КАМ. 03　 ЛАБОРАТОРИЯ</b><time></time></div>';
const report='<div class="memo"><b>ИНЦИДЕНТ 480-1-А</b><hr>УВС-727　 /　 Служба безопасности<br><br>К материалам расследования приобщены записи с камер наблюдения.<br><br>Приложение 1. Видеозапись<br>Приложение 2. Фототаблица</div>';
const secondScreen='<div class="remoteScreen"><div class="remoteFiles">'+icon('pc')+'Сеть'+icon('folder')+'Архив</div><div class="remoteStation"><strong>'+icon('pc')+' CAM 02 — Площадь</strong><canvas width="416" height="234"></canvas></div><div class="remoteReport"><strong>'+icon('doc')+' 480-1-А</strong>'+twoPortraits+'</div><div class="miniBar">▣　Пуск　　　▤　CAM 02 <time></time></div><i></i></div>';
function buildWindows(){
 const menuRow='<div class="menus"><u>Ф</u>айл　 <u>П</u>равка　 <u>В</u>ид　 <u>С</u>правка</div>';
 const pc=icon('pc'),folder=icon('folder'),sheet=icon('doc');
 const task='<div class="load"><div></div></div>';
 const details=listing(['Имя','Размер','Тип'],[['Личные дела','', 'Папка'],['Видеозаписи','','Папка'],['INDEX.DAT','140 КБ','Файл данных'],['ACCESS.LOG','23 КБ','Журнал']].map((r,i)=>[(i<2?folder:sheet)+r[0],...r.slice(1)]));
 const files=listing(['Камера','Запись','Время'],[['CAM 01','СБ-04','03:17:39'],['CAM 02','Площадь','03:17:40'],['CAM 03','Лаборатория','03:17:40'],['CAM 04','Лифт','03:17:40']]);
 const xfer='<div class="transfer">'+folder+'<span>·······</span>'+sheet+'<span>·······</span>'+pc+'</div>';
 const channel='<div class="inputPanel"><div>Линейный вход</div><canvas class="levelGraph" width="266" height="45"></canvas><div class="inputTicks"><span>−48</span><span>−36</span><span>−24</span><span>−12</span><span>0 дБ</span></div></div>';
 // time, title, icon, width, desktop and narrow-screen positions, client content
 const jobs=[
 [.62,'Архив Фонда','folder',417,.045,.086,.04,.05,menuRow+'<div class="path">Адрес <span>'+folder+'SCiPNET&#92;archive</span></div>'+details+'<div class="status">Объектов: 4</div>'],
 [1.32,'Звук — СБ-04','pc',308,.92,.17,.94,.33,menuRow+channel+'<div class="status">Канал 02　　Средний / пик</div>'],
 [1.99,'Служба каталогов','dos',453,.11,.84,.16,.89,'<pre>FOS 13.6  [sb-04]\n\nКаталог: /archive\n\n   23 408   ACCESS.LOG\n  143 122   INDEX.DAT\n\nСчитано 166 530 байт.</pre>'],
 [2.15,'Видеозапись — СБ-04','pc',358,.97,.04,.94,.06,fieldMonitor],
 [2.43,'Фототаблица — 480-1-А','snapshot',363,.04,.22,.07,.51,menuRow+twoPortraits+'<div class="status">2 файла　　Только чтение</div>'],
 [2.76,'SCiPNET — SB-04','dos',330,.18,.94,.43,.98,'<img src="media/console-scp.png" alt="" class="terminalCapture">'],
 [2.98,'Отчёт — 480-1-А.txt','doc',392,.62,.86,.96,.80,menuRow+report],
 [3.25,'Архив видеозаписей','folder',352,.48,.04,.02,.025,menuRow+files],
 [3.49,'Контроль сигнала','pc',279,.015,.83,.09,.16,'<div class="scopeBox"><canvas class="signalGraph" width="292" height="110"></canvas></div><div class="status">CAM 02　　 Звук</div>'],
 [3.72,'Видеосервер — канал 03','pc',456,.90,.48,.74,.39,'<div class="switchMonitor">'+labMonitor+secondScreen+'</div><div class="status linkStatus">Камера 03　　Лаборатория</div>'],
 [4.23,'Копирование','folder',315,.29,.715,.07,.94,xfer+'<div class="transferText">Копирование «480-1-А»'+task+'</div>'],
 [4.48,'Журнал соединений','doc',368,.15,.07,.17,.025,listing(['Время','Узел','Событие'],[['03:17:40','СБ-04','Сеанс открыт'],['03:17:41','СБ-02','Подключён экран']])],
 [5.09,'Видеонаблюдение — CAM 02','pc',592,.50,.48,.5,.5,'<div class="preview"><canvas width="704" height="396"></canvas><b>CAM 02</b></div>']
 ];
 previousTick=-1;
 for(const [at,title,type,width,x,y,xs,ys,contents] of jobs){
  if(slow&&![.62,2.15,2.43,2.98,3.72,5.09].includes(at))continue;
  const w=document.createElement('section'),index=windows.length;
  w.className='win spawned';w.hidden=true;w.setAttribute('aria-hidden','true');
  w.style.cssText='--x:'+x+';--y:'+y+';--xs:'+xs+';--ys:'+ys+';width:'+width+'px;z-index:'+(10+index);
  w.innerHTML='<header class="title">'+icon(type)+'<strong>'+title+'</strong><span class="bmin"></span><span class="bmax"></span><span class="close"></span></header>'+contents;
  desk.append(w);
  const tab=document.createElement('div');tab.hidden=true;tab.className='task tempTask';tab.setAttribute('aria-hidden','true');
  tab.innerHTML=icon(type)+'<span>'+title+'</span>';by('tray').before(tab);
  windows.push({w,tab,at,unit:w.querySelector('.stairFeed'),screen:w.querySelector('.switchMonitor'),clock:w.querySelector('time'),load:w.querySelector('.load div'),preview:w.querySelector('.preview canvas'),scope:w.querySelector('.signalGraph'),level:w.querySelector('.levelGraph')});
 }
}
function flight(t){
 const tick=Math.floor(t*48);
 if(tick===previousTick)return;
 previousTick=tick;
 const text=initial+'****'+(t>.48?'\n\nsb-04> open archive':'')+(t>1.17?'\nSCiPNET   /archive':'');
 if(terminal.textContent!==text){terminal.textContent=text;terminal.scrollTop=terminal.scrollHeight}
 meter.firstChild.style.transform='scaleX('+Math.min(1,Math.floor(t*10)/14)+')';
 by('driveLED').classList.toggle('busy',!slow&&t<5.12&&Math.floor(t*13)%3!==1);
 for(const {w,tab,at,load,preview,scope,level,unit,screen,clock} of windows){
  if(t<at)break;
  if(w.hidden){
   for(const p of desk.querySelectorAll('.active'))p.classList.remove('active');
   for(const p of bar.querySelectorAll('.pressed'))p.classList.remove('pressed');
   w.hidden=tab.hidden=false;w.classList.add('active');tab.classList.add('pressed');
   if(unit&&!slow)unit.play().catch(()=>{});
   if((screen||preview)&&!slow&&cam.paused){cam.currentTime=0;cam.play().catch(()=>{})}
  }
  if(clock)clock.textContent='03:17:'+Math.floor(37+t);
  if(screen){
   if(t>=4.07&&!screen.classList.contains('redirected')){
    screen.classList.add('redirected');
    screen.nextElementSibling.textContent='Видеовыход　　СБ-02 / Экран 2';
   }
   if(t>=4.07&&cam.readyState>=2){
    const c=screen.querySelector('canvas');c.getContext('2d').drawImage(cam,0,0,c.width,c.height)
   }
  }
  if(load)load.style.transform='scaleX('+Math.min(1,Math.floor((t-at)*(at>4?39:9))/15)+')';
  if(!slow&&(scope||level))fx.draw(scope||level,!!scope);
  if(preview&&cam.readyState>=2)preview.getContext('2d').drawImage(cam,0,0,preview.width,preview.height)
 }
}
function clearEntry(){
 by('driveLED').classList.remove('busy');
 for(const {w,tab,unit} of windows){unit?.pause();w.remove();tab.remove()}
 windows=[];
 for(const w of [wall,bar,cmd,login])w.removeAttribute('style');
 meter.hidden=true;login.classList.remove('wait');
 desk.inert=bar.inert=false;
 for(const b of bar.querySelectorAll('button'))b.inert=false
}

const fx=(()=>{
 const AC=window.AudioContext||window.webkitAudioContext;
 let ac,master,analyser,trace,zero=0,muted=false,serial=0,audioClock=false;
 const bank={},playing=new Set(),control=by('sound');
 try{ac=new AC({latencyHint:'interactive'});master=ac.createGain();master.gain.value=.81;master.connect(ac.destination);analyser=ac.createAnalyser();analyser.fftSize=1024;trace=new Float32Array(analyser.fftSize);master.connect(analyser)}catch{}
 async function load(key){
  if(!ac)return;
  try{
   const r=await fetch('media/'+key+'.wav?v=11');
   if(r.ok)bank[key]=await ac.decodeAudioData(await r.arrayBuffer())
  }catch{}
 }
 const ready=Promise.all(['boot','crt','relay'].map(load));
 ready.then(()=>Promise.all(['switch','contact','read','refuse','error','seek','seekAlt','deckIn','deckOut','detent','shuttle'].map(load)));
 function draw(canvas,scope=false){
  if(!canvas||!analyser)return;
  const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  analyser.getFloatTimeDomainData(trace);
  c.fillStyle='#06120c';c.fillRect(0,0,W,H);
  if(scope){
   c.fillStyle='#12371f';
   for(let i=0;i<W;i+=16)c.fillRect(i,0,1,H);
   for(let i=0;i<H;i+=14)c.fillRect(0,i,W,1);
   c.beginPath();c.strokeStyle='#7ef796';c.lineWidth=1.35;
   for(let x=0;x<W;x++){let v=trace[Math.floor(x*trace.length/W)];c.lineTo(x,H*(.5-.46*Math.tanh(v*9)))}
   c.stroke();return
  }
  let sum=0,p=0;
  for(const a of trace){sum+=a*a;p=Math.max(p,Math.abs(a))}
  const db=v=>clamp((20*Math.log10(v+.000001)+48)/48);
  const levels=[db(Math.sqrt(sum/trace.length)),db(p)];
  const count=W>130?32:16,step=(W-8)/count;
  for(let j=0;j<2;j++)for(let i=0;i<count;i++){
   c.fillStyle=(i+1)/count>levels[j]?'#153d26':i<count*.69?'#59dd73':i<count*.9?'#eed155':'#e55037';
   c.fillRect(Math.floor(4+i*step),2+j*H/2,Math.floor(step)-1,Math.floor(H/2)-4)
  }
 }
 function unlock(){if(ac&&ac.state!=='running')return ac.resume().catch(()=>{})}
 function play(key,at,vol=1,loop=0,rate=1){
  if(!ac||!bank[key])return;
  const src=ac.createBufferSource(),g=ac.createGain();g.gain.value=vol;src.buffer=bank[key];src.playbackRate.value=rate;
  if(loop){src.loop=true;src.loopStart=loop;src.loopEnd=src.buffer.duration}
  src.connect(g).connect(master);const handle={src,g,key};playing.add(handle);
  src.onended=()=>{playing.delete(handle);src.disconnect();g.disconnect()};
  src.start(at??ac.currentTime);return g.gain
 }
 function kill(){
  serial++;audioClock=false;
  for(const {src,g} of playing){let a=g.gain,t=ac.currentTime;a.cancelScheduledValues(t);a.setValueAtTime(a.value,t);a.linearRampToValueAtTime(0,t+.009);src.stop(t+.012)}
  playing.clear()
 }
 function login(){
  const resume=unlock();kill();const s=serial;
  return Promise.race([Promise.all([ready,resume]),new Promise(r=>setTimeout(r,1600))]).then(()=>{
   if(s!==serial||!ac)return;
   zero=ac.currentTime+.025;audioClock=ac.state==='running';
   if(!audioClock)ac.resume().then(()=>{if(s===serial&&time<.4)audioClock=true}).catch(()=>{});
   play('boot',zero);play('relay',zero+10.568,1,2.77);
   const v=play('crt',zero,.89,.44);
   if(v){v.setValueAtTime(.9,zero+4);v.linearRampToValueAtTime(1.38,zero+5.88);v.setValueAtTime(.8,zero+8.38);v.linearRampToValueAtTime(0,zero+8.56);v.setValueAtTime(0,zero+9.24);v.linearRampToValueAtTime(.42,zero+9.55)}
  })
 }
 function cue(name){unlock();kill();if(name)play(name);if(ac)play('crt',ac.currentTime+({read:.76,refuse:3.76}[name]||0),name==='read'?.30:.20,.44)}
 function refresh(){control.setAttribute('aria-pressed',String(muted));control.title=muted?'Включить звук':'Выключить звук';control.setAttribute('aria-label',control.title)}
 control.onclick=()=>{unlock();muted=!muted;refresh();if(master)master.gain.setTargetAtTime(muted?0:.81,ac.currentTime,.008);if(!muted&&phase!=='reel'&&phase!=='answer')play('switch')}
 refresh();
 document.addEventListener('visibilitychange',()=>{if(!ac||!playing.size)return;if(document.hidden)ac.suspend().catch(()=>{});else unlock()});
 document.addEventListener('click',e=>{
  if(phase==='preflight'||phase==='answer'||!e.target.closest('button,a')||e.target.closest('#displayNotice,#sound,#yes,#no,#skipIntro,[data-case],#blackfile,#reel,#logoff,#logoffFile,.default'))return;
  unlock();play(e.target.closest('article')?'contact':'switch',undefined,.63);
 },true);
 function pulse(key,rate=1,vol=.5){
  if(!ac||!bank[key]||muted)return;
  unlock();play(key,undefined,vol,0,rate)
 }
 function readDisk(seconds){
  if(!ac||muted)return;
  const key=seconds>2.6?'seekAlt':'seek',buf=bank[key];
  if(!buf)return;
  const gain=play(key,undefined,.47,0,buf.duration/seconds);
  const job=[...playing].find(item=>item.g.gain===gain);
  return ()=>{if(job&&playing.has(job)){gain.setTargetAtTime(0,ac.currentTime,.009);job.src.stop(ac.currentTime+.04)}};
 }
 return {login,cue,kill,unlock,pulse,draw,readDisk,now:()=>audioClock&&ac.state==='running'?Math.max(0,ac.currentTime-zero):null};
})();


function begin(){
 time=0;const startSound=fx.login();
 for(const video of [cam,eye])if(video.networkState===0||video.error)video.load();
 setPhase('drift');menu.hidden=true;desk.inert=true;for(const b of bar.querySelectorAll('button'))if(b!==output)b.inert=true;if(document.activeElement)document.activeElement.blur();
 if(cmd.hidden){cmd.hidden=false;cmd.style.zIndex=2;$('#bar [data-win="console"]').hidden=false}
 focusWindow(login);drag=null;
 meter.hidden=false;login.classList.add('wait');
 still(cmd);still(login);buildWindows();
 time=0;startSound.then(()=>{if(phase==="drift"){lastFrame=performance.now();raf=requestAnimationFrame(run)}});
}
by('skipIntro').onclick=()=>{
 if(!['entry','drift','camera','eyes','question','answer'].includes(phase))return;
 cancelAnimationFrame(raf);clearEntry();hold=null;drag=null;yes.disabled=true;
 desk.hidden=wall.hidden=feed.hidden=look.hidden=true;
 chalk.clearRect(0,0,ink.width,ink.height);tc.clearRect(0,0,tape.width,tape.height);
 showWorkspace(true);
};
function camera(){
 document.body.append(output);desk.hidden=bar.hidden=wall.hidden=true;
 clearEntry();film.hidden=false;look.hidden=true;decision.hidden=true;yes.disabled=true;answer.hidden=true;
 doc.hidden=true;feed.hidden=false;if(cam.paused&&!slow)cam.play().catch(()=>{});
 setPhase('camera');drawn=-1;cameraFrame(0);
}
function cameraFrame(t){
 const frames=Math.floor((t+.87)*24);
 const s=(42+Math.floor(frames/24))%86400,zz=v=>String(v).padStart(2,'0');
 stamp.textContent=[(3+Math.floor((17+Math.floor(s/60))/60))%24,(17+Math.floor(s/60))%60,s%60,frames%24].map(zz).join(':');
 if(!slow&&phase==='camera')marks(t,.04)
}
function reveal(){
 look.hidden=false;eye.currentTime=0;
 if(slow)eye.currentTime=1.3;else eye.play().catch(()=>{eye.currentTime=1.3});
 tc.clearRect(0,0,tape.width,tape.height);
 gaze(0,-1);setPhase('eyes');st=time;
}
function ask(){
 by('no').disabled=true;
 setPhase('question');st=time;decision.hidden=false;document.title='Ты уверен?';
 if(slow)rail.style.visibility='hidden';
 if(!slow){
 by('question').animate([
 {opacity:0,transform:'translateX(-22%) scaleY(.1)',clipPath:'inset(5% 0 42%)'},
 {opacity:.85,transform:'translateX(7%) scaleY(.8)',clipPath:'inset(40% 0 4%)',offset:.19},
 {opacity:1,transform:'translateX(-4%) scaleY(1.13)',clipPath:'inset(0 0 0)',offset:.38},
 {opacity:.98,transform:'translateX(1%)',offset:.61},
 {opacity:1,transform:'none'}],{duration:240,easing:'steps(5)'});
 rail.animate([{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 -10% 0 -10%)'}],{delay:1780,duration:178,easing:'steps(4)',fill:'backwards'});
 }
}
function marks(t,burst){
 if(slow)return;
 const stamp=Math.floor(t*18);if(stamp===drawn)return;drawn=stamp;
 const W=Math.min(1700,innerWidth),H=innerHeight;
 if(tape.width!==W||tape.height!==H){tape.width=W;tape.height=H}
 tc.clearRect(0,0,W,H);
 const amp=burst+Math.pow(Math.max(0,Math.sin(t*4.3)),28)*.16;
 for(let j=0;j<Math.floor(6+amp*53);j++){
 tc.fillStyle='rgba(232,232,232,'+(.03+Math.random()*(amp*.32+.062))+')';
 tc.fillRect(Math.random()*W,Math.random()*H,W*.37*Math.random(),1+amp*Math.random()*2.2)}
}
function gaze(t,q){
 const lift=q<0?0:1;

 const raise=(innerHeight<430?.278:.222)*innerHeight;
 const zoom=1-(innerWidth<600?.23:.34)*lift;
 look.style.transform='translate(-50%,calc(-50% - '+(raise*lift)+'px)) scale('+zoom+')';
 look.style.opacity=(t<.04?.22:1)*(1-.11*lift);
}
// Stroke order for each capital. Every take uses a different pen angle and spacing.
const pen={
 Ё:[[8,0,3,-.2,0,.3,.2,5,.3,9.7,4,10,8.7,9.5],[.4,5.2,7.3,4.6],[2,-3,2.1,-2.3],[6,-3.1,6.1,-2.4]],
 Ш:[[.1,.2,.3,5,.4,10,4.6,9.7,8.6,9.2,8.7,4,8.5,-.4],[4.2,.3,4.2,5.1,4.5,9.6]],
 Ы:[[0,0,.2,9.8,4,10,5.9,8.5,5.8,6.2,4,5.1,0,5.2],[8.6,.1,8.6,5.3,9,10.2]],
 О:[[4,0,1.3,1,.1,4,0,6.6,1.3,9.3,4,10,7,9,8.5,6.3,8.1,3,6,.5,3,-.4]],
 Н:[[0,-.2,.3,5,0,10.4],[-.3,5,7.7,4.2],[8,0,7.5,5,8,10]],
 И:[[0,.1,.2,6,.3,10,4,5.3,7.9,0,8.1,5,8,10]],
 Й:[[0,0,.2,5.2,.5,10,3.8,5.5,7.8,0,7.9,6,8.2,10],[1.5,-3,3.4,-1.7,5,-1.8,7,-3.3]],
 У:[[0,.2,2.4,3.5,4.7,6],[8,-.4,4.6,6,.3,10.6]],
 М:[[-.2,10.2,.9,0,4.3,6,8.2,-.4,9,6,9.8,10.3]],
 Р:[[.4,10,0,.6,3,-.3,6,.1,7.8,1.5,7.7,3.7,5.6,5.3,0,6]],
 Т:[[-.7,.3,4,-.1,9,0],[4.4,.1,4,5.5,4.6,10.4]],
 Е:[[8,0,3,-.2,0,.3,.2,5,.3,9.7,4,10,8.7,9.5],[.4,5.2,7.3,4.6]],
 Д:[[-.6,12.1,-.4,10,9,9.7,9.4,12.3],[.4,9.7,2,6,2.7,.5,7,0,8.1,9.7]],
 Л:[[-.6,10.2,1.5,8.7,3.4,.6,7,0,7.7,4,8.5,10.2]],
 А:[[-.4,10.4,1.8,4,4,-.6,6.3,4.8,8.8,10.4],[.3,6.3,7.8,5.7]],
 Э:[[0,1.3,2.5,0,5.4,.3,7.7,2.6,8,6,6.4,9.2,3,10,0,9],[7.8,4.7,1.9,5.2]],
 Г:[[.2,10,.1,.5,4,-.2,8,0]],
 П:[[.3,10,0,.5,3.3,.1,7.7,0,8,5,7.9,10.3]],
 С:[[8,1.2,6,.1,3.5,0,1,1.8,0,4.5,.4,7.8,2.5,9.5,5.4,10,8.6,8.7]],
 Ь:[[0,-.3,.3,9.6,4,10,7.5,9.2,8,6.8,6.8,5.4,4.3,4.7,0,5.1]],
 Б:[[7.8,.1,.4,.4,0,5.8,.3,9.8,4.4,10,7,9.2,8.2,7.1,6.9,5.1,4,4.6,0,5.3]],
 В:[[.3,10,0,.5,4,-.1,7,.6,7.7,2.4,6,4.3,1.4,5,5,5.2,8,6.4,8.6,8.5,6.2,10,0,10]]
};
const warnings=['ТЫ УМРЁШЬ','НЕ ДЕЛАЙ ЭТОГО','ПЕРЕСТАНЬ','БУДЕТ БОЛЬНО','ОСТАНОВИСЬ'];
const ink=by('scrawl'),chalk=ink.getContext('2d');
let lastInk=-1;
function scribble(t){
 if(slow)t=t<1.418?.97:2.26;
 const frame=Math.floor(15*t),W=innerWidth,H=innerHeight;
 if(lastInk===frame)return;
 lastInk=frame;
 const dpi=Math.min(2,devicePixelRatio,1900/W);
 if(ink.width!==Math.round(W*dpi)||ink.height!==Math.round(H*dpi)){ink.width=Math.round(W*dpi);ink.height=Math.round(H*dpi)}
 const ctx=chalk;
 ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,W,H);
 ctx.strokeStyle='#fff';ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='transparent';
 function write(index,x,y,width,tilt,age,duration,seed,alpha=1){
  if(age<0||age>=duration)return;
  const phrase=warnings[index],unit=Math.min(W*width/(10.2*phrase.length),H*.0076);
  const a=age/duration,amount=clamp(Math.min(a/.215,(1-a)/.17))*phrase.length;
  let v=seed*2342677+1;function rnd(){v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296-.5}
  ctx.save();ctx.translate(W*x,H*y);ctx.rotate(tilt);ctx.scale(unit,unit);ctx.translate(-5.1*phrase.length,-5);
  for(let i=0;i<phrase.length;i++){
   const char=phrase[i],flicker=Math.sin(frame*4.11+i*13.4);
   const paths=pen[char];if(!paths)continue;
   ctx.save();ctx.translate(10.2*i+rnd()*.98,1.8*rnd()+.42*flicker);
   ctx.transform(.966+rnd()*.175,rnd()*.22,rnd()*.21-.05,1+rnd()*.28,0,0);
   const w=1.36+rnd()*.61;
   for(const path of paths){
    for(let n=0;n<2;n++){
     ctx.shadowBlur=0;
     ctx.lineWidth=n?.47:w;ctx.globalAlpha=(n?.58:1)*alpha;
     ctx.beginPath();
     for(let k=0;k<path.length;k+=2){
      const shake=Math.sin(i*9.7+frame*2+k)*.15;
      const X=path[k]+rnd()*(n?1.62:.69)+shake,Y=path[k+1]+rnd()*(n?1.75:.73)+shake;
      if(k===0)ctx.moveTo(X,Y);else if(k/path.length<=amount-i)ctx.lineTo(X,Y)
     }
     ctx.stroke()
    }
   }
   ctx.restore()
  }
  ctx.restore()
 }
 // Repeated takes change positions on cuts. Leave the confirmation controls clear.
 const phone=W/H<1.07,c=Math.floor(t/3.93),local=t-c*3.93;
 const slots=phone?[[.46,.118,.72,-.06],[.49,.846,.85,.047],[.69,.404,.46,-.08],[.34,.767,.52,-.088],[.48,.906,.7,.045]]:
 [[.235,.176,.34,-.099],[.748,.791,.36,.065],[.763,.183,.322,.11],[.158,.614,.224,-.15],[.405,.845,.37,-.06]];
 for(let j=0;j<7;j++){
  const start=[.12,.62,1.26,1.86,2.29,2.86,3.27][j],elapsed=local-start;
  if(elapsed<0)continue;
  const index=(j+2*c)%5;
  let [x,y,w,rot]=slots[(j+3*c)%5];
  if(t<1.418){
   if(j===0){x=.48;y=.166;w=phone?.81:.448}
   if(j===1){x=.52;y=.83;w=phone?.935:.594}
   if(j>1)continue
  }
  if(!phone&&j===1&&c===0&&t>=1.418)continue;
  if(!phone&&W<1120&&y>.5&&y<.8&&t>=1.418){w*=.76;x=x<.5?.123:.85}
  if(!phone&&H<505&&y>.5&&t>=1.418){y=.865;w*=.77}
  const life=[1.11,1.17,1.26,1.02,1.24,.96,.615][j];
  write(index,x,y,w,rot,elapsed,life,c*87+j+1);
  if(j===3||j===4||j===6){
   for(let r=1;r<4;r++)write(index,x+.019*r,y+(phone?-.022:.038)*r,w*(1-r*.05),rot-.021*r,elapsed-.092*r,life*.58,r+c*81+j,.57-r*.115)
  }
 }
}

function run(now){
 let dt=Math.min(.175,Math.max(0,now-lastFrame)/1000);lastFrame=now;
 if(document.hidden){raf=requestAnimationFrame(run);return}time=fx.now()??(time+dt);
 if(phase==='eyes'||phase==='question')cameraFrame(time-5.96);
 if(phase==='drift'){
 flight(time);
 if(time>=5.96)camera();
 }else if(phase==='camera'){
 cameraFrame(time-5.96);
 if(time>=9.15)reveal();
 }else if(phase==='eyes'){
 gaze(time-st,-1);scribble(time-9.15);if(time>=10.568)ask();
 }else if(phase==='question'){
 const t=time-10.568;scribble(time-9.15);gaze(t+1,t);marks(t,Math.max(1-ease(t,0,.24),1-ease(Math.abs(t-1.94),0,.085)));
 if(t>1.91&&yes.disabled){rail.style.visibility='';by('no').disabled=yes.disabled=false;yes.tabIndex=0}

 }else return;
 raf=requestAnimationFrame(run)
}


let hold=null,ratio=0,stopClick=0;
function moveYes(n){
 ratio=clamp(n);const span=rail.offsetWidth-yes.offsetWidth;
 rail.style.setProperty('--px',Math.round(ratio*span)+'px');
 rail.style.setProperty('--pct',(ratio*100)+'%');
}
function confirmFile(){
 if(phase!=='question'||yes.disabled)return;
 rail.classList.remove('sliding');rail.classList.add('done');moveYes(1);
 hold=null;yes.disabled=true;cancelAnimationFrame(raf);respond();
}
yes.onpointerdown=e=>{
 if(phase!=='question'||yes.disabled||e.button!==0||hold)return;
 yes.setPointerCapture(e.pointerId);
 hold={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 rail.classList.add('sliding');
};
yes.onpointermove=e=>{
 if(!hold||e.pointerId!==hold.id)return;
 const dx=e.clientX-hold.x;if(Math.hypot(dx,e.clientY-hold.y)>8)hold.moved=true;
 if(hold.moved)moveYes(dx/(rail.offsetWidth-yes.offsetWidth))
};
function release(e){
 if(!hold||e.pointerId!==hold.id)return;
 const ok=e.type==='pointerup'&&(!hold.moved||ratio>=.77);
 hold=null;stopClick=performance.now()+360;rail.classList.remove('sliding');
 if(ok)confirmFile();else moveYes(0);
}
yes.onpointerup=yes.onpointercancel=yes.onlostpointercapture=release;
yes.onclick=e=>{if(!e.detail||performance.now()>=stopClick)confirmFile()};
yes.ondragstart=()=>false;
addEventListener('resize',()=>moveYes(ratio));
function leave(){resetSession();fx.kill();dock();cam.pause();eye.pause();feed.hidden=true;
 chalk.clearRect(0,0,ink.width,ink.height);lastInk=-1;
 cancelAnimationFrame(raf);clearEntry();doc.hidden=film.hidden=decision.hidden=true;doc.inert=false;
 desk.hidden=bar.hidden=wall.hidden=false;
 for(const node of [doc,film,haunt,eye,look,rail])node.removeAttribute('style');
 rail.classList.remove('done','sliding');hold=null;ratio=0;yes.disabled=true;
 tc.clearRect(0,0,tape.width,tape.height);
 setPhase('entry');reset();intro();document.title='Site 25 — Архив Фонда SCP';
}

$('#gate').onsubmit=e=>{
 e.preventDefault();if(phase!=='entry')return;
 if(pin.value!=='5595'){fx.pulse('error',1,.84);notice('Вход в систему','Неверный код доступа. Код указан в справке.');box.addEventListener('close',()=>{pin.focus();pin.select()},{once:true});return}
 begin();
};
document.addEventListener('keydown',e=>{
 if(phase==='preflight'||displayNotice.open||box.open||by('exhibit').open)return;
 if(phase==='entry'){
 if(e.key==='Escape'){menu.hidden=true;return}
 if(e.key==='Enter'&&e.target===document.body){e.preventDefault();if(login.hidden)openWin(login);else $('#gate').requestSubmit()}
 }
 else if(e.key==='Escape'){
  e.preventDefault();
  if(phase==='reel'){closeReel()}
  else if(phase==='workspace'){menu.hidden=true}
  else if(phase==='file')closeReader();
  else if(phase==='answer'&&!by('denied').hidden)leave();
  else if(['refusal','opening','answer'].includes(phase))showWorkspace(true);
  else leave();
 }
});
