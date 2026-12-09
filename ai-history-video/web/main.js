const canvas = document.getElementById('frame');
const ctx = canvas.getContext('2d');
const W = 1920, H = 1080, TL = window.TIMELINE, DATA = window.HISTORY_DATA;
const C = { ink:'#fff9ff', muted:'#d0d5f1', aqua:'#35eaff', pink:'#ff5d93', gold:'#ffd24e', violet:'#ad69ff', blue:'#5c83ff', green:'#51ffc0', navy:'#080b20' };
const scenes = TL.scenes;
const enEl = document.querySelector('#subs .en'), zhEl = document.querySelector('#subs .zh'), subBox = document.getElementById('subs');
const art = new Image(); art.src = '../assets/ai-history-panorama.png';
let artReady = false; art.onload = () => { artReady = true; };

const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
const ease = v => { v=clamp(v); return 1-Math.pow(1-v,3); };
const mix = (a,b,p) => a+(b-a)*p;
function rr(x,y,w,h,r,fill,stroke=null,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}}
function line(x1,y1,x2,y2,color=C.aqua,width=3){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function text(s,x,y,size=28,color=C.ink,weight=600,align='left'){
  ctx.font=`${weight} ${size}px Inter,"Microsoft YaHei",Arial,sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(s),x,y);
}
function wrap(s,x,y,max,size,color=C.ink,weight=500,lineH=1.25){
  ctx.font=`${weight} ${size}px Inter,"Microsoft YaHei",Arial,sans-serif`;ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='top';
  const words=String(s).split(/\s+/);let row='',rows=[];for(const word of words){const test=row?row+' '+word:word;if(ctx.measureText(test).width>max&&row){rows.push(row);row=word}else row=test}
  if(row)rows.push(row);rows.forEach((v,i)=>ctx.fillText(v,x,y+i*size*lineH));return rows.length*size*lineH;
}
function pill(label,x,y,color=C.aqua,w=null){ctx.font='700 17px Inter,Arial,sans-serif';const pw=w||ctx.measureText(label).width+36;rr(x,y,pw,36,18,color+'22',color+'aa',1.3);text(label,x+pw/2,y+18,16,color,750,'center');return pw}
function glow(x,y,r,color,alpha=.24){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function sceneP(scene,t){return clamp((t-scene.start)/Math.max(.01,scene.end-scene.start));}
function drawArt(t,alpha=.52,focus=0,scale=1){
  if(!artReady)return;const iw=art.naturalWidth,ih=art.naturalHeight;
  const zoom=scale*(1.035+.027*Math.sin(t*.17)),s=Math.max(W/iw,H/ih)*zoom,dw=iw*s,dh=ih*s;
  const drift=Math.sin(t*.11)*32,px=(W-dw)/2+drift-focus*180,py=(H-dh)/2+14*Math.sin(t*.09);
  ctx.save();ctx.globalAlpha=alpha;ctx.filter='saturate(1.65) contrast(1.13) brightness(1.12)';ctx.drawImage(art,px,py,dw,dh);ctx.restore();
}
function background(t,scene){
  const p=sceneP(scene,t),g=ctx.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'#091832');g.addColorStop(.46,'#10133a');g.addColorStop(1,'#160c2b');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  glow(270+90*Math.sin(t*.13),320,520,C.blue,.26);glow(1570+90*Math.cos(t*.11),300,570,C.violet,.22);glow(890,860+45*Math.sin(t*.16),440,C.pink,.11);
  let focus=0;if(scene.id==='dreams')focus=-.55;else if(scene.id==='birth')focus=-.16;else if(scene.id==='rules')focus=.05;else if(scene.id==='learning')focus=.55;else if(scene.id==='generation')focus=.85;
  drawArt(t,scene.id==='intro'||scene.id==='ending'?.74:.32,focus,scene.id==='intro'||scene.id==='ending'?1.055:1.02);
  const shade=ctx.createLinearGradient(0,140,0,H);shade.addColorStop(0,'rgba(5,8,25,.14)');shade.addColorStop(.58,'rgba(5,8,25,.16)');shade.addColorStop(1,'rgba(5,8,25,.47)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  // Slow moving particles and streaks give the still artwork a sense of depth.
  for(let i=0;i<58;i++){
    const x=((i*337+t*(10+(i%5)*3))%(W+40))-20,y=(i*193+70*Math.sin(t*.23+i))%H;
    const r=1.5+(i%4)*.7,a=.22+.25*(.5+.5*Math.sin(t*.8+i));ctx.globalAlpha=a;ctx.fillStyle=[C.aqua,C.pink,C.gold,C.violet][i%4];ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }ctx.globalAlpha=1;
  const sweep=((t*125)%2400)-260;ctx.save();ctx.globalAlpha=.13;ctx.shadowColor=C.aqua;ctx.shadowBlur=26;line(sweep,185,sweep+160,790,C.aqua,5);ctx.restore();
}
function header(scene,t){
  const p=clamp(t/TL.duration);rr(38,28,W-76,78,19,'rgba(6,11,31,.78)','#ffffff2c',1.2);
  text('A HISTORY OF ARTIFICIAL INTELLIGENCE',74,66,23,C.aqua,800);text('RULES  →  LEARNING  →  GENERATION',W-72,66,18,C.muted,700,'right');
  rr(52,118,W-104,5,2,'#ffffff26');const pg=ctx.createLinearGradient(52,0,W-52,0);pg.addColorStop(0,C.aqua);pg.addColorStop(.55,C.violet);pg.addColorStop(1,C.pink);rr(52,118,(W-104)*p,5,2,pg);
  if(scene.chapter){text(scene.chapter.num,78,163,20,C.gold,800);text(scene.chapter.en.toUpperCase(),124,163,19,C.ink,700)}
}
function sectionTitle(kicker,title,color=C.aqua){pill(kicker,132,224,color,Math.max(230,kicker.length*13+44));text(title,132,294,39,C.ink,800)}
function intro(t,scene){
  const p=ease(sceneP(scene,t)*3.5);ctx.globalAlpha=p;
  text('A VISUAL HISTORY OF',W/2,272,25,C.aqua,800,'center');text('ARTIFICIAL INTELLIGENCE',W/2,378,77,C.ink,850,'center');
  text('人工智能发展史',W/2,460,43,C.gold,700,'center');text('FROM RULES TO LEARNING TO GENERATION',W/2,522,24,C.muted,700,'center');
  const names=['IMAGINE','PROGRAM','LEARN','GENERATE'];const colors=[C.gold,C.pink,C.aqua,C.violet];
  names.forEach((s,i)=>{const bx=344+i*410,x=bx+(1-ease(sceneP(scene,t)*2.2))*((i%2===0)?-120:120),y=652+10*Math.sin(t*1.7+i);ctx.save();ctx.shadowColor=colors[i];ctx.shadowBlur=24;rr(x,y,300,84,25,'rgba(11,22,55,.91)',colors[i]+'dd',2);ctx.restore();text(s,x+150,y+42,22,colors[i],800,'center');if(i<3){const q=clamp((t-scene.start-1.0)/2);line(x+300,y+42,x+365,y+42,colors[i]+'aa',3*q);text('›',x+336,y+34,34,C.ink,800,'center')}});ctx.globalAlpha=1;
}
function gear(x,y,r,rot,color){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.shadowColor=color;ctx.shadowBlur=18;ctx.strokeStyle=color;ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);line(0,r-4,0,r+12,color,6)}ctx.beginPath();ctx.arc(0,0,r*.25,0,Math.PI*2);ctx.stroke();ctx.restore()}
function dreams(t,scene){
  sectionTitle('BEFORE COMPUTERS','A human question becomes a test',C.gold);
  gear(430,555,142,t*.23,C.gold);gear(652,660,92,-t*.31,C.pink);
  const labels=[['MYTH','Could a thing act alive?'],['MATH','What can a machine compute?'],['TEST','What would intelligence look like?']];
  labels.forEach((v,i)=>{const y=410+i*135,x=900+(1-ease(sceneP(scene,t)*2.3))*(i%2?80:-80),c=[C.gold,C.aqua,C.violet][i];glow(x+22,y+43,80,c,.18);rr(x,y,800,92,22,'rgba(7,17,42,.87)',c+'bb',1.8);pill(v[0],x+26,y+27,c,120);text(v[1],x+180,y+46,26,C.ink,650);});
  line(256,814,1650,814,'#ffffff40',2);const dot=260+((t*180)%1340);glow(dot,814,70,C.aqua,.45);ctx.beginPath();ctx.arc(dot,814,9,0,Math.PI*2);ctx.fillStyle=C.aqua;ctx.fill();text('1936 · TURING MACHINES',960,814,19,C.muted,750,'center');
}
function birth(t,scene){
  sectionTitle('DARTMOUTH · 1955 → 1956','A proposal gives the field a name',C.aqua);
  const x0=255,x1=1665,y=572;line(x0,y,x1,y,'#ffffff45',6);const pulse=(t*210)%(x1-x0);line(x0,y,x0+pulse,y,C.aqua,8);
  [0,1].forEach((i)=>{const x=i===0?510:1410,c=i===0?C.gold:C.aqua,yr=i===0?'1955':'1956',label=i===0?'THE PROPOSAL':'SUMMER WORKSHOP';glow(x,y,140,c,.22);ctx.beginPath();ctx.arc(x,y,23+3*Math.sin(t*2+i),0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
    rr(x-220,390,440,115,25,'rgba(7,17,42,.91)',c+'bb',2);text(yr,x,428,36,c,850,'center');text(label,x,475,18,C.ink,750,'center');});
  const topics=[['LANGUAGE',C.pink],['LOGIC',C.gold],['NEURON NETS',C.violet],['LEARNING',C.green]];
  topics.forEach((a,i)=>{const x=280+i*455;const y0=710+14*Math.sin(t*1.5+i);glow(x+130,y0,105,a[1],.16);rr(x,y0,300,64,19,'rgba(8,21,48,.9)',a[1]+'88',1.5);text(a[0],x+150,y0+32,18,a[1],800,'center')});
  text('A bold conjecture: describe intelligence precisely enough to simulate it.',W/2,825,21,C.ink,600,'center');
}
function winter(t,scene){
  sectionTitle('A QUALITATIVE TIMELINE','The winters were pauses in funding and belief',C.pink);
  text('A TIMELINE OF MILESTONES · NOT A MEASURED FUNDING SERIES',W/2,360,17,C.muted,700,'center');
  const x0=200,x1=1720,y=590;line(x0,y,x1,y,'#ffffff55',8);
  const points=[
    {x:300,year:'1950s–60s',title:'Early optimism',sub:'narrow demos',c:C.gold},
    {x:690,year:'1973',title:'Lighthill review',sub:'UK funding cuts',c:C.pink},
    {x:1100,year:'1980s',title:'Expert systems',sub:'commercial boom',c:C.violet},
    {x:1570,year:'late 1980s',title:'Market collapse',sub:'another winter',c:C.aqua}
  ];
  const flow=(t*230)%(x1-x0);
  points.forEach((p,i)=>{const enter=ease((sceneP(scene,t)-i*.12)*2.2);glow(p.x,y,112,p.c,.22);ctx.beginPath();ctx.arc(p.x,y,18+4*Math.sin(t*2+i),0,Math.PI*2);ctx.fillStyle=p.c;ctx.fill();
    const up=i%2===0,cy=up?465:718;line(p.x,y+(up?-22:22),p.x,cy+(up?65:-65),p.c+'bb',2);text(p.year,p.x,cy,20,p.c,800,'center');text(p.title,p.x,cy+39,20,C.ink,750,'center');text(p.sub,p.x,cy+71,16,C.muted,550,'center');});
  const fx=x0+flow;glow(fx,y,78,C.ink,.42);ctx.beginPath();ctx.arc(fx,y,8,0,Math.PI*2);ctx.fillStyle=C.ink;ctx.fill();
  rr(490,812,940,43,20,'rgba(7,11,31,.68)','#ffffff22',1);text('Research continued through each cycle; labels and dates are approximate.',W/2,834,17,C.muted,600,'center');
}
function rules(t,scene){
  sectionTitle('EXPERT SYSTEMS · 1970s–80s','Knowledge becomes a branching path',C.violet);
  const nodes=[{x:250,y:545,w:300,h:135,title:'SYMPTOMS',sub:'evidence',c:C.pink},{x:810,y:395,w:300,h:135,title:'IF / THEN',sub:'encoded rules',c:C.gold},{x:810,y:685,w:300,h:135,title:'CONFIDENCE',sub:'uncertainty',c:C.violet},{x:1380,y:545,w:320,h:135,title:'ADVICE',sub:'MYCIN research',c:C.green}];
  const conns=[[550,612,810,462],[550,612,810,752],[1110,462,1380,612],[1110,752,1380,612]];
  conns.forEach((a,i)=>{line(a[0],a[1],a[2],a[3],'#ffffff48',5);const q=(t*.65+i*.23)%1,px=mix(a[0],a[2],q),py=mix(a[1],a[3],q);glow(px,py,42,[C.pink,C.gold,C.violet,C.green][i],.45);ctx.beginPath();ctx.arc(px,py,7,0,Math.PI*2);ctx.fillStyle=[C.pink,C.gold,C.violet,C.green][i];ctx.fill()});
  nodes.forEach((n,i)=>{const pop=ease((sceneP(scene,t)-i*.08)*3);ctx.save();ctx.translate(0,(1-pop)*26);ctx.shadowColor=n.c;ctx.shadowBlur=24;rr(n.x,n.y,n.w,n.h,24,'rgba(8,18,47,.94)',n.c+'dd',2);ctx.restore();text(n.title,n.x+n.w/2,n.y+52,19,n.c,850,'center');text(n.sub,n.x+n.w/2,n.y+94,22,C.ink,650,'center')});
  text('Useful in a narrow domain · difficult to maintain as rules grow',W/2,842,20,C.muted,600,'center');
}
function drawNeuronNetwork(t){
  const layers=[3,5,5,3],xs=[200,390,590,800],ys=[430,400,400,440];
  for(let l=0;l<layers.length-1;l++)for(let i=0;i<layers[l];i++)for(let j=0;j<layers[l+1];j++){
    const x1=xs[l],y1=ys[l]+i*75,x2=xs[l+1],y2=ys[l+1]+j*75;line(x1+15,y1,x2-15,y2,'#31eaff34',1.6);
    const ph=(t*.38+i*.17+j*.09+l*.21)%1;if(ph<.08){const q=ph/.08,px=mix(x1+15,x2-15,q),py=mix(y1,y2,q);glow(px,py,28,C.aqua,.52);ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);ctx.fillStyle=C.aqua;ctx.fill()}
  }
  layers.forEach((n,l)=>{for(let i=0;i<n;i++){const x=xs[l],y=ys[l]+i*75,c=[C.gold,C.aqua,C.violet,C.pink][l];glow(x,y,34,c,.19);ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke()}});
  text('INPUT',200,368,15,C.gold,750,'center');text('FEATURES',590,350,15,C.violet,750,'center');text('PREDICTION',800,368,15,C.pink,750,'center');
}
function imageNetChart(t,scene){
  const d=DATA.imagenet2012,x=1005,y=340,w=770,h=438,bottom=702,left=1090,top=420,chartH=255,max=30;
  rr(x,y,w,h,26,'rgba(7,15,39,.88)','#ffffff28',1.2);text(d.title,x+34,y+38,23,C.ink,800);pill('LOWER IS BETTER',x+w-220,y+19,C.green,184);
  [0,10,20,30].forEach(v=>{const yy=bottom-v/max*chartH;line(left,yy,x+w-42,yy,'#ffffff1d',1);text(`${v}%`,left-22,yy,14,C.muted,550,'right')});
  const reveal=ease(clamp((sceneP(scene,t)-.49)*4));
  d.values.forEach((v,i)=>{const bx=left+118+i*260,bw=150,bh=(v.value/max*chartH)*reveal,by=bottom-bh;const grad=ctx.createLinearGradient(0,by,0,bottom);grad.addColorStop(0,v.color);grad.addColorStop(1,v.color+'66');ctx.save();ctx.shadowColor=v.color;ctx.shadowBlur=26;rr(bx,by,bw,bh,18,grad);ctx.restore();
    text(`${v.value.toFixed(1)}%`,bx+bw/2,by-28,31,v.color,850,'center');text(v.label,bx+bw/2,bottom+31,17,C.ink,700,'center')});
  text(d.note,x+w/2,y+h-18,15,C.muted,550,'center');
}
function learning(t,scene){
  sectionTitle('DATA + COMPUTE','A network learns what rules could not',C.aqua);
  rr(100,342,810,470,28,'rgba(7,15,39,.66)','#ffffff1f',1);drawNeuronNetwork(t);pill('SIGNALS MOVE · WEIGHTS ADJUST',230,780,C.violet,540);
  imageNetChart(t,scene);
}
function tokenFlow(t){
  const words=['THE','PAST','SHAPES','WHAT','COMES','NEXT'],xs=[300,555,810,1065,1320,1575],y=380;
  for(let i=0;i<words.length;i++)for(let j=i+1;j<words.length;j++){
    const phase=(t*.22+i*.17+j*.09)%1;ctx.globalAlpha=.09+.12*(.5+.5*Math.sin(t*2+i+j));line(xs[i],y+40,xs[j],y+40,C.violet,1.4);ctx.globalAlpha=1;
    if(phase<.09){const q=phase/.09,px=mix(xs[i],xs[j],q);glow(px,y+40,24,C.aqua,.45);ctx.beginPath();ctx.arc(px,y+40,5,0,Math.PI*2);ctx.fillStyle=C.aqua;ctx.fill()}
  }
  words.forEach((s,i)=>{const c=[C.gold,C.pink,C.violet,C.aqua,C.green,C.blue][i],lift=8*Math.sin(t*1.5+i*.75);ctx.save();ctx.shadowColor=c;ctx.shadowBlur=15;rr(xs[i]-82,y-6+lift,164,70,18,'rgba(11,19,51,.92)',c+'bb',1.7);ctx.restore();text(s,xs[i],y+29+lift,18,C.ink,800,'center')});
}
function gptScaleChart(t,scene){
  const d=DATA.gpt3,x=160,y=506,w=1600,h=300,bottom=746,top=564,barW=170,min=8,max=11.3;
  rr(112,480,1696,342,28,'rgba(7,15,39,.88)','#ffffff28',1.2);text(d.title,150,524,22,C.ink,800);pill('LOG SCALE',1585,505,C.pink,155);
  [8,9,10,11].forEach(v=>{const yy=bottom-(v-min)/(max-min)*(bottom-top);line(310,yy,1690,yy,'#ffffff20',1);text(`10^${v}`,285,yy,14,C.muted,550,'right')});
  const reveal=ease(clamp((sceneP(scene,t)-.1)*4));
  d.sizes.forEach((m,i)=>{const bx=440+i*315,lg=Math.log10(m.value),p=(lg-min)/(max-min),bh=50+p*135*reveal,by=bottom-bh;const grad=ctx.createLinearGradient(0,by,0,bottom);grad.addColorStop(0,m.color);grad.addColorStop(1,m.color+'55');ctx.save();ctx.shadowColor=m.color;ctx.shadowBlur=22;rr(bx,by,barW,bh,15,grad);ctx.restore();text(m.label,bx+barW/2,by-24,23,m.color,850,'center');text(`MODEL ${i+1}`,bx+barW/2,bottom+23,14,C.ink,650,'center')});
  text(d.note,960,798,15,C.muted,550,'center');
}
function generation(t,scene){
  sectionTitle('TRANSFORMERS · 2017','Attention lets context flow',C.violet);tokenFlow(t);gptScaleChart(t,scene);
}
function ending(t,scene){
  const p=sceneP(scene,t);text('NOT A STRAIGHT LINE',W/2,318,24,C.gold,850,'center');
  text('Ideas. Limits. Learning.',W/2,417,62,C.ink,850,'center');text('人工智能：人类持续提出的问题',W/2,497,31,C.aqua,700,'center');
  const x=650+(1-ease(p*1.7))*-200;rr(x,660,620,92,28,'rgba(8,18,48,.88)','#ffffff44',1.4);text('THE STORY IS STILL UNFOLDING',960,706,21,C.violet,800,'center');
  glow(960,832,200,C.pink,.12);text('Uio  ×  Codex',W/2,825,24,C.muted,700,'center');
}
function subtitle(t,scene){
  const active=(scene.lines||[]).find(ln=>t>=ln.start&&t<=ln.end);
  const cue=active&&(active.chunks||[]).find(c=>t>=c.s&&t<c.e);
  if(!active||!cue){subBox.style.opacity='0';return}
  enEl.textContent=cue.en;zhEl.textContent=cue.zh;
  const fadeIn=clamp((t-active.start)/.18),fadeOut=clamp((active.end-t)/.22);subBox.style.opacity=String(Math.min(ease(fadeIn),ease(fadeOut)));
}
function renderFrame(t){
  const scene=scenes.find(s=>t>=s.start&&t<=s.end)||scenes[scenes.length-1];background(t,scene);
  if(scene.id==='intro')intro(t,scene);else if(scene.id==='dreams')dreams(t,scene);else if(scene.id==='birth')birth(t,scene);else if(scene.id==='winter')winter(t,scene);else if(scene.id==='rules')rules(t,scene);else if(scene.id==='learning')learning(t,scene);else if(scene.id==='generation')generation(t,scene);else ending(t,scene);
  header(scene,t);subtitle(t,scene);
}
window.DURATION=TL.duration;window.renderFrame=renderFrame;window.READY=true;window.MISSES=[];renderFrame(0);
