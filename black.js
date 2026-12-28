'use strict';
const blackFile=by('blackfile'),reel=by('reel'),words=by('wordFrame'),cassette=by('cassette');
// All moving pictures share one silent tape. The on-screen counter follows the media clock.
const cuts=[
 [0,'archive','origin','Основополагающий<br>принцип Фонда:'],
 [2.25,'archive','oath','Обезопасить.'],
 [3.5,'archive','oath','Удержать.'],
 [4.65,'archive','oath','Сохранить.'],
 [5.95,'sky','skyline','Это работает до сих пор.'],
 [8.6,'cross','who','Знаете ли вы,<b>КТО</b>спасал ваши жизни?'],
 [11.9,'platform','platform','Стоя на страже порядка.'],
 [14.1,'ink','deep','В пучине.'],
 [15.6,'lab','afraid','В объятиях страха.'],
 [17.8,'portrait','names','Люди с номерами вместо имён.'],
 [20.45,'guard','names','Агенты СБ.'],
 [21.9,'labcoat','names','Исследователи.'],
 [23.4,'patrol','patrol','Оперативники.'],
 [25,'patrol','living','Они живы.'],
 [26.95,'patrol','soon','Пока что.'],
 [28.4,'thermal','incident',''],
 [29.56,'fault','drop',''],
 [30,'burial','died','Погибли при исполнении<span class="erase" aria-label="Имена удалены"></span>'],
 [33.8,'formation','missing','На поверке их номера<br>ещё называли.'],
 [36.5,'phantom','spectre','Вы не переживёте<br>этот просмотр.'],
 [39.5,'negative','erased','Ваш выбор сделан,<span class="erase" aria-label="Имя удалено"></span>'],
 [42.25,'black','therefore','Так что:'],
 [43.5,'black','finalWords','ПОСМОТРИТЕ ИМ В ГЛАЗА'],
 [45.2,'black','finalWords','ПОСМОТРИТЕ ИМ В ГЛАЗА<br>ПЕРЕД ТЕМ КАК ПОПАСТЬ В АД'],
 [48.2,'leader','blank','']
];
const ending=53;
let rolling=false,elapsed=0,previous=0,cut=-1,cinemaId=0,deckTimer=0,prepared=false,slideMode=false;
const tapeSource=cassette.getAttribute('src');
let buffering=false,localTape;
function warmReel(){
 if(prepared&&!cassette.error)return;
 prepared=true;
 // Hosts without byte-range support cannot seek in a streamed MP4.
 // Cache one short silent reel in memory there, keeping native streaming on Pages.
 if(location.hostname.endsWith('.chatgpt.site')&&!localTape){
  buffering=true;
  fetch(tapeSource).then(r=>{if(!r.ok)throw Error('tape');return r.blob()})
   .then(blob=>{localTape=URL.createObjectURL(blob)})
   .catch(()=>{prepared=false})
   .finally(()=>{
    buffering=false;
    cassette.src=localTape||tapeSource;
    cassette.preload='auto';cassette.load();
    if(phase==='reel')sceneFrame(true);
   });
 }else{cassette.preload='auto';cassette.load()}
}
function transport(){
 if(buffering)return;
 if(!rolling||draggingTape||document.hidden||slow||slideMode||phase!=='reel'){cassette.pause();return}
 if(cassette.paused)cassette.play().catch(e=>{if(e.name!=='AbortError')slideMode=true})
}
function sceneFrame(force=false){
 const index=cuts.reduce((n,item,i)=>elapsed>=item[0]?i:n,0);
 const [start,bg,style,copy]=cuts[index],age=elapsed-start;
 if(index!==cut||force){
  cut=index;reel.dataset.bg=bg;words.className=style;
  words.innerHTML=copy;
  if(!buffering&&(force||slow||slideMode)){
   const frame=slow||slideMode?Math.min(start+.36,ending-.1):Math.min(elapsed,ending-.01);
   if(Math.abs(cassette.currentTime-frame)>.012)cassette.currentTime=frame;
  }
  transport()
 }
 reel.classList.toggle('wipe',!slow&&age<.13&&[5.95,14.1,17.8,23.4,28.4,30,36.5,39.5,43.5].includes(start));
 syncPicture(elapsed,reel.classList.contains('wipe')?1:age<.115?.49:bg==='fault'?.88:.045);
 by('strip').firstElementChild.style.transform='scaleX('+(elapsed/ending)+')';
 const second='00:'+String(Math.floor(elapsed)).padStart(2,'0');
 if(by('elapsed').textContent!==second)by('elapsed').textContent=second;
 const clock=bg==='fault'?'–:––:––':'0:'+second;
 if(by('vcrclock').textContent!==clock)by('vcrclock').textContent=clock;
 if(!slow&&rolling&&reel.classList.contains('controls'))fx.draw(by('vcrVU'));
 if(!draggingTape)by('seekTape').value=Math.floor(elapsed*100);
 by('seekTape').setAttribute('aria-valuetext',second)
}
function runReel(now){
 if(phase!=='reel')return;
 if(rolling&&!draggingTape&&!document.hidden&&!buffering){
  if(cassette.error)slideMode=true;
  if(slow||slideMode)elapsed+=Math.min(.2,Math.max(0,now-previous)/1000);
  else if(!cassette.seeking)elapsed=cassette.ended?ending:cassette.currentTime
 }
 previous=now;
 if(elapsed>=ending){closeReel();return}
 if(rolling&&!document.hidden&&(cut<0||Math.floor(elapsed*30)!==lastPaint)){lastPaint=Math.floor(elapsed*30);sceneFrame()}
 cinemaId=requestAnimationFrame(runReel)
}

function showDeck(){
 reel.classList.add('controls');clearTimeout(deckTimer);
 if(rolling)deckTimer=setTimeout(()=>reel.classList.remove('controls'),1850)
}
let osdTimer,draggingTape=false,lastPaint=-1;
function tapeIndicator(label){
 clearTimeout(osdTimer);by('tapeState').textContent=label;
 reel.classList.add('indicate');
 osdTimer=setTimeout(()=>{reel.classList.remove('indicate');if(!rolling)by('tapeState').textContent='ПАУЗА  Ⅱ'},1350)
}
function openReel(){
 if(phase!=='workspace')return;
 cancelScene();menu.hidden=true;setPhase('reel');warmReel();
 document.body.append(output);workspace.hidden=bar.hidden=true;
 reel.hidden=false;reel.focus({preventScroll:true});document.title='██████';
 elapsed=0;cut=-1;slideMode=false;rolling=true;previous=performance.now();
 fx.cue();fx.pulse('deckIn',1,.84);
 reel.classList.remove('controls','paused');by('freeze').textContent='Ⅱ';
 by('freeze').title='Пауза';by('freeze').setAttribute('aria-label','Пауза');
 tapeIndicator('ПУСК  ▶');showDeck();sceneFrame(true);cinemaId=requestAnimationFrame(runReel)
}
function closeReel(){
 if(phase!=='reel')return;
 clearTimeout(deckTimer);cancelAnimationFrame(cinemaId);rolling=false;transport();reel.hidden=true;words.innerHTML='';
 draggingTape=false;clearTimeout(osdTimer);showWorkspace(true);fx.pulse('deckOut',1,.84);blackFile.focus({preventScroll:true})
}
function freezeReel(){
 if(phase!=='reel')return;
 rolling=!rolling;previous=performance.now();
 fx.pulse('detent',rolling?1.12:.9,.8);
 tapeIndicator(rolling?'ПУСК  ▶':'ПАУЗА  Ⅱ');
 by('freeze').textContent=rolling?'Ⅱ':'▶';
 by('freeze').title=rolling?'Пауза':'Продолжить';
 by('freeze').setAttribute('aria-label',by('freeze').title);
 reel.classList.toggle('paused',!rolling);transport();showDeck()
}
function stepReel(d){
 const i=Math.max(0,cut+d);
 if(i>=cuts.length){closeReel();return}
 elapsed=cuts[i][0]+.20;previous=performance.now();
 fx.pulse('shuttle',d>0?1.22:.86,.63);tapeIndicator(d>0?'ПЕРЕМОТКА  ▶▶':'ПЕРЕМОТКА  ◀◀');
 sceneFrame(true);showDeck()
}
const seekTape=by('seekTape');
seekTape.oninput=()=>{
 const next=+seekTape.value/100;
 if(!draggingTape)fx.pulse('shuttle',1,.64);
 draggingTape=true;tapeIndicator(next<elapsed?'◀◀':'▶▶');
 elapsed=next;previous=performance.now();sceneFrame(true);showDeck()
};
seekTape.onchange=seekTape.onblur=seekTape.onpointercancel=()=>{if(!draggingTape)return;draggingTape=false;previous=performance.now();if(phase==='reel'){transport();tapeIndicator(rolling?'ПУСК  ▶':'ПАУЗА  Ⅱ')}};
blackFile.onclick=openReel;
by('freeze').onclick=freezeReel;by('rewind').onclick=()=>stepReel(-1);by('forward').onclick=()=>stepReel(1);by('stopReel').onclick=closeReel;
reel.onpointermove=showDeck;reel.onclick=e=>{if(!e.target.closest('button,.deck'))freezeReel()};
reel.onfocusin=e=>{if(e.target.closest('.deck'))showDeck()};
document.addEventListener('keydown',e=>{
 if(phase!=='reel'||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.target===seekTape&&e.code!=='Space')return;
 if(e.code==='Space'){e.preventDefault();freezeReel()}
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stepReel(e.key==='ArrowLeft'?-1:1)}
});
document.addEventListener('visibilitychange',()=>{if(phase==='reel'){previous=performance.now();transport()}})
