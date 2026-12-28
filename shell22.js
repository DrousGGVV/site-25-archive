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
  const file=el.closest('[data-fos-item]');if(file?.commands)return file.commands();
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
   if(shortcut.dataset.shortcut)rows.push(['Удалить ярлык',()=>{shortcut.remove();selected=null;layout()}]);
   return rows
  }
  const other=el.closest('#blackfile,.personFile');
  if(inDesk()&&other)return [['Открыть',()=>other.click()],['Переместить',()=>beginMove(other)]];
  const windowEl=el.closest('.fosWindow');
  if(windowEl)return [['Свернуть',()=>windowEl.querySelector('.bmin').click()],
   [windowEl.classList.contains('maximized')?'Восстановить':'Развернуть',()=>windowEl.querySelector('.bmax').click()],
   null,['Закрыть',()=>windowEl.querySelector('.close').click()]];
  if(inDesk()&&el.closest('#workspace,#bar')){
   return [['Мой компьютер',()=>id('myComputer').click()],['Управление персоналом',()=>id('staffIconButton').click()],null,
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
 // A drag leaves the source in place until the drop. The translucent copy is
 // inert. Each visible file owns exactly one slot in the desktop grid.
 const buttons=()=>Array.from(desktop.querySelectorAll(':scope > button:is(.personFile,#blackfile):not([hidden])'));
 let grid=[],cellW,cellH,cols,rows,motion=null,suppress=0;
 const spots=new Map(),preferences=new Map();
 try{for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem('fos26:grid')||'{}')))if(Array.isArray(v)&&v.length===2&&v.every(n=>n>=0&&n<=1))preferences.set(k,v)}catch{}
 const guide=node('div','dropTarget');guide.hidden=true;desktop.append(guide);
 const saveGrid=()=>{try{localStorage.setItem('fos26:grid',JSON.stringify(Object.fromEntries(preferences)))}catch{}};
 function nearest(el,x,y){
  let dst,low=Infinity;
  for(const slot of grid){
   if(slot.owner&&slot.owner!==el)continue;
   const d=(slot.x-x)**2+(slot.y-y)**2;
   if(d<low){low=d;dst=slot}
  }
  return dst
 }
 function place(el,slot,persist=false){
  if(!slot)return;
  const old=spots.get(el);if(old)old.owner=null;
  slot.owner=el;spots.set(el,slot);
  el.style.setProperty('left',slot.x+'px','important');el.style.setProperty('top',slot.y+'px','important');
  if(persist&&el.id){
   preferences.set(el.id,[slot.c/Math.max(1,cols-1),slot.r/Math.max(1,rows-1)]);saveGrid()
  }
 }
 function layout(){
  if(!desktop.clientWidth||!desktop.clientHeight)return;
  const w=desktop.clientWidth,h=desktop.clientHeight,items=buttons(),n=items.length;
  cols=Math.max(2,Math.floor(w/(w<600?94:104)));
  rows=Math.max(2,Math.floor(h/(w<600?81:87)));
  if(h>497&&h<610&&w>340)rows=Math.max(7,rows);
  while(cols*rows<n){if(w/cols>h/rows*1.14)cols++;else rows++}
  cellW=Math.floor((w-4)/cols);cellH=Math.floor((h-4)/rows);
  const iconW=Math.min(116,cellW-2),iconH=Math.min(91,cellH-2);
  desktop.style.setProperty('--slotWidth',iconW+'px');desktop.style.setProperty('--slotHeight',iconH+'px');
  desktop.style.setProperty('--iconHeight',Math.max(14,Math.min(42,iconH-35))+'px');
  desktop.style.setProperty('--fileFont',Math.max(9,Math.min(14,Math.floor(iconW/7.55),Math.floor(iconH/5)))+'px');
  grid=[];spots.clear();
  for(let c=0;c<cols;c++)for(let r=0;r<rows;r++)grid.push({c,r,x:Math.round((c+.5)*w/cols-iconW/2),y:Math.round((r+.5)*h/rows-iconH/2)});
  const locate=(el,c,r)=>place(el,nearest(el,Math.round((c+.5)*w/cols-iconW/2),Math.round((r+.5)*h/rows-iconH/2)));
  for(const el of items){
   const pref=preferences.get(el.id);if(pref)locate(el,Math.round(pref[0]*(cols-1)),Math.round(pref[1]*(rows-1)))
  }
  const right={blackfile:0,lastSession:1,staffIconButton:rows-1,importantNote:rows-2};
  for(const [key,r] of Object.entries(right)){
   const el=id(key);if(items.includes(el)&&!spots.has(el))locate(el,cols-1,r)
  }
  const spare=grid.filter(s=>!s.owner).sort((a,b)=>{
   const rank=s=>s.c*rows+s.r+(s.c>0&&s.c<cols-1&&s.r*cellH<h*.23&&cols*rows>=n+3?100:0);
   return rank(a)-rank(b)
  });
  for(const el of items)if(!spots.has(el))place(el,spare.shift())
 }
 function cancelMove(){
  relocating?.classList.remove('iconMoving');relocating=null;
  desktop.classList.remove('placing');guide.hidden=true;toast.hidden=true;visitor.refresh()
 }
 function beginMove(el){
  relocating=el;el.classList.add('iconMoving');desktop.classList.add('placing');
  report('Укажите новое место. Esc — отмена.');visitor.refresh()
 }
 function cloneShortcut(el){
  if(desktop.querySelectorAll('[data-shortcut]').length>=12||!grid.some(s=>!s.owner))return report('Нет места для новых ярлыков');
  const twin=el.cloneNode(true);twin.removeAttribute('id');twin.dataset.shortcut=String(++copyN);
  twin.onclick=()=>openRecord(twin.dataset.case);
  twin.classList.remove('chosen');twin.querySelector('span').lastChild.textContent='Ярлык '+copyN;
  desktop.append(twin);selectShortcut(twin);place(twin,nearest(twin,el.offsetLeft+cellW,el.offsetTop));beginMove(twin)
 }
 function arrange(){cancelMove();preferences.clear();saveGrid();layout()}
 function hint(el,x,y){
  const cell=nearest(el,x,y);if(!cell)return;
  guide.hidden=false;guide.style.left=cell.x+'px';guide.style.top=cell.y+'px';return cell
 }
 function drop(e){
  if(!motion||e&&motion.id!==e.pointerId)return;
  const a=motion;motion=null;
  if(a.moving){
   if(e?.type==='pointerup')place(a.el,nearest(a.el,e.clientX-a.dx,e.clientY-a.dy),true);
   a.ghost.remove();guide.hidden=true;a.el.classList.remove('iconMoving');suppress=performance.now()+360;visitor.refresh()
  }
 }
 new ResizeObserver(()=>{drop();layout()}).observe(desktop);
 new MutationObserver(()=>{if(!desktop.hidden)layout()}).observe(desktop,{attributes:true,attributeFilter:['hidden']});
 desktop.addEventListener('pointerdown',e=>{
  if(!inDesk()||!e.isPrimary||e.button!==0||e.target.closest('.fosWindow,#otherWindow'))return;
  const el=e.target.closest('.personFile,#blackfile');
  if(relocating){
   place(relocating,nearest(relocating,e.clientX-relocating.offsetWidth/2,e.clientY-relocating.offsetHeight/2),true);
   cancelMove();suppress=performance.now()+360;e.preventDefault();e.stopPropagation();return
  }
  suppress=0;if(!el)return;
  const r=el.getBoundingClientRect();
  motion={el,dx:e.clientX-r.left,dy:e.clientY-r.top,x:e.clientX,y:e.clientY,id:e.pointerId};
  el.setPointerCapture(e.pointerId)
 },true);
 desktop.addEventListener('pointermove',e=>{
  if(relocating){hint(relocating,e.clientX-relocating.offsetWidth/2,e.clientY-relocating.offsetHeight/2);return}
  const a=motion;
  if(!a||e.pointerId!==a.id||(!a.moving&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<7))return;
  if(!a.moving){
   a.moving=true;
   const ghost=node('div','iconGhost');ghost.setAttribute('aria-hidden','true');
   ghost.append(...Array.from(a.el.children,c=>c.cloneNode(true)));desktop.append(ghost);a.ghost=ghost;
   a.el.classList.add('iconMoving');visitor.refresh()
  }
  const x=e.clientX-a.dx,y=e.clientY-a.dy;
  a.ghost.style.transform='translate('+x+'px,'+y+'px)';hint(a.el,x,y)
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])desktop.addEventListener(evt,drop,true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')drop()});
 addEventListener('blur',()=>drop());
 desktop.addEventListener('click',e=>{if(e.detail&&suppress>performance.now()){e.preventDefault();e.stopImmediatePropagation();suppress=0}},true);
 id('importantNote').onclick=()=>openFosApp('urgent','ВАЖНО!! — Блокнот','noteIcon',el=>{
  const field=node('textarea','memoInput');
  field.value='О ГОСПОДИ, У НАС Д КЛАСС НА СТАНОК НАМОТАЛО. Я НЕ МОГУ НАПИСАТЬ НА ПЕЙДЖЕР, НАДЕЮСЬ ЭТО КТО-ТО УВИДИТ!!';
  field.readOnly=true;field.setAttribute('aria-label','ВАЖНО!!');el.append(field);
  const bottom=node('footer','osStatus','Только чтение');el.append(bottom)
 });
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
  const disk=node('button','','На диск…');
  disk.onclick=()=>window.fosDrive.save('text',memo.value);
  bar.append(save,disk,edit);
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

