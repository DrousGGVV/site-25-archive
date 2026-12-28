'use strict';
(()=>{
const {node,report,fromButton}=fosUI,{button}=fosTools;
let db,items=[],view,clip,path='root',history=[],forward=[];
const fixed=(id,parent,name,pic='folder',run)=>({id,parent,name,pic,run,locked:true});
const tree=[
 fixed('root','','Мой компьютер','computer27'),
 fixed('c','root','Локальный диск (C:)','disk27'),
 fixed('d','root','Архив Фонда (D:)','disk27'),
 fixed('a','root','Дискета (A:)','floppy27'),
 fixed('bin','root','Корзина','bin27'),
 fixed('docs','c','Мои документы'),fixed('pics','c','Мои рисунки'),fixed('apps','c','Программы'),
 fixed('staff','d','Список сотрудников','staffIcon',()=>by('staffIconButton').click()),
 fixed('warning','d','ВАЖНО!!.txt','noteIcon',()=>by('importantNote').click()),
 fixed('dos','a','DOOM.EXE','dos',()=>{by('paintStart').click();if(!by('paintWindow').classList.contains('arcade'))document.querySelector('.dosKey').click()}),
 ...['paintStart','noteStart','calcStart','minesStart','dateStart','runStart'].map(k=>fixed(k,'apps',by(k).textContent,by(k).querySelector('use').getAttribute('href').slice(1),()=>by(k).click())),
 ...[...workspace.querySelectorAll('.personFile[data-case]')].map(e=>fixed('case_'+e.dataset.case,'d',by('case-'+e.dataset.case).content.querySelector('h1').textContent,'doc',()=>e.click()))
];
const get=id=>tree.find(f=>f.id===id)||items.find(f=>f.id===id);
const writable=id=>['c','docs','pics'].includes(id)||get(id)?.kind==='folder';
const rootName=id=>({c:'C:',d:'D:',a:'A:'})[id];
function address(id){
 const out=[];let f=get(id);
 while(f&&f.id!=='root'&&out.length<64){out.unshift(rootName(f.id)||f.name);f=get(f.parent)}
 return out.length?out.join('\\')+'\\':'Мой компьютер'
}
function connect(){
 if(!db)db=new Promise((ok,fail)=>{
  const req=indexedDB.open('FOS27',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('files',{keyPath:'id'});
  req.onsuccess=()=>ok(req.result);req.onerror=fail
 });
 return db
}
async function sync(value,remove=false){
 try{
  const conn=await connect();
  items=await new Promise((ok,fail)=>{
   const tx=conn.transaction('files',value?'readwrite':'readonly'),store=tx.objectStore('files');
   if(value){if(remove)store.delete(value.id);else store.put(value)}
   const req=store.getAll();tx.oncomplete=()=>ok(req.result);tx.onabort=fail
  });
  view?.();return true
 }catch{report('Диск FOS недоступен. Проверьте разрешение на хранение данных.');return false}
}
const titleFor={text:'Заметка.txt',image:'Рисунок.png',folder:'Новая папка'};
const ext={text:'.txt',image:'.png',folder:''};
const free=(p,n,except)=>![...items,...tree].some(f=>f.parent===p&&f.id!==except&&f.name.toLowerCase()===n.toLowerCase());
function unique(p,name,suffix){
 let i=2,guess=name;while(!free(p,guess))guess=name.slice(0,name.length-suffix.length)+' ('+(i++)+')'+suffix;
 return guess
}
function promptBox(title,label,start,submit){
 const dlg=node('dialog','fileDialog'),bar=node('header','title'),form=node('form'),ok=node('button','',start===null?'Удалить':'ОК'),msg=node('div','fileError');
 bar.append(node('strong','',title),button('',()=>dlg.close(),'close'));ok.type='submit';
 const field=node('input');field.type='text';field.maxLength=100;field.value=start||'';field.setAttribute('aria-label','Имя');
 form.append(node('div','',label));if(start!==null)form.append(field);
 form.append(msg,ok,button('Отмена',()=>dlg.close()));
 form.onsubmit=async e=>{e.preventDefault();if(ok.disabled)return;ok.disabled=true;const error=await submit(field.value.trim());if(!error)dlg.close();else{msg.textContent=error;ok.disabled=false;field.focus()}};
 dlg.append(bar,form);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
 if(start!==null){field.focus();field.setSelectionRange(0,start.lastIndexOf('.')>0?start.lastIndexOf('.'):start.length)}
}
async function save(kind,data,parent=kind==='image'?'pics':'docs',file=null){
 if(!await sync())return;
 const initial=file?.name||unique(parent,titleFor[kind],ext[kind]);
 promptBox(file?'Переименовать':kind==='folder'?'Создать папку':'Сохранить на диск FOS',address(parent),initial,async name=>{
  if(!name||/[\\/:*?"<>|]/.test(name)||/^\.+$/.test(name))return 'Недопустимое имя';
  if(!name.toLowerCase().endsWith(ext[kind]))name+=ext[kind];
  if(!free(parent,name,file?.id))return 'Это имя уже занято';
  const f=file?{...file,name}:{id:crypto.randomUUID(),parent,name,kind,data};
  if(!await sync(f))return 'Не удалось сохранить файл';
  if(!file&&kind!=='folder'){if(view)navigate(parent);report('Сохранено в '+address(parent)+name)}
 })
}
function download(f){
 const blob=f.kind==='image'?f.data:new Blob(['\ufeff',f.data],{type:'text/plain;charset=utf-8'});
 const a=node('a');a.href=URL.createObjectURL(blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function preview(f){
 const img=f.kind==='image',key='doc'+f.id;
 openFosApp(key,f.name,img?'snapshot':'noteIcon',el=>{
  el.classList.add('reader27');const tools=node('div','osTools'),foot=node('footer','osStatus');
  const content=node(img?'img':'textarea',img?'picture27':'memoInput');
  if(img){
   const url=URL.createObjectURL(f.data);content.src=url;content.alt=f.name;
   content.onload=()=>foot.textContent=content.naturalWidth+' × '+content.naturalHeight+'   ·   PNG';
   el.addEventListener('fosclose',()=>URL.revokeObjectURL(url),{once:true})
  }else{
   content.value=f.data;content.maxLength=1000000;content.spellcheck=false;content.setAttribute('aria-label','Текст документа');
   const write=async()=>{
    const now=get(f.id),data=content.value;
    if(!now||now.parent==='bin')return save('text',data);
    if(await sync({...now,data})&&data===content.value)foot.textContent='Сохранено на диске FOS'
   };
   tools.append(button('Сохранить',write));foot.textContent='Текстовый документ';
   content.oninput=()=>foot.textContent='Есть несохранённые изменения';
   content.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){e.preventDefault();write()}}
  }
  tools.append(button('Скачать',()=>download({...f,data:img?f.data:content.value})));
  el.append(tools,content,foot);if(!img)content.focus()
 })
}
function navigate(id,remember=true){
 if(!view){openDrive();if(!view)return}
 if(remember&&path!==id){history.push(path);forward=[]}
 path=id;view(true)
}
function open(f){
 if(f.parent==='bin')return restore(f);
 if(f.run)return f.run();
 if(f.locked||f.kind==='folder')navigate(f.id);else preview(f)
}
function restore(f){
 const parent=writable(f.old)?f.old:'docs';
 sync({...f,parent,name:unique(parent,f.name,ext[f.kind])})
}
function discard(f){
 if(items.some(x=>x.parent===f.id))return report('Сначала переместите содержимое папки');
 if(f.parent==='bin')promptBox('Корзина','Удалить навсегда «'+f.name+'»?',null,async()=>await sync(f,true)?'':'Ошибка удаления');
 else sync({...f,old:f.parent,parent:'bin'})
}
function paste(){
 const f=get(clip?.id);if(!f||!writable(path)||f.parent==='bin')return;
 for(let dir=get(path);dir;dir=get(dir.parent))if(dir.id===f.id)return report('Папку нельзя переместить в саму себя');
 if(clip.cut&&f.parent===path)return;
 sync({...f,parent:path,name:unique(path,f.name,ext[f.kind]),id:clip.cut?f.id:crypto.randomUUID()});
 clip=null
}
function commands(f){
 if(f.parent==='bin')return [['Восстановить',()=>restore(f)],['Удалить навсегда…',()=>discard(f)]];
 const rows=[['Открыть',()=>open(f)]];
 if(f.locked)return rows;
 const take=cut=>{clip={id:f.id,cut};view?.();report('Выберите папку и нажмите «Вставить»')};
 if(f.kind!=='folder')rows.push(['Скачать',()=>download(f)],['Копировать',()=>take(false)]);
 return [...rows,['Вырезать',()=>take(true)],['Переименовать',()=>save(f.kind,f.data,f.parent,f)],['В корзину',()=>discard(f)]]
}
function build(el){
 const nav=node('div','osTools driveNav'),line=node('div','address27'),addr=node('div'),find=node('input'),body=node('div','driveBody'),rail=node('aside'),list=node('div','fileList'),status=node('footer','osStatus');
 find.type='search';find.placeholder='Найти';find.setAttribute('aria-label','Поиск файлов');
 const back=button('◀',()=>{forward.push(path);navigate(history.pop(),false)}),next=button('▶',()=>{history.push(path);navigate(forward.pop(),false)}),up=button('Вверх',()=>navigate(get(path).parent));
 back.title='Назад';next.title='Вперёд';
 const create=button('Создать',()=>fromButton(create,[['Папка',()=>save('folder',null,path)],['Текстовый документ',()=>save('text','',path)]]));
 const put=button('Вставить',paste),mode=button('Список',()=>{list.classList.toggle('large27');mode.textContent=list.classList.contains('large27')?'Список':'Значки'});
 nav.append(back,next,up,create,put,mode);line.append(node('span','','Адрес'),addr,find);
 const routes=['root','docs','pics','apps','d','bin'];
 for(const id of routes){
  const f=get(id),b=button('',()=>navigate(id));b.innerHTML=icon(f.pic);b.append(f.name);b.dataset.route=id;rail.append(b)
 }
 body.append(rail,list);el.append(nav,line,body,status);
 list.classList.add('large27');
 view=(reset=false)=>{
  if(reset){find.value='';list.scrollTop=0}
  if(!get(path))path='root';
  const q=find.value.trim().toLowerCase();
  addr.textContent=address(path);addr.scrollLeft=addr.scrollWidth;
  next.disabled=!forward.length;back.disabled=!history.length;up.disabled=path==='root';
  create.disabled=!writable(path)||!!q;put.disabled=create.disabled||!clip||!get(clip.id);
  for(const b of rail.children)b.classList.toggle('here',b.dataset.route===path);
  list.replaceChildren();
  const files=[...tree,...items].filter(f=>q?f.parent&&f.parent!=='bin'&&f.name.toLowerCase().includes(q):f.parent===path);
  for(const f of files){
   const card=node('div','fileItem'),b=button('',()=>open(f),'fileOpen');
   b.innerHTML=icon(f.pic||({folder:'folder',image:'snapshot',text:'noteIcon'})[f.kind]);b.append(node('span','',f.name));
   card.dataset.fosItem=f.id;card.commands=()=>commands(f);
   card.append(b);if(!f.locked){const more=button('…',()=>fromButton(more,commands(f)),'more27');more.setAttribute('aria-label','Действия · '+f.name);card.append(more)}
   list.append(card)
  }
  if(!files.length)list.append(node('div','empty27',q?'Ничего не найдено':'Папка пуста'));
  status.textContent='Объектов: '+files.length+'     |     '+(q?'Поиск по имени':path==='bin'?'Нажмите на файл, чтобы восстановить':writable(path)?'На этом устройстве':'FOS 13.6')
 };
 find.oninput=()=>view();view();sync();
 el.addEventListener('fosclose',()=>{view=null;path='root';history=[];forward=[]},{once:true})
}
function openDrive(){openFosApp('computer','Мой компьютер','computer27',build)}
by('myComputer').onclick=by('computerStart').onclick=openDrive;
window.fosDrive={save};
})();
