'use strict';
const leaves=all('[data-leaf]'),pane=by('readingPane');
let pages=[],parts=[],catalog=null,profile=null;
const exhibit=by('exhibit'),stage=by('exhibitStage'),smallReader=matchMedia('(max-width:760px)');
let currentPage=0,zoom=100,attachment=0,savedPosition=0;
const seen=new Set();
function reread(section,key){
 const id='fos25:'+profile.task+':'+key;
 let repeat=seen.has(id);
 try{repeat=repeat||sessionStorage.getItem(id)==='1';sessionStorage.setItem(id,'1')}catch{}
 seen.add(id);
 for(const line of section.querySelectorAll('[data-again]'))line.textContent=repeat?line.dataset.again:line.dataset.first;
}
const fileMenu=by('fileMenu'),fileButton=by('showExtras');
function openFiles(open,restore=false){
 fileMenu.hidden=!open;fileButton.setAttribute('aria-expanded',String(open));
 fileButton.classList.toggle('pressed',open);
 if(open)fileMenu.querySelector('button').focus();
 else if(restore)fileButton.focus();
}
fileButton.onclick=()=>openFiles(fileMenu.hidden);
document.addEventListener('pointerdown',e=>{
 if(!fileMenu.hidden&&!e.target.closest('#showExtras,#fileMenu'))openFiles(false);
});
fileMenu.addEventListener('focusout',e=>{if(e.relatedTarget&&!fileMenu.contains(e.relatedTarget)&&e.relatedTarget!==fileButton)openFiles(false)});
function displayPage(n,opening=false){
 n=Math.min(pages.length-1,Math.max(0,n));
 if(n!==currentPage||opening)reread(pages[n],'leaf'+n);
 currentPage=n;
 pages.forEach((s,i)=>{
  s.hidden=i!==n;leaves[i].setAttribute('aria-selected',String(i===n));leaves[i].tabIndex=i===n?0:-1;
 });
 catalog.classList.toggle('secondary',n!==0);
 by('statusName').textContent=profile.title+'   |   '+leaves[n].textContent;
 by('statusName').dataset.tiny=profile.task;
 by('statusName').dataset.short=leaves[n].textContent;
 pane.scrollTop=pane.scrollLeft=0;
}
// Uncover whole rows in bursts, pausing between reads. Never delay navigation.
const scanJobs=new Map();
function cancelScan(status){
 const job=scanJobs.get(status);
 if(job){job.stop?.();clearTimeout(job.timer);job.frame.style.removeProperty('--line');scanJobs.delete(status)}
 status.classList.remove('loading');
 status.querySelector('span').textContent=status.dataset.idle||'';
}
function scanPhoto(section,status,duration){
 cancelScan(status);
 const frame=section.querySelector('.raster');
 if(!frame||document.body.classList.contains('quietDisplay')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const img=frame.querySelector('img'),meter=status.querySelector('i'),label=status.querySelector('span');
 const job={frame,timer:0};scanJobs.set(status,job);
 function paint(value){
  const height=img.naturalHeight||img.height||1;
  const lines=8*Math.floor(height*value/800);
  frame.style.setProperty('--line',(lines/height*100)+'%');
  label.textContent=value+'%';meter.style.setProperty('--progress',value+'%')
 }
 status.classList.add('loading');paint(0);
 function run(){
  if(scanJobs.get(status)!==job)return;
  if(!img.naturalWidth){cancelScan(status);return}
  if(phase==='file'&&(status.id||!exhibit.open)&&frame.offsetWidth)job.stop=fx.readDisk(duration/1000);
  const steps=[0,3,7,10,14,18,18,18,23,26,32,36,39,42,45,45,49,54,57,61,65,68,72,72,72,78,82,86,89,92,94,97,100];
  const start=performance.now(),interval=duration/(steps.length-1);
  function tick(){
   if(scanJobs.get(status)!==job)return;
   const elapsed=performance.now()-start;
   if(elapsed>=duration){cancelScan(status);return}
   const i=Math.floor(elapsed/interval);paint(steps[i]);
   job.timer=setTimeout(tick,Math.max(12,(i+1)*interval-elapsed))
  }
  tick();
 }
 if(img.complete)run();
 else {img.addEventListener('load',run,{once:true});img.addEventListener('error',run,{once:true})}
}

function scaleRecord(percent){
 const old=zoom;zoom=Math.min(190,Math.max(70,percent));
 const ratio=zoom/old;
 const top=pane.scrollTop,x=(pane.scrollLeft+pane.clientWidth/2)*ratio;
 by('stock').style.setProperty('--mag',zoom/100);by('fit').textContent=zoom+'%';
 by('smaller').disabled=zoom===70;by('bigger').disabled=zoom===190;
 pane.scrollTop=top*ratio;pane.scrollLeft=x-pane.clientWidth/2
}
function loadRecord(key){
 if(catalog)cancelScan(catalog.querySelector('.loadStatus'));
 cancelScan(by('attachLoad'));
 const source=by('case-'+key),content=source.content.cloneNode(true);
 profile=source.dataset;
 const gallery=content.querySelector('.exhibits');
 stage.replaceChildren(...gallery.children);gallery.remove();
 by('stock').replaceChildren(content);
 parts=[...stage.children];pages=all('#sections .sheet');catalog=by('catalog');attachment=0;
 const status=catalog.querySelector('.loadStatus');
 status.dataset.idle=status.querySelector('span').textContent;
 const files=catalog.querySelector('.attached');
 fileMenu.replaceChildren(...[...files.children].slice(1).map(node=>node.cloneNode(true)));
 const titles=profile.labels.split('|');
 leaves.forEach((tab,i)=>tab.textContent=titles[i]);
 const org=doc.querySelector('.fosOrg>span');
 org.firstChild.textContent=profile.site;
 org.lastElementChild.textContent='  /  '+profile.dept;
 by('readerTitle').querySelector('strong').textContent='FOS — '+profile.title.split(' — ')[0]+(key==='sanchez'?' — '+profile.task:'');
 by('resumeFile').lastChild.textContent=profile.task;
 by('resumeFile').title=profile.title;
 document.title=profile.title;
 doc.dataset.profile=key;
}
function startReader(key){
 loadRecord(key);
 by('resumeFile').hidden=true;openFiles(false);
 scaleRecord(100);displayPage(0,true);scanPhoto(catalog,catalog.querySelector(".loadStatus"),2150);
 pane.focus({preventScroll:true})
}
function closeReader(){
 cancelScan(catalog.querySelector(".loadStatus"));openFiles(false);
 if(exhibit.open)exhibit.close();
 by('resumeFile').hidden=true;
 showWorkspace(true);fx.pulse('contact',.94,.76)
}
function minimizeReader(){
 cancelScan(catalog.querySelector('.loadStatus'));
 savedPosition=pane.scrollTop;showWorkspace(true);fx.pulse('contact',.94,.76);by('resumeFile').hidden=false;
 by('resumeFile').focus({preventScroll:true})
}
function resumeReader(){
 if(phase!=='workspace')return;
 cancelScene();document.body.append(output);
 workspace.hidden=bar.hidden=by('logoff').hidden=by('resumeFile').hidden=true;
 doc.hidden=by('logoffFile').hidden=false;menu.hidden=true;
 setPhase('file');document.title=profile.title;
 pane.scrollTop=savedPosition;pane.focus({preventScroll:true})
}
function resizeReader(){
 const restored=!doc.classList.contains('floating');
 doc.classList.toggle('floating',restored);
 doc.style.left=doc.style.top='';
 const btn=by('restoreSize');btn.title=restored?'Развернуть':'Восстановить размер';btn.setAttribute('aria-label',btn.title)
}
by('toDesk').onclick=by('hideFile').onclick=minimizeReader;
by('exit').onclick=closeReader;by('resumeFile').onclick=resumeReader;
by('restoreSize').onclick=resizeReader;
by('readerTitle').ondblclick=e=>{if(!e.target.closest('button')&&!smallReader.matches)resizeReader()};
function dragWindow(el,handle,accept){
 let start;
 handle.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0||!accept())return;
  const r=el.getBoundingClientRect();
  start={dx:e.clientX-r.left,dy:e.clientY-r.top,w:r.width,h:r.height};handle.setPointerCapture(e.pointerId)
 };
 handle.onpointermove=e=>{
  if(!start||!handle.hasPointerCapture(e.pointerId))return;
  el.style.left=Math.max(0,Math.min(innerWidth-start.w,e.clientX-start.dx))+'px';
  el.style.top=Math.max(0,Math.min(innerHeight-start.h-(el===doc?36:0),e.clientY-start.dy))+'px';
  if(el===exhibit)el.style.margin='0';
 };
 handle.onlostpointercapture=()=>{start=null};
}
dragWindow(doc,by('readerTitle'),()=>doc.classList.contains('floating')&&!smallReader.matches);
dragWindow(exhibit,by('attachmentTitle'),()=>!smallReader.matches);
addEventListener('resize',()=>{doc.style.left=doc.style.top='';exhibit.removeAttribute('style')});
leaves.forEach((b,i)=>b.onclick=()=>displayPage(i));
by('smaller').onclick=()=>scaleRecord(zoom-10);by('bigger').onclick=()=>scaleRecord(zoom+10);by('fit').onclick=()=>scaleRecord(100);
function toggleAttachment(enlarge){
 stage.classList.toggle('magnify',enlarge);
 by('attZoom').textContent=enlarge?'По размеру':'Увеличить';
 stage.scrollTop=0;stage.scrollLeft=enlarge?(stage.scrollWidth-stage.clientWidth)/2:0
}
function attachmentView(n){
 clearTimeout(gateTimer);
 if(!fileMenu.hidden)openFiles(false,true);
 if(!exhibit.open)cancelScan(catalog.querySelector('.loadStatus'));
 attachment=(n+parts.length)%parts.length;
 parts.forEach((p,i)=>p.hidden=i!==attachment);
 reread(parts[attachment],'attachment'+attachment);
 const selected=parts[attachment];
 if(selected.classList.contains('levGate')){
  selected.querySelector('.levReadout').innerHTML='Вставьте карту в считыватель.<br>&gt; <span class="levCaret"></span>';
  selected.querySelector('[data-read-key]').disabled=false;
  selected.classList.remove('authorized');
 }
 if(selected.classList.contains('levAnti'))updateQuote(selected);
 const name=parts[attachment].dataset.name;
 by('attachmentTitle').querySelector('use').setAttribute('href',parts[attachment].classList.contains('extract')?'#doc':'#snapshot');
 by('attachmentName').textContent=name+' — FOS';
 by('attachIndex').textContent=(attachment+1)+' / '+parts.length;
 if(!exhibit.open){exhibit.removeAttribute('style');exhibit.showModal()}
 scanPhoto(parts[attachment],by('attachLoad'),attachment===1?2380:2820);
 toggleAttachment(false);
}

doc.addEventListener('click',e=>{
 const button=e.target.closest('[data-attachment]');
 if(button)attachmentView(Number(button.dataset.attachment));
});
by('closeAttachment').onclick=()=>exhibit.close();
by('prevAtt').onclick=()=>attachmentView(attachment-1);
by('nextAtt').onclick=()=>attachmentView(attachment+1);
by('attZoom').onclick=()=>toggleAttachment(!stage.classList.contains('magnify'));
let gateTimer;
function readGate(view,button){
 const log=view.querySelector('.levReadout'),lines=[
  'БРАВО   /   0-11-6-16-3826','Уровень допуска 4. Авторизован.',
  'Ворота «Б» будут открыты.','Добро пожаловать обратно, майор.'
 ];
 const quiet=document.body.classList.contains('quietDisplay')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 button.disabled=true;log.replaceChildren();
 let row=0;
 function showRow(){
  const line=document.createElement('div');line.textContent=lines[row++];
  log.append(line);
  if(row<lines.length){
   if(quiet)showRow();else gateTimer=setTimeout(showRow,row===3?620:320);
  }else{
   button.disabled=false;view.classList.add('authorized');
  }
 }
 view.classList.remove('authorized');showRow();
}
function updateQuote(view,flip=false){
 const line=view.querySelector('[data-first]');
 if(flip)line.textContent=line.textContent===line.dataset.first?line.dataset.again:line.dataset.first;
 view.querySelector('[data-compare]').textContent=line.textContent===line.dataset.first?'Перечитать запись':'Сверить с оригиналом';
}
stage.onclick=e=>{
 const item=e.target.closest('[data-attachment]');
 if(item){attachmentView(Number(item.dataset.attachment));stage.focus({preventScroll:true});return}
 if(e.target.closest('[data-medical]')){
  exhibit.close();displayPage(2);leaves[2].focus({preventScroll:true});return;
 }
 const key=e.target.closest('[data-read-key]');
 if(key)readGate(parts[attachment],key);
 if(e.target.closest('[data-compare]'))updateQuote(parts[attachment],true);
 if(e.target.closest('.raster'))by('attZoom').click()
};
exhibit.addEventListener('close',()=>{if(!exhibit.open){clearTimeout(gateTimer);cancelScan(by('attachLoad'))}});
exhibit.addEventListener('click',e=>{
 if(e.target===exhibit){
 const b=exhibit.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)exhibit.close()
 }
});
document.addEventListener('keydown',e=>{
 if(phase!=='file'||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&(exhibit.open||!fileMenu.hidden)){
  e.stopImmediatePropagation();e.preventDefault();if(exhibit.open)exhibit.close();else openFiles(false,true);return
 }
 if(!fileMenu.hidden){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   const actions=[...fileMenu.querySelectorAll('button,a')],i=actions.indexOf(document.activeElement);
   actions[(i+(e.key==='ArrowDown'?1:-1)+actions.length)%actions.length].focus()
  }
  return
 }
 if(!exhibit.open&&e.target.matches('[data-leaf]')&&(e.key==='Home'||e.key==='End')){
  e.preventDefault();displayPage(e.key==='Home'?0:pages.length-1);leaves[currentPage].focus();return
 }
 const next=e.key==='ArrowRight',back=e.key==='ArrowLeft';
 if(!next&&!back)return;
 if(exhibit.open&&stage.scrollWidth>stage.clientWidth||!exhibit.open&&pane.scrollWidth>pane.clientWidth+1)return;
 e.preventDefault();if(exhibit.open)attachmentView(attachment+(next?1:-1));else {displayPage(currentPage+(next?1:-1));if(e.target.matches("[data-leaf]"))leaves[currentPage].focus()}
},true);
