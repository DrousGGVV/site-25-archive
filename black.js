'use strict';
const blackFile=by('blackfile'),reel=by('reel'),words=by('wordFrame');
const tracks=[by('platform'),by('crossing'),by('void'),by('thermal'),by('rollcall')];
// Seconds, background, composition and copy. Only the cassette controls make sound.
const cuts=[
 [0,'station','opening','Основополагающий<br>принцип Фонда:'],
 [2.65,'station','command left','Обезопасить.'],
 [4.08,'blue','command right','Удержать.'],
 [5.50,'etch','command middle','Сохранить.'],
 [7.03,'clouds','present','Это работает до сих пор.'],
 [9.44,'blue','whose','Знаете ли вы,<b>КТО</b>спасал ваши жизни?'],
 [12.95,'platform','guard','Стоя на страже порядка.'],
 [15.17,'abyss','drown','В пучине.'],
 [16.95,'phantom','fear','В объятиях<br><b>страха.</b>'],
 [19.25,'negative','numbers','Люди с номерами<br>вместо имён.'],
 [22.10,'dark','staff agents','Агенты СБ.'],
 [23.68,'negative','staff research','Исследователи.'],
 [25.32,'dark','staff patrol','Оперативники.'],
 [26.98,'blue','alive','Они живы.'],
 [28.85,'empty','brief','Пока что.'],
 [30.57,'thermal','incident',''],
 [31.79,'empty','losses','<span>ПОГИБЛИ ПРИ ИСПОЛНЕНИИ</span><span class="lossRow" aria-label="Имя удалено"></span>'],
 [34.18,'rollcall','rollcall','На поверке их номера<br>ещё называли.'],
 [37.36,'phantom','verdict','Вы не переживёте<br>этот просмотр.'],
 [40.32,'redacted','missing','Ваш выбор сделан,<span class="censor" aria-label="Имя удалено"></span>'],
 [43.07,'empty','so','Так что:'],
 [44.56,'witness','inferno','Посмотрите им в глаза<br><strong>перед тем как<br>попасть в ад</strong>'],
 [49.64,'empty','blank','']
];
const ending=50.48;
by('seekTape').max=Math.floor(ending*10)*10;
let rolling=false,elapsed=0,previous=0,cut=-1,cinemaId=0,deckTimer=0,prepared=false;
function warmReel(){
 for(const v of tracks){
  if(prepared&&!v.error)continue;
  v.preload='auto';if(v.readyState<2||v.error)v.load()
 }
 prepared=true;
}
function transport(){
 const stopped=!rolling||draggingTape||document.hidden||slow;
 for(let i=0;i<tracks.length;i++){
  const video=tracks[i];
  if(stopped||!liveTrack(i)){video.pause();continue}
  if(video.paused)video.play().catch(()=>{})
 }
}
function liveTrack(i){
 const bg=cuts[Math.max(0,cut)][1];
 return [['station','platform','phantom','witness'],['blue','negative','dark','witness'],['etch','abyss','phantom','redacted','witness'],['thermal'],['rollcall']][i].includes(bg)
}
function sceneFrame(force=false){
 const index=cuts.reduce((n,item,i)=>elapsed>=item[0]?i:n,0);
 const [start,bg,style,copy]=cuts[index];
 if(index!==cut||force){
  cut=index;reel.dataset.bg=bg;words.className=style;
  words.innerHTML=copy;
  const shots=[(elapsed+.31)%14.84,Math.max(0,elapsed-4.08)%30.36,(elapsed*.94)%1.4,elapsed-start,elapsed-start];
  tracks.forEach((v,i)=>{
   if(!liveTrack(i))return;
   if(v.readyState>0&&(v.paused||force)&&Math.abs(v.currentTime-shots[i])>(i>=3 ? .025 : .23)){
    try{v.currentTime=shots[i]}catch{}
   }
  });
  transport();
  if(!slow&&rolling&&copy){
   words.animate([{clipPath:'inset(40% 0 30%)',translate:'-3% 0'},{clipPath:'inset(0 0 0)',translate:'0 0'}],{duration:126,easing:'steps(3)'})
  }
 }
 const age=elapsed-start;
 reel.classList.toggle('lastLine',style==='inferno'&&age>1.3);
 reel.classList.toggle('wipe',!slow&&(age<.115||style==='missing'&&age>2.42));
 by('strip').firstElementChild.style.transform='scaleX('+(elapsed/ending)+')';
 const second='00:'+String(Math.floor(elapsed)).padStart(2,'0');
 if(by('elapsed').textContent!==second)by('elapsed').textContent=second;
 const clock=bg==='thermal'&&!slow?['0:00:30','0:00:00','0:00:29','-:--:--'][Math.floor(age*6)%4]:'0:'+second;
 if(by('vcrclock').textContent!==clock)by('vcrclock').textContent=clock;
 if(!slow&&rolling&&reel.classList.contains('controls'))fx.draw(by('vcrVU'));
 if(!draggingTape)by('seekTape').value=Math.floor(elapsed*100);
 by('seekTape').setAttribute('aria-valuetext',second)
}
function runReel(now){
 if(phase!=='reel')return;
 if(rolling&&!draggingTape&&!document.hidden)elapsed+=Math.min(.2,Math.max(0,now-previous)/1000);
 previous=now;
 if(elapsed>=ending){closeReel();return}
 if(rolling)sceneFrame();
 cinemaId=requestAnimationFrame(runReel)
}
function showDeck(){
 reel.classList.add('controls');clearTimeout(deckTimer);
 if(rolling)deckTimer=setTimeout(()=>reel.classList.remove('controls'),1850)
}
let osdTimer,draggingTape=false;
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
 elapsed=0;cut=-1;rolling=true;previous=performance.now();
 fx.cue();fx.pulse('deckIn',1,.84);
 reel.classList.remove('controls','paused');by('freeze').textContent='Ⅱ';
 by('freeze').title='Пауза';by('freeze').setAttribute('aria-label','Пауза');
 tapeIndicator('ПУСК  ▶');sceneFrame();cinemaId=requestAnimationFrame(runReel)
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
 if(i>=cuts.length-1){closeReel();return}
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
