'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const screen=$('screen'),keys=new Set(),pressed=new Map();
 let started=false,ci,asleep=false,muted=false,ctx,audioAt=0,mode='menu',mouse=null,auto=false,botTimer,guest=false;
 const post=m=>parent.postMessage(m,location.origin);
 const codes={ArrowUp:265,ArrowDown:264,ArrowLeft:263,ArrowRight:262,Enter:257,Escape:256,Tab:258,Backspace:259,Space:32,ControlLeft:341,ControlRight:341,ShiftLeft:340,ShiftRight:340,AltLeft:342,AltRight:342,KeyW:265,KeyS:264,KeyA:44,KeyD:46,Comma:44,Period:46};
 function send(k,down){
  if(down&&asleep)return;
  if(down===keys.has(k))return;
  if(down)keys.add(k);else keys.delete(k);
  if(ci){
   const code=codes[k]??(/^(Key[A-Z]|Digit[0-9])$/.test(k)?k.at(-1).charCodeAt(0):/^F([1-9]|1[0-2])$/.test(k)?289+Number(k.slice(1)):null);
   if(code!=null)ci.sendKeyEvent(code,down)
  }
 }
 function release(){
  for(const k of [...keys])send(k,false);
  pressed.clear();mouse=null;document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))
 }
 function suspend(){
  if(!ctx)return;
  if(asleep||muted||document.hidden)ctx.suspend().catch(()=>{});
  else ctx.resume().catch(()=>{})
 }
 function soundOn(){
  if(!ctx)try{ctx=new AudioContext()}catch{}
  suspend()
 }
 function message(text){$('msg').hidden=!text;$('msg').textContent=text||''}
 function controls(){
  $('touch').hidden=guest;$('intro').hidden=true;
  if(!guest)screen.focus({preventScroll:true})
 }
 function manual(){
  if(!auto)return;
  auto=false;clearTimeout(botTimer);release();$('pilot').setAttribute('hidden','');post('manual')
 }
 function playTurn(){
  if(!auto||!ci)return;
  if(asleep||document.hidden){botTimer=setTimeout(playTurn,460);return}
  const keys=[['ArrowUp'],['ArrowUp','ControlLeft'],['ControlLeft'],['ArrowLeft','ControlLeft'],['ArrowRight'],['Space'],['ArrowUp','Space'],['ArrowDown','ControlLeft']];
  const action=keys[Math.floor(Math.random()*keys.length)];
  const x=action.includes('ArrowRight')?74:action.includes('ArrowLeft')?27:50;
  if(!guest)$('pilot').removeAttribute('hidden');
  $('pilot').style.left=x+'%';$('pilot').style.top=38+Math.floor(Math.random()*24)+'%';
  action.forEach(k=>send(k,true));
  botTimer=setTimeout(()=>{action.forEach(k=>send(k,false));botTimer=setTimeout(playTurn,70+Math.random()*240)},180+Math.random()*530)
 }
 function samples(data){
  if(asleep||muted||!ctx||ctx.state!=='running'||!data.length)return;
  const rate=ci.soundFrequency();if(!rate)return;
  if(audioAt>ctx.currentTime+.25)return;
  const buf=ctx.createBuffer(1,data.length,rate);buf.copyToChannel(data,0);
  const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buf;gain.gain.value=.5;
  src.connect(gain).connect(ctx.destination);audioAt=Math.max(audioAt,ctx.currentTime+.018);src.start(audioAt);audioAt+=buf.duration
 }
 async function startDos(files){
  mode='dos';$('intro').hidden=true;message('C:\\> DOOM.EXE');
  $('controls').textContent='WASD — шаг · ← → поворот · CTRL — огонь · ПРОБЕЛ — действие · ESC — меню · ENTER — выбор';
  try{
   const script=document.createElement('script');script.src='dos26/emulators.js';
   await new Promise((ok,fail)=>{script.onload=ok;script.onerror=fail;document.head.append(script)});
   emulators.pathPrefix=new URL('dos26/',location.href).href;emulators.pathSuffix='';
   const boot='[dosbox]\nmemsize=16\n[render]\nframeskip=0\nscaler=none\n[cpu]\ncore=auto\ncycles=30000\n[mixer]\nrate=22050\n[sblaster]\nsbtype=sb16\n[autoexec]\n@echo off\nmount c .\nc:\ndoom.exe -nomusic'+(auto?' -warp 1 1 -skill 2':'')+'\n';
   let entries;
   if(files==='shareware'){
    const r=await fetch('dos26/doom_v19_sw.zip');
    if(!r.ok)throw Error('DOOM '+r.status);
    const bundle=new Uint8Array(await r.arrayBuffer());
    if(bundle.byteLength!==2451850)throw Error('Incomplete archive');
    entries=[bundle]
   }else entries=await Promise.all(files.map(async f=>({path:f.name.toLowerCase(),contents:new Uint8Array(await f.arrayBuffer())})));
   ci=await emulators.dosboxWorker([{dosboxConf:boot,jsdosConf:{version:'8'}},...entries]);
   const g=screen.getContext('2d',{alpha:false});
   let image;
   function size(w,h){if(!w||!h||w>2048||h>1536)return;screen.width=w;screen.height=h;screen.classList.toggle('vga',w===320&&h===200);image=g.createImageData(w,h)}
   size(ci.width(),ci.height());
   ci.events().onFrameSize(size);
   ci.events().onFrame((rgb,rgba)=>{
    if(!image||asleep)return;
    const d=image.data;
    if(rgba&&rgba.length===d.length)d.set(rgba);
    else if(rgb)for(let i=0,k=0;i<d.length;i+=4){d[i]=rgb[k++];d[i+1]=rgb[k++];d[i+2]=rgb[k++];d[i+3]=255}
    g.putImageData(image,0,0)
   });
   ci.events().onSoundPush(samples);
   ci.events().onExit(()=>message('Сеанс DOS завершён. Нажми ↻ для перезапуска.'));
   controls();message('');if(asleep)ci.pause();
   if(auto)botTimer=setTimeout(playTurn,2800)
  }catch(e){console.error('DOSBox',e.message);message('Ошибка DOSBox. Проверь файлы и нажми ↻ для перезапуска.')}
 }
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.origin!==location.origin||!e.data)return;
  if(e.data.type==='state'){
   const prev=asleep;asleep=!!e.data.paused;muted=!!e.data.muted;
   if(asleep)release();
   if(prev!==asleep&&ci){if(asleep)ci.pause();else ci.resume()}
   suspend();return
  }
  if(e.data.type==='manual'){manual();return}
  if(e.data.type==='hint'){$('hint').textContent=e.data.hint;return}
  if(e.data.type!=='boot'||started)return;
  started=true;auto=!!e.data.auto;guest=!!e.data.visitor;
  if(guest){muted=true;$('controls').hidden=true}
  if(e.data.files){startDos(e.data.files);return}
  $('choose').focus()
 });
 $('cancel').onclick=()=>post('back');$('choose').onclick=()=>post('choose');
 $('builtin').onclick=()=>post('shareware');
 addEventListener('pointerdown',()=>{post('activate');manual();soundOn()},true);
 addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{release();suspend()});
 addEventListener('pagehide',()=>{clearTimeout(botTimer);release();ci?.exit().catch(()=>{});ctx?.close().catch(()=>{})});
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey&&e.code!=='AltLeft'||e.code==='F5'||e.code==='F11')return;
  if(mode==='menu'){if(e.code==='Escape')post('back');return}
  manual();
  if(!e.repeat)soundOn();e.preventDefault();send(e.code,true)
 });
 document.addEventListener('keyup',e=>send(e.code,false));
 for(const b of document.querySelectorAll('[data-k]')){
  b.onpointerdown=e=>{
   e.preventDefault();b.setPointerCapture(e.pointerId);
   pressed.set(e.pointerId,b.dataset.k);send(b.dataset.k,true);b.classList.add('down')
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
   if(pressed.delete(e.pointerId)){send(b.dataset.k,false);b.classList.remove('down')}
  }
 }
 screen.onpointerdown=e=>{
  if(mode==='menu')return;
  e.preventDefault();screen.setPointerCapture(e.pointerId);mouse={id:e.pointerId,x:e.clientX};
  if(e.pointerType==='mouse')send('ControlLeft',true)
 };
 screen.onpointermove=e=>{
  if(mouse?.id!==e.pointerId)return;const dx=e.clientX-mouse.x;mouse.x=e.clientX;
  if(ci)ci.sendMouseRelativeMotion(dx/180,0)
 };
 screen.onlostpointercapture=screen.onpointercancel=screen.onpointerup=e=>{
  if(mouse?.id===e.pointerId){if(e.pointerType==='mouse')send('ControlLeft',false);mouse=null}
 };
})();
