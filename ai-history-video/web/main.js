const canvas = document.getElementById('frame');
const ctx = canvas.getContext('2d');
const W = 1920, H = 1080, TL = window.TIMELINE, DATA = window.HISTORY_DATA;
const C = { ink:'#fff9f0', muted:'#d7def3', aqua:'#48e8ff', pink:'#ff668c', gold:'#ffd166', violet:'#ae79ff', blue:'#648dff', green:'#55f0b0', navy:'#071327' };
const enEl = document.querySelector('#subs .en'), zhEl = document.querySelector('#subs .zh'), subBox = document.getElementById('subs');
const plateNames = ['automata','turing','dartmouth','expert-systems','modern-ai'];
const plates = {};
window.MISSES = [];
window.READY = false;

for (const name of plateNames) {
  const image = new Image();
  image.src = '../assets/scene-' + name + '.png';
  plates[name] = image;
}

const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
const ease = v => { v=clamp(v); return 1-Math.pow(1-v,3); };
const mix = (a,b,p) => a+(b-a)*p;
function rr(x,y,w,h,r,fill,stroke=null,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}}
function drawLine(x1,y1,x2,y2,color=C.aqua,width=3){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function text(s,x,y,size=28,color=C.ink,weight=650,align='left',maxWidth=1700){
  ctx.font=weight+' '+size+'px Inter,"Noto Sans SC","Microsoft YaHei",Arial,sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(s),x,y,maxWidth);
}
function pill(label,x,y,color=C.aqua,w=null){ctx.font='800 16px Inter,Arial,sans-serif';const pw=w||ctx.measureText(label).width+34;rr(x,y,pw,36,18,color+'22',color+'aa',1.4);text(label,x+pw/2,y+18,15,color,800,'center');return pw}
function glow(x,y,r,color,alpha=.2){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function drawBackground(shot,t,p,scene){
  const plate=shot&&shot.plate&&plates[shot.plate];
  if(plate&&plate.complete&&plate.naturalWidth){
    const scale=Math.max(W/plate.naturalWidth,H/plate.naturalHeight)*(1.035+.035*ease(p));
    const dw=plate.naturalWidth*scale,dh=plate.naturalHeight*scale;
    const focus=clamp((shot.focus===undefined?0.5:shot.focus)+(p-.5)*.20+Math.sin(t*.12)*.025);
    const px=(W-dw)*focus,py=(H-dh)*(.43+.14*Math.sin(t*.1));
    ctx.drawImage(plate,px,py,dw,dh);
    const side=ctx.createLinearGradient(0,0,W,0);side.addColorStop(0,'rgba(4,8,24,.5)');side.addColorStop(.28,'rgba(4,8,24,.05)');side.addColorStop(.72,'rgba(4,8,24,.03)');side.addColorStop(1,'rgba(4,8,24,.46)');ctx.fillStyle=side;ctx.fillRect(0,0,W,H);
  } else {
    const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#07152b');bg.addColorStop(.48,'#111b42');bg.addColorStop(1,'#241233');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    glow(320+110*Math.sin(t*.13),430,520,shot?shot.accent:C.blue,.22);glow(1580+90*Math.cos(t*.11),355,560,C.violet,.2);glow(940,930+28*Math.sin(t*.16),460,C.pink,.08);
    ctx.save();ctx.globalAlpha=.075;const offset=(t*13)%96;
    for(let x=-96+offset;x<W;x+=96)drawLine(x,174,x,H,'#9ab4ff',1);
    for(let y=186;y<H;y+=96)drawLine(0,y,W,y,'#9ab4ff',1);
    ctx.restore();
  }
  const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(4,8,22,.43)');shade.addColorStop(.22,'rgba(4,8,22,.06)');shade.addColorStop(.69,'rgba(4,8,22,.04)');shade.addColorStop(.84,'rgba(4,8,22,.3)');shade.addColorStop(1,'rgba(4,8,22,.82)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  for(let i=0;i<30;i++){
    const x=((i*353+t*(9+(i%4)*5))%(W+60))-30,y=(i*211+52*Math.sin(t*.19+i))%H;
    ctx.globalAlpha=.18+.22*(.5+.5*Math.sin(t*.8+i));ctx.fillStyle=[C.aqua,C.gold,C.pink,C.violet][i%4];ctx.beginPath();ctx.arc(x,y,1.5+(i%3),0,Math.PI*2);ctx.fill();
  }ctx.globalAlpha=1;
  if(shot){const sweep=((t*260)%2200)-200;ctx.save();ctx.globalAlpha=.12;ctx.shadowColor=shot.accent;ctx.shadowBlur=30;drawLine(sweep,180,sweep+115,860,shot.accent,3);ctx.restore();}
}
function drawHeader(scene,t,lineIndex){
  rr(34,24,W-68,78,20,'rgba(5,10,27,.84)','#ffffff36',1.2);
  text('A HISTORY OF ARTIFICIAL INTELLIGENCE',72,61,22,C.aqua,850);
  text('IDEAS  →  LIMITS  →  LEARNING',W-74,61,17,C.muted,750,'right');
  rr(50,116,W-100,5,2,'#ffffff35');
  const p=clamp(t/TL.duration),bar=ctx.createLinearGradient(50,0,W-50,0);bar.addColorStop(0,C.aqua);bar.addColorStop(.55,C.violet);bar.addColorStop(1,C.pink);rr(50,116,(W-100)*p,5,2,bar);
  if(scene&&scene.chapter){text(scene.chapter.num,78,160,18,C.gold,850);text(scene.chapter.en.toUpperCase(),122,160,16,C.ink,750);}
  if(lineIndex!==null&&lineIndex!==undefined){rr(W-132,133,78,34,17,'rgba(4,9,25,.74)','#ffffff2b',1);text(String(lineIndex+1).padStart(2,'0'),W-93,150,14,C.muted,750,'center');}
}
function drawShotTitle(shot,p){
  const enter=ease(p*5);ctx.save();ctx.globalAlpha=enter;ctx.translate(0,(1-enter)*14);
  if(shot.kicker)pill(shot.kicker,112,211,shot.accent,Math.max(180,shot.kicker.length*12+34));
  if(shot.title)text(shot.title,112,278,43,C.ink,850,'left',1680);
  ctx.restore();
}
function interludeProgress(scene,t){
  const lines=scene.lines||[];let previous=null,next=null;
  for(const item of lines){if(t>=item.end)previous=item;if(t<item.start){next=item;break;}}
  const start=previous?previous.end:scene.start,end=next?next.start:scene.end;
  return clamp((t-start)/Math.max(.01,end-start));
}
function activeCue(line,t){return(line.chunks||[]).findIndex(c=>t>=c.s&&t<c.e);}
function drawSubtitle(t,line){
  const cue=line&&(line.chunks||[]).find(c=>t>=c.s&&t<c.e);
  if(!line||!cue){subBox.style.opacity='0';return;}
  enEl.textContent=cue.en;zhEl.textContent=cue.zh;
  const fi=clamp((t-line.start)/.18),fo=clamp((line.end-t)/.22);subBox.style.opacity=String(Math.min(ease(fi),ease(fo)));
}
function renderFrame(t){
  const scene=TL.scenes.find(s=>t>=s.start&&t<s.end)||TL.scenes[TL.scenes.length-1];
  const activeLine=(scene.lines||[]).find(v=>t>=v.start&&t<v.end)||null;
  const previousLine=[...(scene.lines||[])].reverse().find(v=>v.end<=t)||null;
  const heldLine=!activeLine&&previousLine&&t-previousLine.end<.6?previousLine:null;
  const line=activeLine||heldLine;
  const shot=line&&window.STORYBOARD[line.shot];
  const p=activeLine?clamp((t-line.start)/Math.max(.01,line.end-line.start)):heldLine?1:interludeProgress(scene,t);
  const transition=window.CHAPTER_INTERLUDES&&window.CHAPTER_INTERLUDES[scene.id];
  const backdrop=shot||(transition?{plate:transition.plate,accent:transition.accent}:null);
  drawBackground(backdrop,t,p,scene);drawHeader(scene,t,activeLine?activeLine.n:null);
  if(line&&shot){
    drawShotTitle(shot,p);
    window.drawStoryVisual(shot,{ctx,t,p,step:Math.max(0,activeCue(line,t)),chunkCount:(line.chunks||[]).length,line,scene},{W,H,C,clamp,ease,mix,rr,drawLine,text,pill,glow,DATA});
    const transition=1-ease(p*10);if(transition>.01){ctx.save();ctx.globalAlpha=transition*.18;const x=clamp(p*7)*W;drawLine(x,160,x+90,H-110,shot.accent,7);ctx.restore();}
  }else{
    window.drawChapterInterlude(scene,{ctx,t,p,W,H,C},{clamp,ease,mix,rr,drawLine,text,pill,glow});subBox.style.opacity='0';
  }
  drawSubtitle(t,activeLine);
}

window.DURATION=TL.duration;
window.renderFrame=renderFrame;
Promise.all(plateNames.map(name=>new Promise(resolve=>{
  const image=plates[name];
  if(image.complete){resolve();return;}
  image.onload=resolve;image.onerror=resolve;
}))).then(()=>{window.READY=true;renderFrame(0);});
