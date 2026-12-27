'use strict';
const workspace=by('workspace'),observer=by('observer'),warning=by('warning'),rupture=by('rupture'),signal=by('signal');
const wallpaper=new Image();wallpaper.src='media/hill.png';
const scratch=document.createElement('canvas'),sctx=scratch.getContext('2d');
const view=observer.getContext('2d'),noisePen=warning.getContext('2d'),breakPen=rupture.getContext('2d');
let sequence=0,watchId=0,pointerX=0,pointerY=0,lastDraw=-1;
function playScene(duration,draw,finish){
 cancelAnimationFrame(sequence);
 let prior=performance.now(),elapsed=0;
 function step(now){
  if(!document.hidden)elapsed+=Math.max(0,now-prior)/1000;
  prior=now;
  if(elapsed>=duration){sequence=0;finish();return}
  draw(elapsed);sequence=requestAnimationFrame(step);
 }
 step(prior);
}
function cancelScene(){
 if(!by('denied').hidden){by('stranger').pause();by('denied').hidden=true}
 cancelAnimationFrame(sequence);cancelAnimationFrame(watchId);watchId=sequence=0;
 rupture.hidden=warning.hidden=answer.hidden=true;
 workspace.inert=bar.inert=false;
}
function resetSession(){
 by("resumeFile").hidden=true;
 cancelScene();
 workspace.hidden=by('logoff').hidden=by('logoffFile').hidden=true;
 menu.hidden=true;
 if(box.open)box.close();
}
function cover(ctx,asset,w,h){
 if(!asset.naturalWidth)return;
 const scale=Math.max(w/asset.naturalWidth,h/asset.naturalHeight);
 const dx=asset.naturalWidth*scale,dy=asset.naturalHeight*scale;
 ctx.drawImage(asset,(w-dx)/2,(h-dy)/2,dx,dy)
}
function tearPicture(t,mode){
 if(slow)return;
 const w=Math.min(innerWidth,1080),h=Math.min(innerHeight,1080);
 if(rupture.hidden||t<.005){
  rupture.width=scratch.width=w;rupture.height=scratch.height=h;
  const rect=img=>{const b=img.getBoundingClientRect();return [b.x*w/innerWidth,b.y*h/innerHeight,b.width*w/innerWidth,b.height*h/innerHeight]};
  sctx.fillStyle='#000';sctx.fillRect(0,0,w,h);
  if(mode==='opening'){
   cover(sctx,wallpaper,w,h);sctx.drawImage(observer,...rect(observer));
  }else{
   if(endEyes.naturalWidth)sctx.drawImage(endEyes,...rect(endEyes));
   const b=rect(by('greeting').lastElementChild);
   sctx.fillStyle='white';sctx.textAlign='center';sctx.font='normal '+Math.round(b[3]*.91)+'px Camera, monospace';
   sctx.fillText('ДОБРО ПОЖАЛОВАТЬ :)',w/2,b[1]+b[3]*.78,b[2]);
  }
  rupture.hidden=false
 }
 const step=Math.floor(t*23),amp=[.042,.18,.09,.024,.22,.12,.038][step%7],offset=step===3?Math.floor(h*.12):step===5?-Math.floor(h*.18):0;
 breakPen.fillStyle='#070808';breakPen.fillRect(0,0,w,h);
 for(let y=0;y<h;){
  const n=Math.min(3+Math.floor(Math.random()*h*.058),h-y);
  const dx=Math.round(w*amp*(Math.random()>.35?.14:1)*Math.sin(y*.16+step));
  breakPen.drawImage(scratch,0,y,w,n,dx,offset+y,w,n);
  if(dx)breakPen.drawImage(scratch,0,y,w,n,dx-Math.sign(dx)*w,offset+y,w,n);
  y+=n
 }
 breakPen.globalAlpha=.42;
 if(signal.naturalWidth)breakPen.drawImage(signal,0,214,500,108,0,h*((step*23)%74)/100,w,h*.14);
 breakPen.globalAlpha=1;
 breakPen.fillStyle='#0005';for(let i=0;i<h;i+=3)breakPen.fillRect(0,i,w,1);
}
by('no').onclick=()=>{
 if(phase!=='question'||yes.disabled||hold)return;
 cancelAnimationFrame(raf);yes.disabled=by('no').disabled=true;
 setPhase('answer');cam.pause();eye.pause();fx.cue();
 decision.hidden=feed.hidden=look.hidden=answer.hidden=true;
 chalk.clearRect(0,0,ink.width,ink.height);tc.clearRect(0,0,tape.width,tape.height);
 const panel=by('denied'),person=by('stranger'),caption=panel.querySelector('strong');
 person.currentTime=0;panel.hidden=false;panel.classList.remove('cut','dead');
 if(!slow)person.play().catch(()=>{});
 document.title=caption.textContent='...';
 playScene(3.21,t=>{
  if(t>=1.43&&!panel.classList.contains('cut')){
   document.title=caption.textContent='ПОШЁЛ ВОН';panel.classList.add('cut')
  }
  if(!slow&&t>=3.06)panel.classList.add('dead')
 },leave);
};
function respond(){
 setPhase('answer');cam.pause();eye.pause();fx.cue();
 document.title='…';decision.hidden=feed.hidden=look.hidden=true;
 chalk.clearRect(0,0,ink.width,ink.height);tc.clearRect(0,0,tape.width,tape.height);
 answer.hidden=false;
 const frames=['dots','laugh','well','greeting'],titles=['…','Ха-ха-ха.','Ну, что ж.','ДОБРО ПОЖАЛОВАТЬ :)'];
 let prior=-1;
 playScene(5.96,t=>{
  const n=t<1.38?0:t<2.53?1:t<3.86?2:3;
  if(n!==prior){
   frames.forEach((v,i)=>by(v).hidden=n!==i);prior=n;
   document.title=titles[n];answer.dataset.frame=frames[n]
  }
  if(t>5.68)tearPicture(t-5.68,'reply')
 },()=>showWorkspace())
}
// The lid is redrawn with a dry pen. The iris moves inside the contour, independently of the lid.
function drawWatcher(frame,locked=false){
 const v=view;
 v.setTransform(2,0,0,2,0,0);v.clearRect(0,0,380,195);
 let seed=341+frame%11;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296-.5};
 const squint=slow||locked?1:([.78,.16,.03,.69][frame%83-77]??1);
 v.save();v.translate(190,104);v.scale(1,squint*(locked?1.19:1));v.lineJoin='round';v.lineCap='round';
 const edge=(x,top)=>top?-48*Math.pow(Math.max(0,1-(x/133)**2),1.22)+4*Math.sin(x*.022):38*Math.pow(Math.max(0,1-(x/133)**2),1.16)+2*Math.sin(x*.049);
 function trace(coords,width,alpha=1,jitter=1,color='#f5f5ec'){
  v.beginPath();v.strokeStyle=color;v.lineWidth=width;v.globalAlpha=alpha;
  for(let i=0;i<coords.length;i+=2){v[i?'lineTo':'moveTo'](coords[i]+rnd()*jitter,coords[i+1]+rnd()*jitter)}
  v.stroke()
 }
 function arc(top,base=0){const line=[];for(let i=0;i<=38;i++){const x=-133+i*7;line.push(x,edge(x,top)+base)}return line}
 const upper=arc(true),lower=arc(false);
 v.beginPath();v.moveTo(-133,0);
 for(let i=0;i<upper.length;i+=2)v.lineTo(upper[i],upper[i+1]);
 for(let i=lower.length-2;i>=0;i-=2)v.lineTo(lower[i],lower[i+1]);
 v.closePath();v.fillStyle='#14171ca0';v.fill();v.save();v.clip();
 const cx=locked?0:50*pointerX,cy=locked?-2:18*pointerY;
 v.translate(cx,cy);
 v.beginPath();v.arc(0,0,locked?20:17,0,Math.PI*2);v.fillStyle='#08090c';v.fill();
 for(let n=0;n<4;n++){
  const ring=[];for(let i=0;i<=40;i++){
   const a=i*Math.PI/20,r=(n<2?34:18)+rnd()*3+(locked?2:0);ring.push(Math.cos(a)*r,Math.sin(a)*r*1.03)
  }
  trace(ring,n%2?1.2:2.4,n%2?.61:1)
 }
 for(let i=0;i<72;i++){
  const a=i/72*6.283,r=29+rnd()*9;trace([20*Math.cos(a),20*Math.sin(a),r*Math.cos(a+.04),r*Math.sin(a+.04)],.8+rnd(),.5+rnd()*.55)
 }
 trace([-10,-7,-7,-11,-4,-9,-8,-6,-10,-7],2.65);
 trace([8,6,9,6.5],1.6);v.restore();
 for(let i=0;i<3;i++){
  trace(arc(true,-1.7*i),i?1.45:3.3,i?.81:1,3.8);
  trace(arc(false,i*1.45),i?1.12:2.4,i?.58:1,3);
 }
 for(let i=0;i<52;i++){
  const top=i<32,x=-121+(i%(top?32:20))*(top?7.8:12.4)+rnd()*8,y=edge(x,top);
  const sign=top?-1:1,dy=(top?12:9)+rnd()*15,dx=x*.13+rnd()*11;
  trace([x,y,x+dx*.6,y+sign*dy*.7,x+dx,y+sign*dy],.95+rnd(),.8+rnd()*.4,1.3);
 }
 for(let j=0;j<3;j++){
  const l=[];for(let i=0;i<24;i++){let x=-111+i*9;l.push(x,edge(x,true)-16-j*2.7+rnd()*3)}
  trace(l,j===0?1.6:.85,.8-.16*j,2.4)
 }
 trace([-159,10,-127,-4,-99,-21],1.6,.91);trace([108,-14,136,2,151,14],1.45,.84);
 trace([-98,37,-68,46,-46,47],.95,.64);trace([64,40,87,34,101,28],1,.6);
 v.restore()
}
function aim(e){
 if(phase!=='workspace'||slow)return;
 const r=observer.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height*.536;
 const len=Math.max(32,Math.hypot(dx,dy));
 pointerX=dx/len;pointerY=dy/len;lastDraw=-1;
}
addEventListener('pointermove',aim,{passive:true});addEventListener('pointerdown',aim,{passive:true});
const recent=by('lastSession'),historyKey='fos25:lastSession';
let enteredAt=0;
function rememberDesktop(key){
 try{localStorage.setItem(historyKey,JSON.stringify({at:enteredAt,key}))}catch{}
}
function restoreDesktop(){
 if(enteredAt)return;
 enteredAt=Date.now();
 let prior;
 try{prior=JSON.parse(localStorage.getItem(historyKey))}catch{}
 const icon=[...workspace.querySelectorAll('[data-case]')].find(el=>el.dataset.case===prior?.key);
 rememberDesktop(icon?.dataset.case);
 if(!Number.isFinite(prior?.at))return;
 const date=new Date(prior.at);
 if(!Number.isFinite(date.getTime()))return;
 const when=date.toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 recent.hidden=false;
 recent.querySelector('b').textContent=icon?by('case-'+icon.dataset.case).dataset.task:when;
 recent.title=when+(icon?' — '+by('case-'+icon.dataset.case).dataset.title:'');
 recent.onclick=()=>icon?openRecord(icon.dataset.case):notice('Прошлый сеанс','Вход в систему — '+when+'<br>Личные дела не открывались.');
 const r=recent.getBoundingClientRect();
 aim({clientX:r.left+r.width/2,clientY:r.top+22});
}
function showWorkspace(restart=false){
 warmReel();
 cancelScene();if(restart)fx.cue();
 doc.hidden=film.hidden=decision.hidden=by('logoffFile').hidden=true;menu.hidden=true;cam.pause();eye.pause();
 workspace.hidden=bar.hidden=by('logoff').hidden=false;dock();
 setPhase('workspace');document.title='Рабочий стол — Зона 25';
 pointerX=pointerY=0;lastDraw=-1;restoreDesktop();
 const watch=now=>{
  if(phase!=='workspace')return;
  const frame=slow?0:Math.floor(now/94);
  if(frame!==lastDraw){drawWatcher(frame);lastDraw=frame}
  if(!slow)watchId=requestAnimationFrame(watch)
 };
 watch(performance.now())
}
function openRecord(key){
 if(phase!=='workspace')return;
 for(const icon of workspace.querySelectorAll('[data-case]'))icon.classList.toggle('selected',icon.dataset.case===key);
 setPhase('opening');cancelAnimationFrame(watchId);workspace.inert=bar.inert=true;menu.hidden=true;
 fx.cue('read');drawWatcher(0,true);
 playScene(.74,t=>{if(t>.45)tearPicture(t-.45,'opening')},()=>{
  cancelScene();document.body.append(output);workspace.hidden=bar.hidden=by('logoff').hidden=true;
  doc.hidden=by('logoffFile').hidden=false;doc.scrollTop=0;doc.focus({preventScroll:true});
  setPhase('file');startReader(key);rememberDesktop(key)
 })
}
for(const button of all('[data-case]'))button.onclick=()=>openRecord(button.dataset.case);

by('switchUser').onclick=leave;
box.addEventListener('close',()=>box.classList.remove('failure'));

// Render the warning at the resolution of the original recording.
function captionFrame(t){
 const W=500,H=Math.min(925,Math.max(218,Math.round(W*innerHeight/innerWidth)));
 if(scratch.width!==W||scratch.height!==H){scratch.width=warning.width=W;scratch.height=warning.height=H}
 const g=sctx,c=noisePen,first=t<1.62,local=first?t:t-1.62;
 const lines=first?['ТЫ УЖЕ ПРИНЯЛ','РЕШЕНИЕ']:['И ПОСЛЕДСТВИЯ','ЛИШЬ НА ТЕБЕ'];
 const jitter=slow?0:local<.15||t>3.41||t>1.47&&t<1.62?1:.064;
 g.globalAlpha=1;g.fillStyle='#070808';g.fillRect(0,0,W,H);
 if(signal.naturalWidth&&!slow){
  g.globalAlpha=.29;
  g.drawImage(signal,0,0,500,118,0,0,W,H*.52);
  g.drawImage(signal,0,210,500,115,0,H*.52,W,H*.48);
 }
 g.globalAlpha=.54;g.fillStyle='#070808';g.fillRect(0,H/2-48,W,96);
 const size=H>480?43:27;
 g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Courier New",monospace';
 g.shadowColor='#9ce1fc';g.shadowBlur=2;
 for(let j=0;j<2;j++){
  const y=H/2+(j-.5)*(size+2);
  g.globalAlpha=.54;g.fillStyle='#b4614a';g.fillText(lines[j],W/2-1.5,y,452);
  g.fillStyle='#b4dff0';g.globalAlpha=.94;g.fillText(lines[j],W/2+1,y+.3,452);
 }
 g.shadowBlur=0;
 c.fillStyle='#000';c.fillRect(0,0,W,H);
 for(let y=0;y<H;){
  const n=Math.min(1+Math.floor(Math.random()*4),H-y);
  const dx=slow?0:Math.round((Math.sin(y*.35+t*32)*14+Math.random()*9-4)*jitter);
  c.drawImage(scratch,0,y,W,n,dx,y,W,n);y+=n;
 }
 c.fillStyle='#04040435';for(let i=0;i<H;i+=2)c.fillRect(0,i,W,1);
 if(!slow){
  c.globalAlpha=.29;
  for(let n=0;n<3100;n++){
   c.fillStyle=n%3?'#010407':'#d7e2ee';c.fillRect(Math.floor(Math.random()*W),Math.floor(Math.random()*H),1+Math.random()*2,1)
  }
  c.globalAlpha=.73;
  const band=Math.floor((t*H*.57+H*.44)%H),height=Math.ceil(2+jitter*10);
  c.drawImage(scratch,0,band,W,height,6,band,W,height);
  c.globalAlpha=1;
 }
}
function attemptExit(){
 if(!['workspace','file'].includes(phase))return;
 cancelScene();fx.cue('refuse');setPhase('refusal');menu.hidden=true;
 document.body.append(output);workspace.hidden=bar.hidden=doc.hidden=by('logoffFile').hidden=true;
 document.title='Завершение сеанса';warning.hidden=false;
 let last=-1;
 playScene(3.64,t=>{
  const n=slow?Number(t>=1.62):Math.floor(t*15);if(last!==n){last=n;captionFrame(t)}
 },()=>{
  showWorkspace();fx.pulse('error',1,.88);box.classList.add('failure');
  notice('Error','<span aria-hidden="true" class="failCross">×</span>Не удалось завершить сеанс.');
  box.querySelector('form button').focus()
 })
}
by('logoff').onclick=by('logoffFile').onclick=attemptExit;
