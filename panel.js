'use strict';
const host=window.frameElement?.fos;
const by=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const phase='file',fx=host?.fx,doc=host?.reader.cloneNode(true);
if(!host)location.replace('./');
else{
 doc.hidden=false;
 document.body.classList.toggle('quietDisplay',parent.document.body.classList.contains('quietDisplay'));
 document.body.append(host.symbols.cloneNode(true),doc,host.dialog.cloneNode(true),host.source.cloneNode(true));
 const script=document.createElement('script');
 script.src='reader.js?v=14';
 script.onload=()=>{
  startReader(host.key);
  by('fs2').onclick=host.fullscreen;
  addEventListener('pointerdown',host.activate,true);
  addEventListener('focus',host.activate);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!exhibit.open&&fileMenu.hidden)host.close()});
  document.addEventListener('click',e=>{if(e.target.closest('button,a'))fx.pulse('switch',1,.63)});
  addEventListener('pagehide',()=>{for(const status of [...scanJobs.keys()])cancelScan(status)})
 };
 document.body.append(script)
}
