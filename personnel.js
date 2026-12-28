'use strict';
(()=>{
const directory=by('personnel'),input=by('staffFind'),filter=by('staffFilter'),rows=by('staffRows');
const tasks=document.createElement('div');tasks.id='apps';by('resumeFile').before(tasks);
const sessions=new Map(),normal=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,'');
const employees=all('template[id^="case-"]').map(t=>{
 const key=t.id.slice(5),tree=t.content,fields={};
 for(const dt of tree.querySelectorAll('#sheet1 dt'))fields[dt.textContent.trim()]=dt.nextElementSibling.textContent.trim();
 const full=tree.querySelector('h1').textContent,[first,...family]=full.split(' ');
 const name=family.join(' ')+' '+first,dept=t.dataset.dept,code=fields['Код сотрудника']||fields['Служебный номер']||'';
 const label=tree.querySelector('.idLabel>div').textContent;
 const rank=fields['Звание']||'—',access=fields['Уровень допуска'],position=fields['Должность'];
 const badge=dept.includes('безопасности')?'sbBadge':dept.includes('биохимии')?'labBadge':'neuroBadge';
 const site=t.dataset.site;
 const search=normal([name,full,fields['Фамилия, имя, отчество']||'',t.dataset.title,dept,code,label,site,rank,position,key,t.dataset.aliases].join(' '));
 return {key,dept,full,name,rank,access,position,code,label,site,badge:t.dataset.badge||badge,search,photo:tree.querySelector('.scan img,.blankPortrait svg')};
});
for(const dept of new Set(employees.map(e=>e.dept).sort()))filter.add(new Option(dept,dept));
let current=null,sort='name',order=1,visible=[],selected;
const modes=all('#personnel [data-sort]');
const head=modes[1];head.parentElement.dataset.small='1';head.setAttribute('aria-label','Отдел');
function activate(w){
 if(!w||phase!=='workspace')return;
 menu.hidden=true;
 w.el.hidden=false;current=w;
 const other=[...sessions.values()].filter(x=>x!==w).sort((a,b)=>a.z-b.z);
 [...other,w].forEach((a,i)=>{
  a.z=i+3;a.el.style.zIndex=a.z;a.el.classList.toggle('active',a===w);
  a.task.classList.toggle('active',a===w);a.task.setAttribute('aria-pressed',String(a===w))
 });
 w.task.scrollIntoView({block:'nearest',inline:'nearest'});
 document.title=w.title+' — FOS';
}
function dismiss(w,close=false){
 w.el.hidden=true;w.task.classList.remove('active');w.task.setAttribute('aria-pressed','false');
 if(close){
  w.el.dispatchEvent(new Event("fosclose"));
  w.task.remove();sessions.delete(w.key);
  if(w.el===directory){input.value='';filter.value='';sort='name';order=1;selected=null;w.el.classList.remove('maximized');w.el.removeAttribute('style')}
  else w.el.remove()
 }
 if(w===current){
  current=null;
  const next=[...sessions.values()].filter(a=>!a.el.hidden).sort((a,b)=>b.z-a.z)[0];
  if(next)activate(next);else document.title='Рабочий стол — Зона 25';
 }
}
function attach(el,key,title,short,ico){
 const task=document.createElement('button');task.innerHTML=icon(ico)+'<span></span>';
 task.querySelector('span').textContent=short;task.title=title;task.setAttribute('aria-label',title);tasks.append(task);
 const w={el,key,title,task,z:0};sessions.set(key,w);
 const header=el.querySelector('header'),max=header.querySelector('.bmax');
 const zoomPanel=()=>{
  const large=el.classList.toggle('maximized');
  max.title=large?'Восстановить размер':'Развернуть';max.setAttribute('aria-label',max.title)
 };
 task.onclick=()=>current===w?dismiss(w):activate(w);
 header.querySelector('.close').onclick=()=>dismiss(w,true);
 header.querySelector('.bmin').onclick=()=>dismiss(w);
 max.onclick=zoomPanel;
 header.ondblclick=e=>{if(!e.target.closest('button')&&!smallReader.matches)zoomPanel()};
 el.onpointerdown=()=>{if(current!==w)activate(w)};
 header.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0||smallReader.matches||el.classList.contains('maximized'))return;
  const b=el.getBoundingClientRect(),dx=e.clientX-b.x,dy=e.clientY-b.y;
  header.setPointerCapture(e.pointerId);
  header.onpointermove=event=>{
   if(!header.hasPointerCapture(event.pointerId))return;
   el.style.transform='none';
   el.style.left=Math.max(0,Math.min(event.clientX-dx,workspace.clientWidth-el.offsetWidth))+'px';
   el.style.top=Math.max(0,Math.min(event.clientY-dy,workspace.clientHeight-el.offsetHeight))+'px';
  }
 };
 activate(w);return w
}
addEventListener('resize',()=>{for(const {el} of sessions.values()){el.style.left=el.style.top=el.style.transform=''}});
const baseCase=doc.cloneNode(true),baseExhibit=exhibit.cloneNode(true);
function openPerson(person){
 if(!person||phase!=='workspace')return;
 const {key,full,name}=person,existing=sessions.get(key);
 rememberDesktop(key);
 if(existing){activate(existing);existing.el.querySelector('iframe').focus();return}
 const el=document.createElement('section'),title='Личное дело — '+full;
 el.className='win fosWindow viewer';el.setAttribute('aria-label',title);
 const header=directory.querySelector('header').cloneNode(true);
 header.querySelector('strong').textContent=title;header.querySelector('use').setAttribute('href','#doc');
 header.querySelector('.bmax').title='Развернуть';header.querySelector('.bmax').setAttribute('aria-label','Развернуть');
 const offset=(sessions.size-1)*3;
 el.style.left=(45+offset)+'%';el.style.top=(46+offset)+'%';
 const frame=document.createElement('iframe');frame.title=title;
 el.append(header);workspace.append(el);
 const w=attach(el,key,title,name.split(' ')[0],person.badge);
 w.task.dataset.initial=name[0];
 // Reuse the full reader in an isolated document so tabs, zoom and scroll stay independent.
 frame.fos={key,source:by('case-'+key),reader:baseCase,dialog:baseExhibit,symbols:$('body>svg'),fx,activate:()=>activate(w),close:()=>dismiss(w,true),fullscreen};
 frame.src='panel.html?v=26';el.append(frame);
}
function pick(item){
 selected=item;
 for(const row of rows.children){
  const on=row.dataset.id===item?.key;
  row.tabIndex=on?0:-1;row.setAttribute('aria-selected',String(on))
 }
 by('staffDetail').classList.toggle('empty',!item);by('openStaff').disabled=!item;
 by('staffSelection').textContent=item?[item.site,item.code,item.label===item.code?'':item.label].filter(Boolean).join('   /   '):'';
 if(!item)return;
 by('staffPicture').replaceChildren(item.photo.cloneNode(true));
 by('staffName').textContent=item.full;by('staffPosition').textContent=item.position;
 by('staffSite').textContent=item.site;by('openStaff').title='Открыть личное дело — '+item.full;
}
function render(){
 const terms=input.value.split(/\s+/).map(normal).filter(Boolean);
 visible=employees.filter(e=>(!filter.value||filter.value===e.dept)&&terms.every(t=>e.search.includes(t)));
 visible.sort((a,b)=>{
  const left=a[sort],right=b[sort];
  if(sort==='rank'&&left!==right){
   if(left==='—'||right==='—')return left==='—'?1:-1;
   const rank=['Сержант','Первый лейтенант'];return order*(rank.indexOf(left)-rank.indexOf(right))
  }
  return order*left.localeCompare(right,'ru',{numeric:true})||a.name.localeCompare(b.name,'ru')
 });
 for(const b of modes){
  if(sort===b.dataset.sort)b.parentElement.setAttribute('aria-sort',order===1?'ascending':'descending');
  else b.parentElement.removeAttribute('aria-sort')
 }
 rows.replaceChildren();
 for(const e of visible){
  const row=rows.insertRow();row.dataset.id=e.key;
  row.insertCell().textContent=e.name;
  const unit=row.insertCell();unit.innerHTML=icon(e.badge);unit.append(e.dept.replace('Отдел нейрокибернетики','Нейро\u00adкибернетика').replace('Отдел биохимии','Биохимия'));
  row.insertCell().textContent=e.rank;row.insertCell().textContent=e.access;
  row.onclick=()=>pick(e);row.ondblclick=()=>openPerson(e);
  row.onkeydown=ev=>{
   if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openPerson(e);return}
   if(!['ArrowDown','ArrowUp'].includes(ev.key))return;
   ev.preventDefault();const n=Math.max(0,Math.min(visible.length-1,visible.indexOf(e)+(ev.key==='ArrowDown'?1:-1)));
   pick(visible[n]);rows.children[n].focus()
  }
 }
 by('staffCount').textContent='Найдено '+visible.length+' из '+employees.length;
 by('noStaff').hidden=!!visible.length;
 pick(visible.includes(selected)?selected:visible[0])
}
function showStaff(){
 if(phase!=='workspace')return;
 const w=sessions.get('staff');
 if(w)activate(w);else{attach(directory,'staff','Управление персоналом','Персонал','staffIcon');render()}
 if(!smallReader.matches)input.focus()
}
by('staffStart').onclick=by('staffIconButton').onclick=showStaff;
by('openStaff').onclick=()=>openPerson(selected);
by('resetFind').onclick=()=>{input.value=filter.value='';render();input.focus()};
input.oninput=filter.onchange=render;
input.onkeydown=e=>{
 if(e.key==='Enter')openPerson(selected);
 if(e.key==='ArrowDown'&&selected){e.preventDefault();rows.querySelector('[aria-selected=true]').focus()}
};
for(const b of modes)b.onclick=()=>{order=sort===b.dataset.sort?-order:1;sort=b.dataset.sort;render()};
document.addEventListener('keydown',e=>{
 if(phase!=='workspace'||document.querySelector('dialog[open],.osMenu:not([hidden])')||!menu.hidden)return;
 if(e.key==='Escape'&&current){
  if(current.el===directory&&input.value){input.value='';render()}
  else dismiss(current,true);
  e.stopPropagation();e.preventDefault()
 }
},true);
// Use the very same task switcher, stacking and window mechanics for local tools.
window.openFosApp=(key,title,symbol,build)=>{
 if(phase!=='workspace')return;
 if(sessions.has(key)){activate(sessions.get(key));return}
 const el=document.createElement('section');
 el.className='win fosWindow utility '+key;
 el.id=key+'Window';el.setAttribute('aria-label',title);
 const head=directory.querySelector('header').cloneNode(true);
 head.querySelector('strong').textContent=title;
 head.querySelector('use').setAttribute('href','#'+symbol);
 head.querySelector('.bmax').title='Развернуть';
 el.append(head);workspace.append(el);
 const w=attach(el,key,title,title,symbol);
 w.task.dataset.initial=title[0];
 build(el);
};
by('switchUser').addEventListener('click',()=>{for(const w of [...sessions.values()])dismiss(w,true)});
})();
