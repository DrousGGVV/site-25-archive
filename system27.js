'use strict';
(()=>{
const {node,report,openPopup}=fosUI;
const button=(txt,fn,cls='')=>{const el=node('button',cls,txt);el.type='button';el.onclick=fn;return el};
const symbols={
 computer27:'<path d="M3 1h18v14h-7v2h8v5H2v-5h8v-2H3z"/><path fill="#ddd" d="M3 1h17v13H3zM2 17h19v4H2zM10 14h3v3h-3z"/><path fill="#666" d="M4 13h16v1H4zM3 20h18v1H3zM11 18h7v1h-7z"/><path fill="#fff" d="M3 1h17v1H3zM2 17h19v1H2z"/><path d="M5 3h13v9H5z"/><path fill="#000080" d="M6 4h11v7H6z"/><path fill="#00b6c0" d="M6 4h11v2h-4v1H9v2H6zM4 18h2v1H4z"/><path fill="white" d="M7 5h4v1H7zM7 6h1v2H7z"/>',
 disk27:'<path d="M1 12l5-8h13l4 8v7H1z"/><path fill="silver" d="M2 12l5-7h11l4 7v6H2z"/><path fill="#fff" d="M2 12h20v1H2z"/><path fill="#888" d="M2 17h20v1H2zM20 13h2v4h-2z"/><path d="M5 14h10v1H5zM17 14h2v2h-2z"/><path fill="lime" d="M17 14h2v1h-2z"/>',
 floppy27:'<path d="M2 2h17l3 3v17H2z"/><path fill="#243c96" d="M3 3h16l2 2v16H3z"/><path fill="silver" d="M6 3h11v7H6z"/><path d="M12 4h3v5h-3z"/><path fill="white" d="M5 12h14v9H5z"/><path fill="#bd1828" d="M5 12h14v2H5z"/><path stroke="#999" d="M7 16h10M7 18h10"/>',
 bin27:'<path fill="#aaa" stroke="black" d="M5 7h15l-2 14H7zM4 4h17v3H4zM9 4V2h7v2"/><path stroke="white" d="M8 9l1 10M12 9v10M5 5h14"/><path stroke="#565655" d="M10 9l1 10M16 9l-1 10M18 9l-1 10"/>',
 calc27:'<path fill="#aaa" stroke="#111" d="M4 1h16v21H4z"/><path fill="#abc69e" stroke="black" d="M6 3h12v5H6z"/><path stroke="white" stroke-width="2" stroke-dasharray="3 2" d="M6 11h13M6 15h13M6 19h13"/><path stroke="#9e1515" stroke-width="2" d="M16 11h3"/><path d="M15 4h1v3h-1z"/>',
 date27:'<path fill="white" stroke="black" d="M2 4h20v17H2z"/><path fill="#ad161a" d="M3 5h18v4H3z"/><path stroke="black" stroke-width="2" d="M7 2v5M17 2v5M5 12h3v6M12 12h6l-4 7"/>'
};
by('pc').insertAdjacentHTML('beforebegin',Object.entries(symbols).map(([k,v])=>'<symbol id="'+k+'" viewBox="0 0 24 24"><g shape-rendering="crispEdges">'+v+'</g></symbol>').join(''));
const ready=()=>document.body.dataset.phase==='workspace';
const letters=['Backquote',...'QWERTYUIOP'.split('').map(l=>'Key'+l),'BracketLeft','BracketRight',...'ASDFGHJKL'.split('').map(l=>'Key'+l),'Semicolon','Quote',...'ZXCVBNM'.split('').map(l=>'Key'+l),'Comma','Period','Slash'];
const maps={
 RU:['Русский','ёйцукенгшщзхъфывапролджэячсмитьбю.', '!"№;%:?*()'],
 EN:['English',"\x60qwertyuiop[]asdfghjkl;'zxcvbnm,./",'!@#$%^&*()'],
 UA:['Українська',"'йцукенгшщзхїфівапролджєячсмитьбю.",'!"№;%:?*()'],
 DE:['Deutsch','^qwertzuiopü+asdfghjklöäyxcvbnm,.-','!"§$%&/()=']
};
let layout='SYS',target,shift=false;
try{const k=localStorage.getItem('fos27:lang');if(Object.hasOwn(maps,k))layout=k}catch{}
const toggle=button('',e=>languageMenu(e.currentTarget));toggle.id='ru';toggle.setAttribute('aria-haspopup','menu');by('ru').replaceWith(toggle);
const board=node('div','keyboard27');board.hidden=true;board.setAttribute('aria-label','Экранная клавиатура');document.body.append(board);
const canType=el=>el?.isConnected&&el.matches('textarea:not([readonly]),input:is(:not([type]),[type=text],[type=search])')&&!el.disabled&&!el.readOnly;
const remember=e=>{if(ready()&&canType(e.target))target=e.target};
document.addEventListener('focusin',remember);
const current=()=>layout==='SYS'?({ru:'RU',uk:'UA',de:'DE'}[navigator.language.slice(0,2)]||'EN'):layout;
const refresh=()=>{
 toggle.textContent=current();toggle.setAttribute('aria-label','Язык ввода · '+(layout==='SYS'?'Системный':maps[layout][0]));
 toggle.dataset.fosHint=toggle.getAttribute('aria-label')+' (Ctrl+Пробел)';
};
function choose(k){
 layout=k;shift=false;try{localStorage.setItem('fos27:lang',layout)}catch{}
 refresh();if(!board.hidden)drawKeys();
 if(canType(target)&&target.offsetWidth)target.focus({preventScroll:true})
}
function languageMenu(b){
 if(!ready())return;
 const r=b.getBoundingClientRect();
 openPopup([['Как на устройстве',()=>choose('SYS'),layout==='SYS'?'✓':''],...Object.entries(maps).map(([k,m])=>[k+'   '+m[0],()=>choose(k),layout===k?'✓':'']),null,[board.hidden?'Экранная клавиатура':'Скрыть клавиатуру',()=>keyboard(board.hidden)]],r.left,r.bottom)
}
toggle.onpointerdown=e=>e.preventDefault();refresh();
function symbol(code,upper,caps=false){
 const lang=current(),idx=letters.indexOf(code);
 if(idx<0){
  if(/^Digit[0-9]$/.test(code))return upper?maps[lang][2][(+code[5]+9)%10]:code[5];
  return {Minus:lang==='DE'?(upper?'?':'ß'):(upper?'_':'-'),Equal:lang==='DE'?(upper?'\x60':'´'):(upper?'+':'='),Backslash:lang==='DE'?(upper?"'":'#'):upper?(lang==='EN'?'|':'/'):'\\',IntlBackslash:lang==='UA'?(upper?'Ґ':'ґ'):(upper?'>':'<')}[code]
 }
 const c=maps[lang][1][idx];
 if(upper){
  const special=lang==='EN'?{'\x60':'~','[':'{',']':'}',';':':',"'":'"',',':'<','.':'>','/':'?'}:lang==='DE'?{'^':'°','+':'*',',':';','.':':','-':'_'}:{'.':',',"'":'₴'};
  if(special[c])return special[c]
 }
 return upper!==caps?c.toUpperCase():c
}
function insert(el,s){
 if(!canType(el)||!el.offsetWidth)return;
 let a=el.selectionStart,b=el.selectionEnd;
 if(s==='Backspace'){if(a===b&&a)a-=el.value.codePointAt(a-2)>65535?2:1;s=''}
 if(s==='\n'&&el.tagName==='INPUT'){el.form?.requestSubmit();return}
 if(el.maxLength>=0&&el.value.length-(b-a)+s.length>el.maxLength)return;
 el.setRangeText(s,a,b,'end');el.dispatchEvent(new Event('input',{bubbles:true}));
 if(el.selectionEnd===el.value.length)el.scrollTop=el.scrollHeight
}
document.addEventListener('keydown',e=>{
 if(!ready()||e.defaultPrevented||e.isComposing||e.altKey||e.metaKey)return;
 if(e.ctrlKey&&e.code==='Space'&&!e.repeat){
  e.preventDefault();const ks=Object.keys(maps);choose(ks[(ks.indexOf(current())+1)%ks.length]);report(maps[current()][0]);return
 }
 if(layout==='SYS'||!canType(e.target)||e.ctrlKey)return;
 const s=symbol(e.code,e.shiftKey,e.getModifierState('CapsLock'));
 if(s&&e.key!==s){e.preventDefault();insert(e.target,s)}
});
function drawKeys(){
 board.replaceChildren();
 const add=(line,label,fn)=>line.append(button(label,fn));
 for(const codes of [['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'],letters.slice(0,13),letters.slice(13,24),letters.slice(24)]){
  const row=node('div');board.append(row);
  for(const key of codes){const c=symbol(key,shift);add(row,c,()=>{insert(target,c);if(shift){shift=false;drawKeys()}})}
 }
 const row=node('div');board.append(row);
 add(row,current(),e=>languageMenu(e.currentTarget));add(row,shift?'⇧ ✓':'⇧',()=>{shift=!shift;drawKeys()});
 add(row,'Пробел',()=>insert(target,' '));add(row,'←',()=>insert(target,'Backspace'));add(row,'↵',()=>insert(target,'\n'));add(row,'×',()=>keyboard(false))
}
function keyboard(on){
 if(on&&(!canType(target)||!target.offsetWidth||!target.closest('.fosWindow.active'))){
  const field=document.querySelector('.fosWindow.active:not([hidden]) textarea:not([readonly]),.fosWindow.active:not([hidden]) input[type=search]');
  if(field)target=field;else by('noteStart').click()
 }
 if(canType(target)){target.inputMode=on?'none':'';if(on)target.focus({preventScroll:true})}
 board.hidden=!on;document.body.classList.toggle('typing27',on);if(on)drawKeys()
}
board.onpointerdown=e=>e.preventDefault();
document.addEventListener('pointerdown',e=>{if(!board.hidden&&!board.contains(e.target)&&!e.target.closest('#ru,.osMenu')&&e.target!==target)keyboard(false)},true);
new MutationObserver(()=>{if(!board.hidden&&(!ready()||!target?.offsetWidth))keyboard(false)}).observe(workspace,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{if(!ready()&&!board.hidden)keyboard(false)}).observe(document.body,{attributes:true,attributeFilter:['data-phase']});
function calc(){
 openFosApp('calc','Калькулятор','calc27',el=>{
  const display=node('output','read27','0'),grid=node('div','calcGrid');
  let v='0',base=null,sign='',next=false;
  const ops={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b};
  function press(k){
   if(k==='C'||v==='Ошибка'){v='0';sign='';next=false;base=null;if(k==='C'){display.textContent='0';return}}
   if(/^\d$/.test(k)){v=next||v==='0'?k:v.length<14?v+k:v;next=false}
   else if(k===','){if(next)v='0';if(!v.includes('.'))v+='.';next=false}
   else if(k==='←'){v=next?'0':v.slice(0,-1).replace(/^-$|^$/,'0');next=false}
   else if(k==='±')v=String(-Number(v));
   else if(k==='√')v=String(Math.sqrt(Number(v)));
   else if(k==='%')v=String((sign==='+'||sign==='−'?base:1)*Number(v)/100);
   else{
    if(sign&&!next)v=String(ops[sign](base,Number(v)));
    sign=k==='='?'':k;base=Number(v);next=true
   }
   if(!Number.isFinite(+v))v='Ошибка';else if(v.length>14)v=String(Number((+v).toPrecision(11)));
   display.textContent=v.replace('.',',')
  }
  for(const k of ['←','C','%','√','7','8','9','÷','4','5','6','×','1','2','3','−','±','0',',','+','='])grid.append(button(k,()=>press(k)));
  el.append(display,grid);
  el.onkeydown=e=>{
   const k=({Enter:'=',Backspace:'←',Delete:'C','/':'÷','*':'×','-':'−','.':','})[e.key]||e.key;
   if(/^[0-9,+×÷−=←C%]$/.test(k)){e.preventDefault();press(k)}
  };
  display.tabIndex=0;display.focus()
 });by('calcWindow')?.querySelector('output')?.focus()
}
function calendar(){
 openFosApp('calendar','Календарь','date27',el=>{
  const now=new Date(),date=new Date(now.getFullYear(),now.getMonth(),1),nav=node('div','dateNav'),label=node('b'),days=node('div','days27'),footer=node('footer','osStatus');
  const paint=()=>{
   label.textContent=date.toLocaleDateString('ru-RU',{year:'numeric',month:'long'});days.replaceChildren();
   for(const day of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'])days.append(node('b','',day));
   for(let j=0;j<(date.getDay()+6)%7;j++)days.append(node('i'));
   for(let n=1;n<=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();n++){
    const d=new Date(date.getFullYear(),date.getMonth(),n);
    const cell=button(n,()=>{days.querySelector('.chosenDay')?.classList.remove('chosenDay');cell.classList.add('chosenDay');footer.textContent=d.toLocaleDateString('ru-RU',{dateStyle:'full'})});
    days.append(cell);if(d.toDateString()===now.toDateString())cell.click()
   }
  };
  const change=i=>{date.setMonth(date.getMonth()+i);footer.textContent='Выберите дату';paint()};
  nav.append(button('◀',()=>change(-1)),label,button('▶',()=>change(1)));
  el.append(nav,days,button('Сегодня',()=>{date.setFullYear(now.getFullYear(),now.getMonth(),1);paint()}),footer);paint()
 })
}
function run(){
 openFosApp('run','Выполнить','dos',el=>{
  const form=node('form','runForm'),input=node('input');input.type='text';input.setAttribute('aria-label','Открыть');input.spellcheck=false;
  const table={explorer:'computerStart',notepad:'noteStart',paint:'paintStart',mspaint:'paintStart',calc:'calcStart',mines:'minesStart',calendar:'dateStart',staff:'staffStart',doom:'paintStart'};
  const ok=node('button','','ОК');ok.type='submit';
  form.append(node('div','','explorer   ·   notepad   ·   paint   ·   calc   ·   mines   ·   calendar   ·   staff   ·   doom'),input,ok,button('Отмена',()=>el.querySelector('.close').click()));
  form.onsubmit=e=>{
   e.preventDefault();const k=input.value.trim().toLowerCase().replace(/\.exe$/,'');
   if(!Object.hasOwn(table,k)){report('Программа не найдена');input.select();return}
   el.querySelector('.close').click();by(table[k]).click();if(k==='doom'&&!by('paintWindow').classList.contains('arcade'))document.querySelector('.dosKey').click()
  };
  el.append(form);input.focus()
 })
}
by('calcStart').onclick=calc;by('runStart').onclick=run;by('dateStart').onclick=calendar;
by('clock').onclick=()=>{if(ready())calendar()};
window.fosTools={button,keyboard};
})();
