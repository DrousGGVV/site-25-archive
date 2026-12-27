'use strict';
// Each triplet is a point on the stroke and the width of the loaded brush.
(()=>{
 let seed=1801;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function paint(id,scale,paths){
  const c=document.getElementById(id).getContext('2d');
  c.scale(scale,scale);c.strokeStyle='#f1f0e9';c.lineJoin='bevel';
  for(const path of paths){
   const line=[];
   for(let i=3;i<path.length;i+=3){
    const x=path[i-3],y=path[i-2],w=path[i-1];
    const dx=path[i]-x,dy=path[i+1]-y,len=Math.hypot(dx,dy);
    const n=Math.max(2,Math.ceil(len/2.5));
    for(let j=0;j<n;j++){
     const t=j/n;
     line.push([x+t*dx,y+t*dy,(w+t*(path[i+2]-w))*(.92+rand()*.16),-dy/len,dx/len]);
    }
   }
   const bristles=Math.ceil(Math.max(...line.map(p=>p[2]))*2.35);
   for(let k=0;k<bristles;k++){
    const offset=(k+.5)/bristles-.5,edge=Math.abs(2*offset);
    const reach=rand()**3,shift=(rand()-.5)*edge*3,alpha=rand();
    const first=Math.floor(rand()**2*line.length*.11),last=line.length-1-Math.floor(rand()**2*line.length*.14);
    c.beginPath();c.globalAlpha=.48+alpha*.52;c.lineWidth=.46+rand()*.89;
    for(let i=first;i<=last;i++){
     const [x,y,w,nx,ny]=line[i];
     const dist=offset*w+shift+(rand()-.5)*(.5+edge);
     const mx=x+dist*nx,my=y+dist*ny;
     if(i===first)c.moveTo(mx+ny*rand()*7,my-nx*rand()*7);
     if(rand()<.017*edge)c.moveTo(mx,my);else c.lineTo(mx,my);
     if(i===last)c.lineTo(mx+ny*reach*14,my-nx*reach*14);
    }
    c.stroke();
   }
   // Dry strokes continue past the heavy stroke on broken tips.
   for(let j=0;j<7;j++){
    const offset=(rand()<.5?-1:1)*(.46+rand()*.26),shift=rand()*4-2;
    c.lineWidth=.32+rand()*.59;c.globalAlpha=.37+rand()*.61;c.beginPath();
    for(let i=0;i<line.length;i++){
     const [x,y,w,nx,ny]=line[i],d=offset*w+shift+rand()*.7;
     const px=x+d*nx,py=y+d*ny;
     if(!i||rand()<.09)c.moveTo(px,py);else c.lineTo(px,py);
    }
    c.stroke();
   }
  }
 }
 paint('noInk',2,[
  [43,25,11,34,72,17,26,129,12,24,147,1],
  [99,12,3,91,51,13,85,112,17,84,133,4],
  [15,90,3,42,81,12,85,72,14,106,65,2],
  [144,26,16,128,81,17,119,135,13],
  [117,42,2,145,30,17,191,21,11,203,19,1],
  [119,86,8,147,75,14,174,70,3],
  [110,136,9,147,126,14,177,114,4],
  [200,41,11,230,31,16,278,26,11,291,26,2],
  [246,35,13,232,75,16,216,137,8,215,146,1]
 ]);
 paint('wordOut',3,[
  // П
  [42,60,6,36,85,20,30,140,21,28,187,12,25,212,1],
  [9,81,1,39,65,18,81,52,21,104,47,5],
  [93,49,11,83,94,20,78,153,16,75,191,8,75,203,1],
  // О
  [141,67,2,124,80,11,112,115,21,108,148,19,110,174,16,119,185,13,132,180,13,147,159,17,158,118,20,161,80,19,154,60,14,142,58,14,126,75,7,114,106,1],
  [125,183,2,141,173,3,162,130,1],
  // Ш
  [210,34,1,199,71,16,188,133,22,182,179,15],
  [178,181,13,224,170,21,260,164,18,286,154,2],
  [240,50,5,230,96,17,220,161,14,214,188,1],
  [285,23,1,275,68,16,263,149,20,259,181,5],
  // Ё
  [321,49,17,305,112,21,299,168,16],
  [298,62,4,314,52,19,371,39,14,389,37,1],
  [292,114,2,316,103,16,359,91,7,367,90,1],
  [290,168,9,318,160,20,362,147,8,372,144,1],
  [333,10,7,327,26,14,325,31,4],
  [363,6,7,357,20,14,354,25,6],
  // Л
  [366,174,2,384,145,15,404,103,19,431,42,18,438,29,3],
  [437,35,16,439,74,21,445,138,20,453,177,8,457,196,1],
  [380,166,1,402,118,4,434,62,1]
 ]);
 paint('wordGone',3,[
  // В
  [61,32,1,51,75,21,39,128,25,30,193,15,29,209,1],
  [21,73,3,45,53,18,80,36,18,107,33,16,113,42,16,104,65,17,79,91,20,37,117,15],
  [30,119,8,66,106,20,100,103,19,113,111,18,110,128,18,90,150,20,54,177,20,20,196,9,7,201,1],
  // О
  [178,58,2,157,72,15,139,112,23,133,147,23,138,172,18,152,184,19,167,181,17,185,163,22,203,123,24,210,72,20,201,45,18,191,39,17,170,50,15,146,88,5,137,118,1],
  [190,39,2,177,47,4,156,76,2],
  // Н
  [263,31,6,254,79,20,240,136,25,232,184,13,221,214,1],
  [329,15,2,321,57,20,312,124,24,307,167,15,306,205,1],
  [213,131,1,244,117,15,290,101,21,335,87,9,352,78,1],
  [250,96,1,240,151,3,231,173,1]
 ]);
})();
