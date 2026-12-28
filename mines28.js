'use strict';
(()=>{
const {node,fromButton}=fosUI,{button}=fosTools;
const flag='<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#161616" d="M9 1h1v11h3v1h2v2H2v-2h3v-1h4z"/><path fill="#d40916" d="M7 1h2v8H7V8H5V7H3V6H1V4h2V3h2V2h2z"/></svg>';
by('pc').insertAdjacentHTML('beforebegin','<symbol id="mine28" viewBox="0 0 16 16"><g shape-rendering="crispEdges"><path d="M7 0h2v3h2V2h2V1h2v2h-2v2h-1v2h4v2h-4v2h1v2h2v2h-2v-2h-2v-1H9v4H7v-4H5v1H3v2H1v-2h2v-2h1V9H0V7h4V5H3V3H1V1h2v1h2v1h2z"/><path fill="#13192d" d="M5 4h6v1h1v6h-1v1H5v-1H4V5h1z"/><path fill="#fff" d="M5 5h4v1H7v2H5z"/><path fill="#81818a" d="M10 8h1v2H9v1H8v-1h2z"/></g></symbol>');
by('minesStart').onclick=()=>openFosApp('mines','Сапёр','mine28',build);
function build(el){
 const levels=[['Новичок',9,9,10],['Любитель',16,16,40],['Эксперт',30,16,99]];
 const bar=node('div','osTools mineTools'),panel=node('div','minePanel'),wrap=node('div','fieldWrap'),board=node('div','field28'),status=node('footer','osStatus');
 const left=node('output'),time=node('output'),reset=button('Новая игра',()=>begin(level)),flags=button('',()=>{flagMode=!flagMode;flags.setAttribute('aria-pressed',String(flagMode))});
 flags.innerHTML=flag;flags.title='Ставить флажки';flags.setAttribute('aria-label',flags.title);
 left.setAttribute('aria-label','Осталось мин');time.setAttribute('aria-label','Секунды');
 const mode=button('Уровень',()=>fromButton(mode,levels.map(([n,w,h,m],i)=>[n+'  '+w+' × '+h+'   /   '+m,()=>begin(i),level===i?'✓':''])));
 const help=button('Правила',()=>notice('Сапёр','Откройте все клетки без мин. Число указывает, сколько мин в соседних клетках.<br><br>Правая кнопка мыши или долгое нажатие ставит флажок. Можно включить флажок на панели. Повторный клик по числу открывает соседей, если число флажков совпало.<br><br>Стрелки — движение, пробел — открыть, F — флажок, F2 — новая игра.'));
 bar.append(mode,help);panel.append(left,reset,flags,time);wrap.append(board);el.append(bar,panel,wrap,status);
 let cells,W,H,M,level,placed,flagMode,done,marked,opened,ticks,job,hold,ignore,origin;
 const pad=x=>String(x).padStart(3,'0');
 function clock(){
  if(!el.hidden&&!document.hidden)time.textContent=pad(++ticks)
 }
 function update(){
  left.textContent=pad(M-marked);
  if(!done)status.textContent=levels[level][0]+'    ·    '+W+' × '+H+'    ·    Мин: '+M
 }
 function finish(won,at){
  done=true;clearInterval(job);
  for(const c of cells){
   if(won&&c.mine&&!c.flag){c.b.innerHTML=flag;marked++}
   if(!won&&c.mine&&!c.flag){c.b.innerHTML=icon('mine28');c.b.classList.add('exposed')}
   if(!won&&c.flag&&!c.mine){c.b.textContent='×';c.b.classList.add('wrong')}
  }
  if(at)at.b.classList.add('hit');
  update();fx.pulse(won?'contact':'error',1,.5);
  status.textContent=won?'Поле очищено за '+ticks+' с':'Подрыв. Минное поле не пройдено.';
  if(won)try{
   const key='fos28:best'+level,record=localStorage.getItem(key),best=record===null?ticks:Math.min(+record,ticks);
   localStorage.setItem(key,best);status.textContent+='   ·   Рекорд: '+best+' с'
  }catch{}
 }
 function plant(c){
  const pool=cells.filter(x=>x!==c&&!c.near.includes(x));
  for(let i=0;i<M;i++){
   const j=i+Math.floor(Math.random()*(pool.length-i));
   [pool[i],pool[j]]=[pool[j],pool[i]];pool[i].mine=true
  }
  for(const x of cells)x.count=x.near.filter(y=>y.mine).length;
  placed=true;job=setInterval(clock,1000)
 }
 function mark(c){
  if(done||c.open||!c.flag&&marked>=M)return;
  c.flag=!c.flag;marked+=c.flag?1:-1;c.b.innerHTML=c.flag?flag:'';c.b.setAttribute('aria-pressed',String(c.flag));update()
 }
 function open(c){
  if(done||c.flag)return;
  if(!placed)plant(c);
  if(c.open&&c.near.filter(x=>x.flag).length!==c.count)return;
  const todo=c.open?[...c.near]:[c];
  while(todo.length){
   const x=todo.pop();if(x.open||x.flag)continue;
   if(x.mine)return finish(false,x);
   x.open=true;opened++;x.b.classList.add('exposed');x.b.dataset.num=x.count;
   x.b.setAttribute('aria-label',x.count?'Рядом мин: '+x.count:'Пусто');
   if(x.count)x.b.textContent=x.count;else todo.push(...x.near)
  }
  if(opened===cells.length-M)finish(true)
 }
 function begin(i){
  clearInterval(job);clearTimeout(hold);level=i;[,W,H,M]=levels[i];done=placed=flagMode=false;opened=marked=ticks=0;ignore=origin=null;
  flags.setAttribute('aria-pressed','false');time.textContent='000';update();board.replaceChildren();
  el.style.setProperty('--cols',W);el.style.setProperty('--rows',H);
  mode.textContent=levels[i][0]+' ▾';
  cells=Array.from({length:W*H},(_,id)=>{
   const b=button('',e=>{
    if(e.detail&&ignore===c){ignore=null;return}
    if(flagMode)mark(c);else open(c)
   });
   const c={b,id,near:[]};b.setAttribute('aria-label','Клетка '+(id%W+1)+', '+(Math.floor(id/W)+1));b.tabIndex=id?-1:0;
   b.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();if(ignore!==c){clearTimeout(hold);mark(c);if(origin)ignore=c}};
   b.onpointerdown=e=>{
    ignore=null;clearTimeout(hold);origin=null;
    if(e.pointerType!=='touch')return;
    origin=e;hold=setTimeout(()=>{ignore=c;mark(c)},490)
   };
   b.onpointermove=e=>{if(origin&&Math.hypot(origin.clientX-e.clientX,origin.clientY-e.clientY)>7)clearTimeout(hold)};
   b.onpointercancel=b.onpointerup=()=>{clearTimeout(hold);origin=null};
   b.onkeydown=e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.code];
    if(d){e.preventDefault();cells[id+d]?.b.focus()}
    if(e.code==='KeyF'&&!e.repeat){e.preventDefault();mark(c)}
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)open(c)}
   };
   board.append(b);return c
  });
  for(const c of cells)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
   const col=c.id%W+x,n=cells[c.id+y*W+x];
   if(col>=0&&col<W&&n&&n!==c)c.near.push(n)
  }
  wrap.scrollTo(0,0);cells[0].b.focus({preventScroll:true})
 }
 el.onkeydown=e=>{if(e.key==='F2'){e.preventDefault();begin(level)}};
 el.addEventListener('fosclose',()=>{clearInterval(job);clearTimeout(hold)},{once:true});begin(0)
}
})();
