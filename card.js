"use strict";
const el = id => document.getElementById(id);
const form=el("editor"), canvas=el("card"), c=canvas.getContext("2d");
const themes={
  rose:['#612435','#fff6de','#8e2940','#cf614f','#24584f','#be863e','#edbb99'],
  jade:['#153d38','#fff9e8','#15493e','#d36754','#48745a','#b28438','#f1bc95'],
  blue:['#1c2e54','#f7f3e7','#203965','#677bb1','#30736e','#ac7c39','#d0cee5']
};
const tau=Math.PI*2;
function path(d,fill,stroke,width=1){
  const shape=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(shape)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(shape)}
}
function oval(x,y,w,h,col,rotation=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,rotation,0,tau);c.fill()
}
function local(x,y,scale,angle,fn){
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);fn();c.restore()
}
function text(str,y,size,col,width=780,font='Georgia, serif',style='normal',tracking=0){
  c.textAlign='center';c.fillStyle=col;c.letterSpacing=tracking+'px';
  c.font=style+' '+size+'px '+font;
  const measured=c.measureText(str).width;
  if(measured>width)c.font=style+' '+Math.floor(size*width/measured)+'px '+font;
  c.fillText(str,540,y,width);c.letterSpacing='0px'
}
function details(){
  const get=k=>el(k).value.trim();
  const date=el('date').valueAsDate;
  const day=date?date.toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}):'';
  const [h,m]=get('time').split(':');
  const time=m?(+h%12||12)+':'+m+(+h>=12?' PM':' AM'):'';
  const names=[get('first'),get('second')];
  const event=get('event'),venue=get('venue');
  const message=['Please join us for the '+event.toLowerCase()+' of',names.join(' & '),day+' at '+time,venue].join('\n');
  return {names,event,day,time,venue,message}
}
function draw(){
  const [stage,paper,ink,petal,leaf,gold,pale]=themes[form.elements.palette.value];
  const {names,event,day,time,venue,message}=details();
  canvas.setAttribute('aria-label',message);
  el('preview').style.setProperty('--bg',stage);
  function bloom(x,y,s,a=0){
    local(x,y,s,a,()=>{
      for(let i=0;i<8;i++){c.rotate(tau/8);oval(0,18,10,17,petal);oval(0,13,3,10,pale)}
      oval(0,0,11,11,gold);oval(0,0,5,5,paper)
    })
  }
  function twig(x,y,s,a){
    local(x,y,s,a,()=>{
      path('M0 0Q-42 -85 4 -174',null,leaf,3);
      for(let j=0;j<4;j++){
        const yy=-18-j*35,xx=-17+Math.pow(j-1.5,2)*4;
        oval(xx-13,yy-12,9,24,leaf,-.76);oval(xx+14,yy-24,8,22,leaf,.73)
      }
      bloom(4,-178,.88)
    })
  }
  c.fillStyle=ink;c.fillRect(0,0,1080,1440);
  c.fillStyle=paper;c.fillRect(21,21,1038,1398);
  for(let d of [31,42,76]){c.lineWidth=d===42?4:2;c.strokeStyle=gold;c.strokeRect(d,d,1080-2*d,1440-2*d)}
  for(let i=0;i<24;i++){
    for(let y of [59,1381])oval(80+i*40,y,5,5,gold);
  }
  for(let i=0;i<33;i++)for(let x of [59,1021])oval(x,80+i*40,5,5,gold);
  const arch="M102 1328V407 Q102 304 204 296 Q200 208 315 208 Q326 154 419 151 Q493 145 540 97 Q587 145 661 151 Q754 154 765 208 Q880 208 876 296 Q978 304 978 407 V1328Z";
  path(arch,null,ink,6);local(540,730,.979,0,()=>{c.translate(-540,-730);path(arch,null,gold,3)});
  for(let mirror of [false,true]){
    c.save();if(mirror){c.translate(1080,0);c.scale(-1,1)}
    twig(107,296,.98,.22);twig(113,290,.96,.94);
    bloom(137,135,1.17);bloom(245,120,.69);bloom(110,227,.6);
    for(let j=0;j<4;j++)twig(153,1050-j*154,.75,j%2?.34:-.04);
    twig(159,1310,1.16,.36);twig(159,1310,.95,.96);
    bloom(145,1078,.79);bloom(176,400,.83);
    c.restore()
  }
  for(let i=-3;i<=3;i++)local(540,279,1,i*.36,()=>{
    path('M0 0 Q-32 -27 0 -84 Q32 -27 0 0',i===0?ink:petal,gold,2);
    path('M0 -4V-64',null,paper,2)
  });
  path('M462 275Q540 308 618 275Q540 340 462 275',leaf);
  text('TOGETHER WITH OUR FAMILIES',364,24,ink,660,'Arial, sans-serif','normal',4);
  text('Please join us for the '+event.toLowerCase()+' of',438,43,leaf,665,'Georgia, serif','italic');
  text(names[0],595,150,ink,660,'Georgia, serif','italic');
  text('&',689,84,gold,160,'Georgia, serif','italic');
  text(names[1],827,150,ink,660,'Georgia, serif','italic');
  path('M349 894H500M580 894H731',null,gold,2);bloom(540,894,.68);
  text(day.toUpperCase(),976,46,ink,670,'Georgia, serif','normal',2);
  text(time,1040,38,leaf,610,'Arial, sans-serif','normal',3);
  let lines=[venue];
  if(venue.length>30){
    let n=Math.floor(venue.length/2);
    const split=Array.from(venue.matchAll(/\s/g),x=>x.index).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0];
    if(split)lines=[venue.slice(0,split),venue.slice(split+1)]
  }
  lines.forEach((line,i)=>text(line,1121-(lines.length-1)*17+i*45,44,ink,610,'Georgia, serif','italic'));
  function tower(x,y,s){
    local(x,y,s,0,()=>{
      path('M-49 0V-85H49V0M-50 -93 Q-52 -117 -25 -134 Q-5 -145 0 -163 Q5 -145 25 -134 Q52 -117 50 -93Z',ink,gold,3);
      path('M-60 -90H60M-59 -82H59M0 -148V-180',null,gold,4);oval(0,-182,5,5,gold);
      for(let x of [-30,0,30])local(x,0,1,0,()=>path('M-10 0V-52Q-10 -61 0 -67Q10 -61 10 -52V0',paper))
    })
  }
  for(let i=-3;i<=3;i++)tower(540+i*91,1327,[.94,.62,.74,.47][Math.abs(i)]);
  path('M103 1328H977',null,gold,8);
}
function valid(){
  for(const id of ['first','second','venue'])el(id).setCustomValidity(el(id).value.trim()?'':'Enter a value.');
  return form.reportValidity()
}
let lastUrl='',revision=0;
const saved=document.createElement('img');
saved.style.cssText='max-width:100%;width:260px;display:block;margin:12px auto';
form.addEventListener('input',e=>{
  revision++; saved.remove();
  if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=''}
  e.target.setCustomValidity('');el('fallback').hidden=true;
  el('status').textContent='Preview updated. Check the spelling before you share.';draw()
});
form.addEventListener('submit',e=>{
  e.preventDefault();if(!valid())return;
  draw();
  const rev=++revision;
  canvas.toBlob(blob=>{
    if(rev!==revision)return;
    if(lastUrl)URL.revokeObjectURL(lastUrl);
    lastUrl=blob?URL.createObjectURL(blob):'';
    saved.src=lastUrl||canvas.toDataURL('image/png');
    saved.alt='PNG: '+details().message;
    el('status').after(saved);
    const a=document.createElement('a');
    a.href=saved.src;a.download='Meher-'+el('event').value+'.png';
    document.body.append(a);a.click();a.remove();
    el('status').textContent='PNG ready. If the download did not start, press and hold the image below to save it.';
  },'image/png');
});
el('copy').onclick=async()=>{
  if(!valid())return;
  const message=details().message;
  try{await navigator.clipboard.writeText(message);el('status').textContent='Invitation text copied.'}
  catch{const box=el('fallback');box.value=message;box.hidden=false;box.select();el('status').textContent='Select and copy the text below.'}
};
draw()
