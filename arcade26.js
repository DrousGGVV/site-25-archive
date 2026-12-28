'use strict';
window.installArcade=function(host,bar){
 const {node,report}=fosUI;
 const key=node('button','dosKey','DOOM');key.title='DOOM (1993)';key.setAttribute('aria-label','DOOM (1993)');
 key.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 22 18" width="21" height="18" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M0 0h22v18H0z"/><path fill="#111" d="M1 1h21v17H1z"/><path fill="#001b65" d="M1 1h20v3H1z"/><path fill="#fff" d="M4 6h2v2H4zm2 2h2v2H6zm2 2h2v1H8zm-2 1h2v2H6zm-2 2h2v2H4z"/><path fill="#f53721" d="M11 13h7v2h-7z"/></svg>');
 bar.insertBefore(key,bar.querySelector('.savePNG'));
 const deck=node('div','arcadeDeck'),line=node('div','osTools'),input=node('input');
 input.type='file';input.multiple=true;input.hidden=true;input.accept='.wad,.WAD,.EXE,.exe';
 const button=(text,action,title=text)=>{const b=node('button','',text);b.title=title;b.onclick=action;line.append(b);return b};
 const heading=host.querySelector('header strong');
 let frame,files,oldTitle,active=false,exe,wad,auto=false;
 function stop(){
  if(!active)return;
  active=false;files=exe=wad=null;frame?.remove();frame=null;deck.hidden=true;input.value='';auto=false;
  host.classList.remove('arcade');heading.textContent=oldTitle;
  host.querySelector('canvas')?.focus({preventScroll:true})
 }
 function send(){
  if(!frame)return;
  frame.contentWindow.postMessage({type:'state',paused:host.hidden||!host.classList.contains('active')||
   document.hidden||document.body.dataset.phase!=='workspace'||!document.getElementById('menu').hidden||
   !!document.querySelector('dialog[open]'),muted:document.getElementById('sound').getAttribute('aria-pressed')==='true'},location.origin)
 }
 function mount(data){
  if(!active){oldTitle=heading.textContent;active=true}
  files=data;
  host.classList.add('arcade');deck.hidden=false;
  frame?.remove();frame=node('iframe','gameFrame');frame.title='DOOM (1993)';
  pilot.disabled=!data;pilot.textContent=auto?'Играть самому':'Автоигра';
  pilot.setAttribute('aria-pressed',String(auto));
  heading.textContent=frame.title+' — Paint';
  frame.src='play26.html?v=26';frame.allow='autoplay';
  const next=frame;
  next.onload=()=>{
   if(next!==frame)return;
   next.contentWindow.postMessage({type:'boot',files:data||null,auto},location.origin);send();next.focus()
  };
  deck.append(next)
 }
 key.onclick=()=>mount('shareware');
 button('◀ Paint',stop,'Вернуться к рисунку');
 button('Диск…',()=>{auto=false;exe=wad=null;mount(null)},'Выбрать свою версию DOOM');
 button('↻',()=>mount(files),'Начать заново');
 const pilot=button('Автоигра',()=>{
  if(auto){auto=false;pilot.textContent='Автоигра';pilot.setAttribute('aria-pressed','false');frame.contentWindow.postMessage({type:'manual'},location.origin);frame.focus()}
  else{auto=true;mount(files)}
 },'Новая игра под управлением второго курсора');
 const big=button('⛶',()=>{host.classList.toggle('maximized');frame?.focus()},'Развернуть');
 big.setAttribute('aria-label','Размер окна игры');
 input.onchange=async()=>{
  const all=Array.from(input.files);input.value='';
  exe=all.find(f=>/^doom\.exe$/i.test(f.name))||exe;wad=all.find(f=>/^doom1?\.wad$/i.test(f.name))||wad;
  if(!exe||!wad){
   const hint=exe?'Осталось выбрать DOOM.WAD или DOOM1.WAD':wad?'Осталось выбрать DOOM.EXE':'Нужны DOOM.EXE и DOOM.WAD или DOOM1.WAD';
   frame?.contentWindow.postMessage({type:'hint',hint},location.origin);report(hint);return
  }
  if(exe.size>8e6||wad.size>48e6){report('Превышен размер файлов DOS');return}
  const header=async f=>String.fromCharCode(...new Uint8Array(await f.slice(0,4).arrayBuffer()));
  if(!(await header(exe)).startsWith('MZ')||await header(wad)!=='IWAD'){report('Проверьте файлы DOS и IWAD');return}
  if(active){auto=false;mount([exe,wad])}
 };
 const messages=e=>{
  if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return;
  if(e.data==='back')stop();if(e.data==='choose')input.click();
  if(e.data==='shareware'){auto=false;exe=wad=null;mount('shareware')}
  if(e.data==='manual'){auto=false;pilot.textContent='Автоигра';pilot.setAttribute('aria-pressed','false')}
  if(e.data==='activate'&&!host.classList.contains('active'))host.dispatchEvent(new PointerEvent('pointerdown'))
 };
 const watch=new MutationObserver(send);
 for(const el of [host,document.body,document.getElementById('sound'),document.getElementById('menu'),...document.querySelectorAll('dialog')]){
  watch.observe(el,{attributes:true,attributeFilter:['class','hidden','data-phase','aria-pressed','open']})
 }
 document.addEventListener('visibilitychange',send);window.addEventListener('message',messages);
 host.addEventListener('fosclose',()=>{stop();watch.disconnect();window.removeEventListener('message',messages);document.removeEventListener('visibilitychange',send)},{once:true});
 deck.hidden=true;deck.append(line,input);host.append(deck)
};
