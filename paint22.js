'use strict';
(()=>{
 const {node,report,fromButton}=window.fosUI;
 let W=800,H=500;
 const canvas=node('canvas','paintPaper');
 canvas.width=W;canvas.height=H;canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Рисунок');canvas.id='paper22';
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 const palette=['#000000','#808080','#800000','#808000','#008000','#008080','#000080','#800080','#808040','#004040','#007fff','#8000ff','#804000','#ffffff','#c0c0c0','#ff0000','#ffff00','#00ff00','#00ffff','#0000ff','#ff00ff','#ffff80','#00ff80','#80ffff','#8080ff','#ff8040'];
 const tools=[
  ['pick','Выделить','<path stroke-dasharray="2 2" d="M2 4H18V16H2Z"/>'],
  ['erase','Ластик','<path fill="#ee819f" d="M2 12L11 3L18 8L10 17H7Z"/><path fill="#fff" d="M2 12L6 8L13 13L10 17H7Z"/>'],
  ['fill','Заливка','<path fill="#bbb" d="M2 10L10 2L17 9L9 17Z"/><path d="M6 9V2H9V7"/><path fill="#1145c7" d="M16 10L18 14V18H15V14Z"/>'],
  ['drop','Пипетка','<path fill="white" d="M2 18L4 13L13 4L16 7L7 16Z"/><path fill="#383838" d="M9 5L12 5L15 1L19 4L15 8V11Z"/>'],
  ['pen','Карандаш','<path fill="#ffdb43" d="M2 18L4 12L14 2L18 6L8 16Z"/><path fill="#f3a5bb" d="M12 4L16 1L19 4L16 8Z"/><path fill="#fff" d="M2 18L4 12L8 16Z"/>'],
  ['brush','Кисть','<path fill="#9d510e" d="M6 13L9 8L17 1L19 3L12 12L9 14Z"/><path fill="#112855" d="M1 18Q5 17 5 13Q7 9 10 12Q14 18 1 18Z"/>'],
  ['line','Линия','<path stroke-width="2" d="M2 18L18 2"/>'],
  ['box','Прямоугольник','<path stroke-width="1.6" d="M2 4H18V16H2Z"/>'],
  ['oval','Эллипс','<ellipse stroke-width="1.6" cx="10" cy="10" rx="8" ry="6"/>'],
  ['spray','Распылитель','<path fill="#8df" d="M2 10H8L10 12V18H2Z"/><path d="M4 10V7H8V10M10 6H12M13 3H14M16 4H18M14 7H16M17 9H19M12 10H13M15 12H16"/>']
 ];
 const undo=[],redo=[];
 let fg='#000000',bg='#ffffff',tool='pen',width=3,stroke=null,selection=null,version=0,dirty=false;
 let host,status,selectBox,bar,colors,preview,back,forward,toolLabel;
 let dimensions,device,handButton,zoomButton,bench,page;
 let usePressure=true,smooth=true,penOnly=false,hand=false,zoom=1,tx=0,ty=0;
 const contacts=new Map();
 let gesture=null;
 function blank(){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
 blank();
 function snapshot(){return ctx.getImageData(0,0,W,H)}
 function mark(before){
  undo.push(before);redo.length=0;
  while(undo.length>16||undo.reduce((sum,img)=>sum+img.data.byteLength,0)>52*1024*1024)undo.shift();
  changed()
 }
 function changed(){
  version++;dirty=true;update();host.querySelector('header strong').textContent='Безымянный * — Paint'
 }
 function rewind(from,to){
  if(!from.length||stroke)return;
  to.push(snapshot());const img=from.pop();
  if(img.width!==W)resizePaper(img.width,img.height);
  ctx.putImageData(img,0,0);setSelection(null);changed()
 }
 function update(){
  back.disabled=!undo.length;forward.disabled=!redo.length;
  for(const key of bar.querySelectorAll('button'))key.setAttribute('aria-pressed',String(key.dataset.tool===tool));
  preview.style.setProperty('--fore',fg);preview.style.setProperty('--back',bg);
  for(const key of colors.children)key.setAttribute('aria-pressed',String(key.dataset.color===fg));
  dimensions.textContent=W+' × '+H;
  handButton.setAttribute('aria-pressed',String(hand));bench.classList.toggle('panning',hand);
  toolLabel.textContent=hand?'Рука':tools.find(([id])=>id===tool)[1];
  canvas.dataset.tool=tool
 }
 function setSelection(rect){
  selection=rect;selectBox.hidden=!rect;
  if(rect)Object.assign(selectBox.style,{left:rect.x/W*100+'%',top:rect.y/H*100+'%',width:rect.w/W*100+'%',height:rect.h/H*100+'%'})
 }
 function choose(name){if(stroke)return;hand=false;tool=name;if(tool!=='pick')setSelection(null);update();canvas.focus({preventScroll:true})}
 function button(label,fn,cls=''){
  const b=node('button',cls,label);b.type='button';b.onclick=fn;return b
 }
 function clearArea(){
  if(stroke)return;
  mark(snapshot());
  const a=selection||{x:0,y:0,w:W,h:H};ctx.fillStyle=bg;ctx.fillRect(a.x,a.y,a.w,a.h);setSelection(null)
 }
 function blobFor(a){
  const temp=node('canvas');temp.width=a.w;temp.height=a.h;
  temp.getContext('2d').drawImage(canvas,a.x,a.y,a.w,a.h,0,0,a.w,a.h);
  return new Promise((ok,fail)=>temp.toBlob(s=>s?ok(s):fail(Error('PNG')),'image/png'))
 }
 const whole={x:0,y:0,w:W,h:H};
 function resizePaper(w,h){
  whole.w=canvas.width=W=w;whole.h=canvas.height=H=h;
  setSelection(null);view(1,0,0)
 }
 function enlarge(){
  if(stroke||W>=1600)return;
  const tmp=node('canvas');tmp.width=W;tmp.height=H;tmp.getContext('2d').drawImage(canvas,0,0);
  const before=snapshot();resizePaper(1600,1000);ctx.drawImage(tmp,0,0,W,H);mark(before)
 }
 function view(scale,x,y){
  zoom=Math.max(1,Math.min(8,scale));
  const limit=(v,d)=>Math.min(Math.max(0,d),Math.max(-Math.max(0,d),v));
  tx=limit(x,(page.offsetWidth*zoom-bench.clientWidth)/2+7);
  ty=limit(y,(page.offsetHeight*zoom-bench.clientHeight)/2+7);
  page.style.transform='translate('+tx+'px,'+ty+'px) scale('+zoom+')';
  zoomButton.textContent=Math.round(100*zoom)+'%';
  canvas.style.imageRendering=page.offsetWidth*zoom>W*1.5?'pixelated':'auto'
 }
 function scaleBy(k,x,y){
  if(stroke)return;
  const b=bench.getBoundingClientRect(),dx=(x??(b.left+b.width/2))-b.left-b.width/2,dy=(y??(b.top+b.height/2))-b.top-b.height/2;
  const factor=Math.min(8,Math.max(1,zoom*k))/zoom;
  view(zoom*factor,dx-(dx-tx)*factor,dy-(dy-ty)*factor)
 }
 // Two contacts navigate the page. A stylus always has priority over a resting palm.
 function navigable(surface){
  surface.addEventListener('pointerdown',e=>{
   if(e.pointerType==='pen'&&stroke?.kind==='touch'){cancel();contacts.clear();gesture=null}
   if(e.pointerType==='touch'&&(penOnly||stroke?.kind==='pen')){e.preventDefault();e.stopPropagation();return}
   if(e.pointerType!=='touch'&&!(hand||e.button===1))return;
   if(stroke&&stroke.kind!=='touch')return;
   if(contacts.size>=2){e.stopPropagation();return}
   contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(contacts.size===1&&!hand&&e.button!==1)return;
   e.preventDefault();e.stopPropagation();cancel();
   for(const id of contacts.keys())if(surface.isConnected&&surface.hasPointerCapture(id)===false){
    try{surface.setPointerCapture(id)}catch{}
   }
   const [a,b=a]=contacts.values(),r=surface.getBoundingClientRect();
   const x=(a.x+b.x)/2-r.left-r.width/2,y=(a.y+b.y)/2-r.top-r.height/2;
   gesture={x:x-tx,y:y-ty,dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),zoom,ox:r.left+r.width/2,oy:r.top+r.height/2,count:contacts.size}
  },true);
  surface.addEventListener('pointermove',e=>{
   if(!gesture||!contacts.has(e.pointerId))return;
   e.preventDefault();e.stopPropagation();
   if(contacts.size!==gesture.count)return;
   contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const [a,b=a]=contacts.values(),g=gesture;
   const factor=contacts.size===1?1:Math.max(1,Math.min(8,g.zoom*Math.hypot(a.x-b.x,a.y-b.y)/g.dist))/g.zoom;
   view(g.zoom*factor,(a.x+b.x)/2-g.ox-g.x*factor,(a.y+b.y)/2-g.oy-g.y*factor)
  },true);
  function lift(e){
   if(!contacts.delete(e.pointerId))return;
   if(!contacts.size)gesture=null
  }
  for(const name of ['pointerup','pointercancel'])surface.addEventListener(name,lift,true);
  surface.addEventListener('lostpointercapture',e=>{if(e.target===surface||!gesture)lift(e)},true);
  surface.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey||!e.deltaY)return;
   e.preventDefault();scaleBy(e.deltaY<0?1.25:.8,e.clientX,e.clientY)
  },{passive:false});
  const size=new ResizeObserver(()=>{if(surface===bench&&!host.hidden)view(zoom,tx,ty)});
  size.observe(surface);
  host.addEventListener('fosclose',()=>size.disconnect(),{once:true})
 }
 async function save(){
  const rev=version;
  try{
   const url=URL.createObjectURL(await blobFor(whole)),a=node('a');
   a.href=url;a.download='FOS-'+new Date().toISOString().replace(/[T:.]/g,'-').slice(0,19)+'.png';
   a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);
   if(version===rev){dirty=false;host.querySelector('header strong').textContent='Рисунок — Paint'}
   report('Рисунок передан в загрузки')
  }catch{report('Не удалось сохранить PNG')}
 }
 async function copy(cut=false){
  const rev=version,a=selection;
  try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':blobFor(a||whole)})]);
   if(cut&&rev===version&&selection===a&&host.isConnected)clearArea();
   report('Изображение скопировано')
  }catch{report('Не удалось скопировать. Сохраните рисунок в PNG.')}
 }
 async function insert(file){
  if(!file||file.type!=='image/png')return report('В буфере нет рисунка PNG');
  if(file.size>12582912)return report('Слишком большой файл');
  const target=host,rev=version;
  try{
   const header=new DataView(await file.slice(0,24).arrayBuffer());
   if(header.getUint32(0)!==0x89504e47||header.getUint32(4)!==0x0d0a1a0a||header.getUint32(12)!==0x49484452)throw Error('PNG');
   if(header.getUint32(16)>4096||header.getUint32(20)>4096)return report('Максимальный размер — 4096 × 4096');
   const img=await createImageBitmap(file);
   try{
    if(!target.isConnected||target!==host||stroke||rev!==version||!isActive())return;
    const k=Math.min(1,W/img.width,H/img.height),w=Math.max(1,Math.round(k*img.width)),h=Math.max(1,Math.round(k*img.height));
    mark(snapshot());ctx.drawImage(img,0,0,w,h);choose('pick');setSelection({x:0,y:0,w,h})
   }finally{img.close()}
  }catch{report('Не удалось прочитать изображение')}
 }
 async function paste(){
  try{
   const items=await navigator.clipboard.read();
   const item=items.find(it=>it.types.includes('image/png'));
   if(!item)return report('В буфере нет рисунка PNG');
   await insert(await item.getType('image/png'))
  }catch{report('Нажмите Ctrl+V для вставки')}
 }
 function selectAll(){choose('pick');setSelection({...whole})}
 function items(){return [
  ['Отменить',undo.length?()=>rewind(undo,redo):null,'Ctrl+Z'],
  ['Повторить',redo.length?()=>rewind(redo,undo):null,'Ctrl+Y'],null,
  ['Вырезать',()=>copy(true),'Ctrl+X'],['Копировать',()=>copy(false),'Ctrl+C'],['Вставить',paste,'Ctrl+V'],
  ['Выделить всё',selectAll,'Ctrl+A'],['Очистить',clearArea,'Del'],null,['Сохранить PNG',save]
 ]}
 function flood(x,y,color){
  const im=snapshot(),d=im.data,start=(y*W+x)*4;
  const r=d[start],g=d[start+1],b=d[start+2],rgb=parseInt(color.slice(1),16);
  if(rgb===((r<<16)|(g<<8)|b))return;
  const queue=new Int32Array(W*H);let count=0;
  function put(n){
   const j=n*4;
   if(d[j]!==r||d[j+1]!==g||d[j+2]!==b)return;
   d[j]=rgb>>16;d[j+1]=(rgb>>8)&255;d[j+2]=rgb&255;queue[count++]=n
  }
  put(y*W+x);
  for(let i=0;i<count;i++){
   const n=queue[i];if(n%W)put(n-1);if(n%W<W-1)put(n+1);if(n>=W)put(n-W);if(n<W*(H-1))put(n+W)
  }
  ctx.putImageData(im,0,0)
 }
 function point(e,r=canvas.getBoundingClientRect()){
  const u=Math.min(W-.01,Math.max(0,(e.clientX-r.left)*W/r.width));
  const v=Math.min(H-.01,Math.max(0,(e.clientY-r.top)*H/r.height));
  const force=e.pointerType!=='mouse'&&usePressure&&e.pressure>0?e.pressure:.5;
  return {x:Math.floor(u),y:Math.floor(v),u,v,force}
 }
 // Fit adjacent samples with quadratic midpoints and interpolate the nib width.
 function ink(a,p,end){
  const last=a.last,size=a.size,f=usePressure&&a.kind!=='mouse';
  const radius=f?Math.max(.7,size*(.16+1.68*p.force)):size;
  const tip=a.tip||{u:last.u,v:last.v,w:radius};
  const w=end?tip.w:tip.w+(radius-tip.w)*.58;
  const round=smooth&&a.mode!=='erase';
  const u=round&&!end?(last.u+p.u)/2:p.u,v=round&&!end?(last.v+p.v)/2:p.v;
  const steps=Math.max(1,Math.min(96,Math.ceil(Math.hypot(u-tip.u,v-tip.v)/3)));
  let x=tip.u,y=tip.v;
  ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=a.color;
  if(!a.tip){
   ctx.beginPath();ctx.arc(x,y,radius/2,0,Math.PI*2);ctx.fill()
  }
  for(let i=1;i<=steps;i++){
   const t=i/steps,s=1-t;
   const nx=round?s*s*tip.u+2*t*s*last.u+t*t*u:tip.u+t*(u-tip.u);
   const ny=round?s*s*tip.v+2*t*s*last.v+t*t*v:tip.v+t*(v-tip.v);
   if(nx!==x||ny!==y){
    ctx.lineWidth=tip.w+(w-tip.w)*t;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(nx,ny);ctx.stroke()
   }
   x=nx;y=ny
  }
  a.tip={u,v,w};a.last=p
 }
 function draw(p,end=false){
  const a=stroke;if(!a)return;
  if(a.free){ink(a,p,end);return}
  if(a.mode==='fill'||a.mode==='drop')return;
  const dx=p.x-a.x,dy=p.y-a.y;
  if(a.drag){
   const {x,y,w,h}=a.rect;
   ctx.putImageData(a.before,0,0);
   const X=Math.max(0,Math.min(W-w,x+dx)),Y=Math.max(0,Math.min(H-h,y+dy));
   ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);ctx.putImageData(a.fragment,X,Y);
   setSelection({x:X,y:Y,w,h});return
  }
  if(tool==='pick'){
   setSelection({x:Math.min(p.x,a.x),y:Math.min(p.y,a.y),w:Math.abs(dx)+1,h:Math.abs(dy)+1});return
  }
  ctx.lineWidth=width*(tool==='brush'?3:tool==='erase'?5:1);
  ctx.strokeStyle=ctx.fillStyle=tool==='erase'?bg:a.color;ctx.lineCap=ctx.lineJoin='round';
  if(tool==='spray'){
   for(let i=0;i<38;i++){
    const angle=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*(width+6);
    ctx.fillRect(Math.floor(p.x+r*Math.cos(angle)),Math.floor(p.y+r*Math.sin(angle)),1,1)
   }
  }else if(['line','box','oval'].includes(tool)){
   ctx.putImageData(a.before,0,0);ctx.beginPath();
   if(tool==='box')ctx.rect(a.x,a.y,dx,dy);
   if(tool==='oval')ctx.ellipse(a.x+dx/2,a.y+dy/2,Math.abs(dx)/2,Math.abs(dy)/2,0,0,Math.PI*2);
   if(tool==='line'){ctx.moveTo(a.x,a.y);ctx.lineTo(p.x,p.y)}
   ctx.stroke()
  }else{
   const d=ctx.lineWidth%2?.5:0;
   ctx.beginPath();ctx.moveTo(a.last.x+d,a.last.y+d);ctx.lineTo(p.x+d,p.y+d);ctx.stroke()
  }
  a.last=p
 }
 canvas.onpointerdown=e=>{
  const eraser=e.pointerType==='pen'&&(e.button===5||!!(e.buttons&32));
  if(hand||gesture||stroke||(!eraser&&e.button!==0))return;
  e.preventDefault();canvas.focus({preventScroll:true});const p=point(e),mode=eraser?'erase':tool;
  device.textContent=e.pointerType==='pen'?'Перо':e.pointerType==='touch'?'Палец':'Мышь';
  canvas.setPointerCapture(e.pointerId);
  const size=width*(mode==='brush'?3:mode==='erase'?5:1);
  stroke={...p,pointer:e.pointerId,kind:e.pointerType,mode,size,free:['brush','pen','erase'].includes(mode),before:snapshot(),last:p,color:mode==='erase'?bg:fg,rect:selection};
  const a=selection;
  if(mode==='pick'&&a&&p.x>=a.x&&p.x<a.x+a.w&&p.y>=a.y&&p.y<a.y+a.h){
   stroke.drag=true;stroke.fragment=ctx.getImageData(a.x,a.y,a.w,a.h)
  }
  draw(p)
 };
 canvas.onpointermove=e=>{
  const r=canvas.getBoundingClientRect(),p=point(e,r);status.textContent=p.x+', '+p.y;
  if(stroke?.pointer!==e.pointerId)return;
  const samples=stroke.free&&e.getCoalescedEvents?.();
  if(samples?.length){for(const sample of samples)draw(point(sample,r))}
  else draw(p)
 };
 canvas.onpointerup=e=>{
  if(stroke?.pointer!==e.pointerId)return;
  const p=point(e),a=stroke;
  if(a.mode==='drop'){
   const [r,g,b]=ctx.getImageData(p.x,p.y,1,1).data;
   fg='#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');stroke=null;choose('pen');return
  }
  if(a.mode==='fill')flood(p.x,p.y,fg);else draw(p,true);
  if(a.mode!=='pick'||a.drag)mark(a.before);
  else if(selection?.w<2&&selection?.h<2)setSelection(null);
  stroke=null
 };
 function cancel(){
  if(!stroke)return;
  ctx.putImageData(stroke.before,0,0);setSelection(stroke.rect);stroke=null
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(stroke?.pointer===e.pointerId)cancel()};
 function release(){cancel();contacts.clear();gesture=null}
 window.addEventListener('blur',release);
 function isActive(){
  return host?.isConnected&&!host.hidden&&!host.classList.contains('arcade')&&host.classList.contains('active')&&document.body.dataset.phase==='workspace'&&
   !document.querySelector('dialog[open],#menu:not([hidden]),.osMenu:not([hidden])')
 }
 document.addEventListener('keydown',e=>{
  if(!isActive()||e.altKey||e.target.matches('input,textarea,select'))return;
  if(e.key==='Escape'&&(stroke||selection)){
   e.stopImmediatePropagation();e.preventDefault();cancel();setSelection(null);return
  }
  if(stroke)return;
  if(e.key==='Delete'&&selection){e.preventDefault();clearArea();return}
  if(!e.ctrlKey&&!e.metaKey)return;
  const command={KeyS:save,KeyC:()=>copy(),KeyX:()=>copy(true),KeyA:selectAll,KeyZ:()=>rewind(undo,redo),KeyY:()=>rewind(redo,undo)}[e.code];
  if(command){e.preventDefault();command()}
 },true);
 document.addEventListener('paste',e=>{
  if(!isActive()||e.target.matches('input,textarea,select')||!e.isTrusted)return;
  e.preventDefault();insert([...e.clipboardData.files].find(f=>f.type==='image/png'))
 });
 function build(el){
  host=el;el.editMenu=items;
  const menus=node('div','osTools');
  const file=button('Файл',()=>fromButton(file,[['Создать',()=>{setSelection(null);clearArea()}],['Увеличить холст до 1600 × 1000',W<1600?enlarge:null],['Сохранить на диск FOS…',()=>canvas.toBlob(blob=>{if(blob)window.fosDrive.save('image',blob)},'image/png')],['Сохранить как PNG…',save]]));
  const edit=button('Правка',()=>fromButton(edit,items()));
  back=button('↶',()=>rewind(undo,redo),'undo');forward=button('↷',()=>rewind(redo,undo),'undo');
  back.title='Отменить';forward.title='Повторить';
  const saveBtn=button('Сохранить PNG',save,'savePNG');
  saveBtn.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#101012" d="M1 1H13L15 3V15H1Z"/><path fill="#525292" d="M2 2H13L14 4V14H2Z"/><path fill="#eee" d="M4 2H11V6H4ZM4 9H12V15H4Z"/><path d="M8 2H10V6H8Z"/></svg>');
  const check=value=>value?'✓  ':'　 ';
  const tablet=button('Планшет',()=>fromButton(tablet,[
   [check(!penOnly)+'Рисовать пальцем и пером',()=>{penOnly=false;device.textContent='Авто'}],
   [check(penOnly)+'Перо без касаний ладонью',()=>{penOnly=true;device.textContent='Перо'}],null,
   [check(usePressure)+'Учитывать нажим',()=>{usePressure=!usePressure}],
   [check(smooth)+'Сглаживать штрихи',()=>{smooth=!smooth}],null,
   ['Два пальца — масштаб и сдвиг',null]
  ]));
  tablet.classList.add('tabletMenu');
  menus.append(file,edit,tablet,back,forward,saveBtn);
  const viewBar=node('div','artView');
  handButton=button('Рука',()=>{if(!stroke){hand=!hand;update()}},'handMode');
  handButton.title='Перемещать холст';
  device=node('span','paintDevice',penOnly?'Перо':'Авто');device.title='Последний способ ввода';
  const minus=button('−',()=>scaleBy(.5)),plus=button('+',()=>scaleBy(2));
  minus.setAttribute('aria-label','Уменьшить холст');plus.setAttribute('aria-label','Приблизить холст');
  zoomButton=button('100%',()=>{if(!stroke)view(1,0,0)},'artScale');zoomButton.title='Вписать холст в окно';
  const thick=node('input','nibWidth');thick.type='range';thick.min=1;thick.max=32;thick.value=width;thick.setAttribute('aria-label','Размер кисти');
  const sizeValue=node('span','nibLabel');
  viewBar.append(device,thick,sizeValue,handButton,minus,zoomButton,plus);
  const mid=node('div','artMid'),side=node('aside','artSide');
  bar=node('div','artTools');
  for(const [name,label,body] of tools){
   const key=button('',()=>choose(name));key.dataset.tool=name;key.title=label;key.setAttribute('aria-label',label);
   key.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="#111" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
   bar.append(key)
  }
  const sizes=node('div','artWidths');
  function setWidth(n){
   width=n;thick.value=n;sizeValue.textContent=n+' пкс';
   for(const b of sizes.children)b.setAttribute('aria-pressed',String(Number(b.dataset.width)===n))
  }
  thick.oninput=()=>setWidth(Number(thick.value));
  for(const n of [1,3,6,10]){
   const btn=button('',()=>setWidth(n));btn.dataset.width=n;
   btn.setAttribute('aria-label','Толщина '+n);btn.setAttribute('aria-pressed',String(n===width));
   const stroke=node('i');stroke.style.height=n+'px';btn.append(stroke);sizes.append(btn)
  }
  setWidth(width);side.append(bar,sizes);
  bench=node('div','workbench');page=node('div','paperEdge');
  selectBox=node('i','areaMark');selectBox.hidden=true;
  page.append(canvas,selectBox);bench.append(page);
  mid.append(side,bench);
  const paletteBar=node('div','paletteBar');
  preview=button('',()=>{[fg,bg]=[bg,fg];update()},'colorPreview');preview.title='Поменять цвета местами';
  colors=node('div','palette');
  for(const color of palette){
   const c=button('',()=>{fg=color;update()});c.dataset.color=color;c.style.backgroundColor=color;
   c.setAttribute('aria-label',color);
   c.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();bg=color;update()};colors.append(c)
  }
  paletteBar.append(preview,colors);
  const line=node('footer','osStatus artInfo');toolLabel=node('span');status=node('span','','0, 0');
  dimensions=node('span');line.append(toolLabel,status,dimensions);
  el.append(menus,viewBar,mid,paletteBar,line);
  window.installArcade(el,menus);
  navigable(bench);hand=false;view(1,0,0);
  if(dirty)el.querySelector('header strong').textContent='Безымянный * — Paint';
  setSelection(null);update();canvas.focus({preventScroll:true});
  el.addEventListener('fosclose',()=>{release();setSelection(null)})
 }
 document.querySelectorAll('[data-launch="paint"]').forEach(b=>b.onclick=()=>openFosApp('paint','Paint','paintIcon',build));
 document.getElementById('switchUser').addEventListener('click',()=>{
  release();fg='#000000';bg='#ffffff';tool='pen';undo.length=redo.length=0;
  whole.w=canvas.width=W=800;whole.h=canvas.height=H=500;blank();version++;dirty=false
 })
})();

