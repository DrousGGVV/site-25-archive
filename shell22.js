'use strict';
(()=>{
 const embedded=window!==window.top;
 const root=document.body;
 const id=n=>document.getElementById(n);
 const node=(tag,cls,label)=>{
  const el=document.createElement(tag);if(cls)el.className=cls;
  if(label!=null)el.textContent=label;return el
 };
 const panel=()=>document.querySelector('dialog[open]')||root;
 const popup=node('div','osMenu'),toast=node('div','osToast'),tip=node('div','osTip');
 popup.hidden=toast.hidden=tip.hidden=true;
 popup.setAttribute('role','menu');toast.setAttribute('role','status');
 toast.setAttribute('aria-live','polite');root.append(popup,toast,tip);
 let tipJob,toastJob,menuReturn,selected,relocating,copyN=0;
 const inFOS=()=>embedded||['entry','workspace','file'].includes(root.dataset.phase);
 const inDesk=()=>!embedded&&root.dataset.phase==='workspace'&&!document.querySelector('dialog[open]');
 function report(msg){
  clearTimeout(toastJob);panel().append(toast);toast.textContent=msg;toast.hidden=false;
  toastJob=setTimeout(()=>toast.hidden=true,2250)
 }
 function hideTip(){clearTimeout(tipJob);tip.hidden=true}
 function fit(el,x,y){
  el.style.left=Math.max(2,Math.min(innerWidth-el.offsetWidth-3,x))+'px';
  el.style.top=Math.max(2,Math.min(innerHeight-el.offsetHeight-3,y))+'px'
 }
 function closePopup(restore=false){
  if(popup.hidden)return;popup.hidden=true;
  if(restore&&menuReturn?.isConnected)menuReturn.focus({preventScroll:true});
  if(!embedded)visitor.refresh()
 }
 function openPopup(rows,x,y,keyboard=false){
  hideTip();menuReturn=document.activeElement;
  popup.replaceChildren();
  for(const item of rows){
   if(!item){popup.append(node('hr'));continue}
   const [label,action,shortcut]=item;
   const b=node('button','',label);b.type='button';b.disabled=!action;b.setAttribute('role','menuitem');
   if(shortcut)b.append(node('small','',shortcut));
   // Preserve the text selection in the source field until the chosen command runs.
   b.onpointerdown=e=>e.preventDefault();
   b.onclick=e=>{e.stopPropagation();closePopup(true);if(action)action()};
   popup.append(b)
  }
  panel().append(popup);popup.hidden=false;fit(popup,x,y);
  if(!embedded){id('menu').hidden=true;visitor.refresh()}
  if(keyboard)popup.querySelector('button:enabled')?.focus()
 }
 function fromButton(btn,items){
  const r=btn.getBoundingClientRect();openPopup(items,r.left,r.bottom+1,true)
 }
 window.fosUI={fromButton,report,openPopup,closePopup,node};
 document.addEventListener('keydown',e=>{
  if(popup.hidden)return;
  if(['Escape','ArrowDown','ArrowUp','Tab'].includes(e.key)){
   e.stopImmediatePropagation();e.preventDefault();
   if(e.key==='Escape'||e.key==='Tab')return closePopup(true);
   const actions=[...popup.querySelectorAll('button:enabled')];
   const i=actions.indexOf(document.activeElement);
   actions[(i+(e.key==='ArrowDown'?1:-1)+actions.length)%actions.length]?.focus()
  }
 },true);
 function clearUI(){hideTip();closePopup();toast.hidden=true}
 addEventListener('resize',clearUI);addEventListener('blur',clearUI);
 document.addEventListener('scroll',e=>{if(e.target!==popup){hideTip();closePopup()}},true);
 document.addEventListener('close',clearUI,true);
 new MutationObserver(clearUI).observe(root,{attributes:true,attributeFilter:['data-phase']});
 document.addEventListener('pointerover',e=>{
  if(!inFOS()||!popup.hidden)return;
  const control=e.target.closest('[title],[data-fos-hint]');
  if(!control||control.contains(e.relatedTarget))return;
  const hint=control.title||control.dataset.fosHint;if(!hint)return;
  if(typeof hint!=='string')return;
  control.dataset.fosHint=hint;control.removeAttribute('title');
  if(!control.hasAttribute('aria-label')&&!control.textContent.trim())control.setAttribute('aria-label',hint);
  hideTip();if(e.pointerType==='touch'||e.buttons)return;
  tipJob=setTimeout(()=>{
   if(!control.matches(':hover')||!control.isConnected)return;
   panel().append(tip);tip.textContent=hint;tip.hidden=false;fit(tip,e.clientX+10,e.clientY+19)
  },660)
 });
 document.addEventListener('pointerout',e=>{if(!e.target.contains(e.relatedTarget))hideTip()});
 document.addEventListener('pointerdown',e=>{
  hideTip();
  if(!popup.contains(e.target)){
   closePopup();
   if(inDesk())selectShortcut(e.target.closest('.personFile[data-case]'))
  }
 },true);
 document.addEventListener('dragstart',e=>{if(inFOS()&&e.target.closest('img,a,svg,.personFile,canvas'))e.preventDefault()});
 function isText(el){return el?.matches('textarea,input:not([type=checkbox],[type=range],[type=file])')}
 let useCopyEvent=false;
 async function copyText(s){
  if(!s)return false;
  try{await navigator.clipboard.writeText(s);useCopyEvent=false;report('Скопировано');return true}
  catch{useCopyEvent=true;report('Копирование недоступно. Нажмите Ctrl+C.');return false}
 }
 function editRows(el){
  const start=el.selectionStart,end=el.selectionEnd,text=el.value.slice(start,end),writable=!el.readOnly&&!el.disabled;
  const value=el.value;
  function replace(next){
   if(!el.isConnected||value!==el.value)return;
   el.focus({preventScroll:true});
   const max=el.maxLength<0?1000000:el.maxLength;
   el.setRangeText(next.slice(0,Math.max(0,max-el.value.length+end-start)),start,end,'end');
   el.dispatchEvent(new Event('input',{bubbles:true}))
  }
  return [
   ['Вырезать',writable&&text?async()=>{if(await copyText(text))replace('')}:null,'Ctrl+X'],
   ['Копировать',text?()=>copyText(text):null,'Ctrl+C'],
   ['Вставить',writable?async()=>{
    try{const content=await navigator.clipboard.readText();if(content)replace(content);else report('В буфере нет текста')}
    catch{el.focus();report('Нажмите Ctrl+V для вставки')}
   }:null,'Ctrl+V'],
   ['Удалить',text&&writable?()=>replace(''):null,'Del'],null,
   ['Выделить всё',()=>{el.focus();el.select()},'Ctrl+A']
  ]
 }
 function textBlock(el){
  return el.closest('.extract,.sheet,.recordText,.memo,.dataGroup,#terminal,.staffMeta,#staffDetail,.idLabel,#catalog,#msg,.noticeBody')
 }
 // Keep document selection out of the system Selection object. Browser mini menus
 // can open on mouse-up even if the contextmenu event was cancelled.
 const manual=!!(CSS.highlights&&window.Highlight&&(document.caretPositionFromPoint||document.caretRangeFromPoint));
 let marked,dragText,holdText;
 function endDrag(){clearTimeout(holdText);dragText=null}
 function clearMark(){
  marked=null;endDrag();
  if(manual)CSS.highlights.delete('fos-text')
 }
 function mark(area,range,whole=false){
  if(range.collapsed){marked=null;CSS.highlights.delete('fos-text');return}
  marked={area,range,whole};
  CSS.highlights.set('fos-text',new Highlight(range))
 }
 function selectedText(){
  if(!manual)return window.getSelection().toString();
  if(!marked||!marked.area.isConnected||!marked.area.getClientRects().length)return '';
  if(marked.whole)return marked.area.innerText;
  const fragment=marked.range.cloneContents();
  fragment.querySelectorAll('[hidden],script,style').forEach(el=>el.remove());
  for(const el of fragment.querySelectorAll('p,br,dd,dt,legend,tr,h1,h2,li,div'))el.after('\n');
  for(const el of fragment.querySelectorAll('td,th'))el.after('\t');
  return fragment.textContent.replace(/\n{3,}/g,'\n\n').replace(/^\n+|[\t\n]+$/g,'')
 }
 function selectBlock(el){
  const r=document.createRange();r.selectNodeContents(el);
  if(manual)return mark(el,r,true);
  const s=window.getSelection();s.removeAllRanges();s.addRange(r)
 }
 function caret(area,x,y){
  const b=area.getBoundingClientRect();
  x=Math.max(b.left+1,Math.min(x,b.right-1));y=Math.max(b.top+1,Math.min(y,b.bottom-1));
  const p=document.caretPositionFromPoint?.(x,y);
  let r;
  if(p){r=document.createRange();r.setStart(p.offsetNode,p.offset);r.collapse(true)}
  else r=document.caretRangeFromPoint?.(x,y);
  if(r&&area.contains(r.startContainer))return r;
 }
 function markWord(area,x,y){
  const r=caret(area,x,y),n=r?.startContainer;
  if(n?.nodeType!==Node.TEXT_NODE)return;
  for(const m of n.data.matchAll(/[\p{L}\p{M}\p{N}_-]+/gu)){
   const end=m.index+m[0].length;
   if(m.index<=r.startOffset&&r.startOffset<=end){
    r.setStart(n,m.index);r.setEnd(n,end);mark(area,r);return
   }
  }
 }
 if(manual){
  root.classList.add('fosSelection');
  document.addEventListener('selectstart',e=>{
   if(inFOS()&&!e.target.closest?.('input,textarea,[contenteditable=true]'))e.preventDefault()
  });
  document.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||popup.contains(e.target))return;
   if(e.button===2&&marked&&[...marked.range.getClientRects()].some(r=>
    e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom))return;
   clearMark();
   if(!inFOS()||e.button!==0||e.target.closest('button,a,input,textarea,select,summary,.title'))return;
   const area=textBlock(e.target);if(!area)return;
   const anchor=caret(area,e.clientX,e.clientY);if(!anchor)return;
   dragText={area,anchor,pointer:e.pointerId,x:e.clientX,y:e.clientY};
   if(e.pointerType==='touch')holdText=setTimeout(()=>{
    if(!dragText||!area.isConnected||!popup.hidden)return;
    markWord(area,e.clientX,e.clientY);
    openPopup(contextRows(e.target),e.clientX,e.clientY+14)
   },510)
  },true);
  document.addEventListener('pointermove',e=>{
   if(!dragText||dragText.pointer!==e.pointerId||!(e.buttons&1))return;
   const {area,anchor,x,y}=dragText;
   if(e.pointerType==='touch'){
    if(Math.hypot(e.clientX-x,e.clientY-y)>9)endDrag();
    return
   }
   if(Math.hypot(e.clientX-x,e.clientY-y)<3&&!marked)return;
   const end=caret(area,e.clientX,e.clientY);if(!end)return;
   const [a,b]=anchor.compareBoundaryPoints(Range.START_TO_START,end)<=0?[anchor,end]:[end,anchor];
   const range=a.cloneRange();range.setEnd(b.startContainer,b.startOffset);
   mark(area,range)
  },true);
  for(const type of ['pointerup','pointercancel'])document.addEventListener(type,endDrag,true);
  document.addEventListener('click',e=>{
   if(!inFOS()||e.detail<2||e.target.closest('a,button,input,textarea,.osMenu'))return;
   const area=textBlock(e.target);if(!area)return;
   if(e.detail===2)markWord(area,e.clientX,e.clientY);
   else selectBlock(e.target.closest('dd,dt,p,li,h1,h2')||area)
  });
  document.addEventListener('copy',e=>{
   if(!inFOS()||isText(e.target)||!e.clipboardData)return;
   const s=selectedText();if(!s)return;
   e.clipboardData.setData('text/plain',s);e.preventDefault()
  });
  document.addEventListener('close',clearMark,true);
  new MutationObserver(clearMark).observe(root,{attributes:true,attributeFilter:['data-phase']});
  addEventListener('blur',endDrag)
 }
 function contextRows(el,x,y){
  if(isText(el))return editRows(el);
  const paint=el.closest('#paintWindow');if(paint?.editMenu)return paint.editMenu();
  const link=el.closest('a[href]');
  if(link)return [['Открыть ссылку',()=>link.click()],['Копировать адрес',()=>copyText(link.href)]];
  const selection=selectedText();
  const block=textBlock(el);
  if(selection||block){
   const area=block||el;
   const text=selection||area.innerText;
   return [[selection?'Копировать':'Копировать текст',()=>copyText(text),'Ctrl+C'],
    ['Выделить всё',()=>selectBlock(area),'Ctrl+A']]
  }
  const shortcut=el.closest('.personFile[data-case]');
  if(inDesk()&&shortcut){
   selectShortcut(shortcut);
   const label=id('case-'+shortcut.dataset.case).dataset.title;
   const rows=[['Открыть',()=>shortcut.click()],null,['Копировать название',()=>copyText(label),'Ctrl+C'],
    ['Создать ярлык',()=>cloneShortcut(shortcut)],['Переместить',()=>beginMove(shortcut)]];
   if(shortcut.dataset.shortcut)rows.push(['Удалить ярлык',()=>{shortcut.remove();selected=null}]);
   return rows
  }
  const windowEl=el.closest('.fosWindow');
  if(windowEl)return [['Свернуть',()=>windowEl.querySelector('.bmin').click()],
   [windowEl.classList.contains('maximized')?'Восстановить':'Развернуть',()=>windowEl.querySelector('.bmax').click()],
   null,['Закрыть',()=>windowEl.querySelector('.close').click()]];
  if(inDesk()&&el.closest('#workspace,#bar')){
   return [['Управление персоналом',()=>id('staffIconButton').click()],null,
    ['Paint',()=>id('paintStart').click()],['Блокнот',()=>id('noteStart').click()],null,
    ['Упорядочить значки',arrange]]
  }
  return []
 }
 function onContext(e){
  if(!inFOS()||e.target.closest('.osMenu'))return;
  if(manual&&e.pointerType==='touch'&&!marked){
   const area=textBlock(e.target);
   if(area&&!e.target.closest('a,button,input,textarea'))markWord(area,e.clientX,e.clientY)
  }
  const rows=contextRows(e.target,e.clientX,e.clientY);
  if(rows.length)openPopup(rows,e.clientX,e.clientY,e.detail===0&&!e.clientX&&!e.clientY)
 }
 document.addEventListener('contextmenu',e=>{e.preventDefault();onContext(e)});
 document.addEventListener('keydown',e=>{
  if(!inFOS()||e.altKey||e.defaultPrevented||!popup.hidden)return;
  const el=e.target;
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'&&inDesk()&&document.querySelector('#noteWindow.active:not([hidden])')){
   e.preventDefault();saveNote();return
  }
  if((e.ctrlKey||e.metaKey)&&!isText(el)){
   if(e.code==='KeyA'){
    const block=textBlock(el)||(marked?.area.offsetWidth&&marked.area)||Array.from(document.querySelectorAll('dialog[open] .extract:not([hidden]),#sections .sheet:not([hidden]),#terminal')).find(n=>n.offsetWidth);
    if(block&&block.offsetWidth){e.preventDefault();selectBlock(block)}
    else if(inDesk())e.preventDefault()
   }
   if(e.code==='KeyC'){
    const text=selectedText();
    if(manual&&text&&!useCopyEvent&&navigator.clipboard?.writeText){e.preventDefault();copyText(text)}
    else if(selected&&inDesk()&&!text){e.preventDefault();copyText(id('case-'+selected.dataset.case).dataset.title)}
   }
  }
  if(e.key==='Escape'&&relocating){e.preventDefault();cancelMove()}
 });
 if(embedded)return;
 // Desktop files stay inside the simulation. Only a text command can copy a title out.
 function selectShortcut(el){
  selected?.classList.remove('chosen');selected=el;el?.classList.add('chosen')
 }
 const desktop=id('workspace');
 function position(el,x,y){
  const dx=Math.round(Math.max(0,Math.min(x,desktop.clientWidth-el.offsetWidth)));
  const dy=Math.round(Math.max(0,Math.min(y,desktop.clientHeight-el.offsetHeight)));
  el.classList.add('placed');el.style.setProperty('left',dx+'px','important');el.style.setProperty('top',dy+'px','important')
 }
 function cancelMove(){
  relocating?.classList.remove('iconMoving');relocating=null;
  desktop.classList.remove('placing');toast.hidden=true;visitor.refresh()
 }
 function beginMove(el){
  relocating=el;el.classList.add('iconMoving');desktop.classList.add('placing');
  report('Укажите новое место. Esc — отмена.');visitor.refresh()
 }
 function cloneShortcut(el){
  if(desktop.querySelectorAll('[data-shortcut]').length>=12)return report('Нет места для новых ярлыков');
  const twin=el.cloneNode(true);twin.removeAttribute('id');twin.dataset.shortcut=String(++copyN);
  twin.onclick=()=>openRecord(twin.dataset.case);
  twin.classList.remove('chosen');const label=twin.querySelector('span');
  label.lastChild.textContent='Ярлык '+copyN;
  desktop.append(twin);selectShortcut(twin);
  const rect=el.getBoundingClientRect();position(twin,rect.right+5,rect.top);
  beginMove(twin)
 }
 function arrange(){
  cancelMove();
  for(const el of desktop.querySelectorAll('.placed')){
   el.classList.remove('placed');el.style.removeProperty('left');el.style.removeProperty('top')
  }
  let n=0;
  for(const el of desktop.querySelectorAll('[data-shortcut]')){
   const rows=Math.max(1,Math.floor(desktop.clientHeight/(el.offsetHeight+6)));
   position(el,115+Math.floor(n/rows)*99,7+(n%rows)*(el.offsetHeight+6));n++
  }
 }
 addEventListener('resize',()=>{for(const el of desktop.querySelectorAll('.placed'))position(el,el.offsetLeft,el.offsetTop)});
 let motion=null,suppress;
 desktop.addEventListener('pointerdown',e=>{
  if(!inDesk()||e.button!==0||e.target.closest('.fosWindow,#secondPointer'))return;
  const el=e.target.closest('.personFile[data-case]');
  if(relocating){
   position(relocating,e.clientX-relocating.offsetWidth/2,e.clientY-relocating.offsetHeight/2);
   cancelMove();suppress=performance.now()+360;e.preventDefault();e.stopPropagation();return
  }
  if(!el)return;
  const r=el.getBoundingClientRect();
  motion={el,dx:e.clientX-r.left,dy:e.clientY-r.top,x:e.clientX,y:e.clientY,id:e.pointerId};
  el.setPointerCapture(e.pointerId)
 },true);
 desktop.addEventListener('pointermove',e=>{
  const a=motion;
  if(!a||e.pointerId!==a.id||(!a.moving&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<7))return;
  if(!a.moving){a.moving=true;a.el.classList.add('iconMoving');visitor.refresh()}
  position(a.el,e.clientX-a.dx,e.clientY-a.dy)
 });
 function drop(e){
  if(!motion||motion.id!==e.pointerId)return;
  if(motion.moving){motion.el.classList.remove('iconMoving');suppress=performance.now()+330;visitor.refresh()}
  motion=null
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])desktop.addEventListener(evt,drop,true);
 desktop.addEventListener('click',e=>{if(e.detail&&suppress>performance.now()){e.preventDefault();e.stopImmediatePropagation();suppress=0}},true);
 const filter=id('staffFilter'),choice=node('button','fosFilter',filter.selectedOptions[0].textContent);
 choice.type='button';choice.id='deptChoice';choice.setAttribute('aria-haspopup','menu');
 filter.hidden=true;filter.after(choice);
 document.querySelector('label[for="staffFilter"]').htmlFor='deptChoice';
 const update=()=>{choice.textContent=filter.selectedOptions[0].textContent};
 choice.onclick=()=>fromButton(choice,[...filter.options].map(opt=>[opt.textContent,()=>{filter.value=opt.value;filter.dispatchEvent(new Event('change'));update()},opt.selected?'✓':'']));
 filter.addEventListener('change',update);
 for(const btn of [id('resetFind'),id('staffStart'),id('staffIconButton')])btn.addEventListener('click',update);
 const memo=node('textarea','memoInput');memo.setAttribute('aria-label','Текст заметки');memo.spellcheck=false;memo.maxLength=1000000;
 function saveNote(){
  const url=URL.createObjectURL(new Blob(['\ufeff',memo.value],{type:'text/plain;charset=utf-8'}));
  const a=node('a');a.href=url;a.download='Заметка.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
 }
 function note(el){
  const bar=node('div','osTools');
  const save=node('button','','Сохранить .txt'),edit=node('button','','Правка');
  save.onclick=saveNote;
  edit.onpointerdown=e=>e.preventDefault();edit.onclick=()=>fromButton(edit,editRows(memo));
  bar.append(save,edit);
  const info=node('footer','osStatus','Текстовый документ');
  el.append(bar,memo,info);
  memo.oninput=()=>{info.textContent='Знаков — '+memo.value.length};
  memo.focus();
 }
 for(const b of document.querySelectorAll('[data-launch="note"]'))b.onclick=()=>{
  openFosApp('note','Блокнот','noteIcon',note);memo.focus()
 };
 id('switchUser').addEventListener('click',()=>{
  memo.value='';cancelMove();selectShortcut(null);
  desktop.querySelectorAll('[data-shortcut]').forEach(n=>n.remove());arrange()
 });
})();

