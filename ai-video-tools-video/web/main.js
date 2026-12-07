const canvas = document.getElementById('frame');
const ctx = canvas.getContext('2d');
const W = 1920, H = 1080, TL = window.TIMELINE;
const C = { bg:'#080d1b', panel:'#111d31', panel2:'#162641', ink:'#f5f2ec', muted:'#aebbd0', teal:'#68e0d0', gold:'#ffd487', violet:'#ba9aff', coral:'#ff987b', blue:'#81b8ff', green:'#95e4a6' };
const scenes = TL.scenes;

function rr(x,y,w,h,r,fill,stroke=null,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}}
function line(x1,y1,x2,y2,color=C.teal,width=3){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function text(s,x,y,size=30,color=C.ink,weight=500,align='left',font='Inter, Arial, sans-serif'){
  ctx.font=`${weight} ${size}px ${font}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(s),x,y);
}
function wrap(s,x,y,max,size,color=C.ink,weight=500,lineH=1.3,font='Inter, Arial, sans-serif'){
  ctx.font=`${weight} ${size}px ${font}`;ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='top';
  const words=String(s).split(/\s+/);let row='',rows=[];
  for(const word of words){const test=row?row+' '+word:word;if(ctx.measureText(test).width>max&&row){rows.push(row);row=word}else row=test}
  if(row)rows.push(row);rows.forEach((v,i)=>ctx.fillText(v,x,y+i*size*lineH));return rows.length*size*lineH;
}
function pill(label,x,y,color=C.teal,w=null){ctx.font='600 20px Inter, Arial, sans-serif';const pw=w||ctx.measureText(label).width+36;rr(x,y,pw,38,19,color+'22',color+'77',1);text(label,x+pw/2,y+19,18,color,600,'center');return pw}
function card(x,y,w,h,title,sub,color=C.teal,index=''){
  rr(x,y,w,h,22,C.panel,'#ffffff20',1.4);rr(x+18,y+18,9,h-36,5,color);
  if(index)text(index,x+52,y+45,18,color,700);text(title,x+52,y+89,31,C.ink,700);
  if(sub)wrap(sub,x+52,y+126,w-80,22,C.muted,400,1.35);
}
function bg(t){
  const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0d1930');g.addColorStop(.55,'#09101f');g.addColorStop(1,'#120f24');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<38;i++){const x=(i*317+80)%W,y=(i*193+40)%H;ctx.globalAlpha=.14+.08*Math.sin(t*.4+i);ctx.fillStyle=i%3===0?C.teal:'#b7c9e8';ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
}
function header(scene,t){
  rr(44,34,W-88,72,18,'#08101edc','#ffffff16');
  text('AI VIDEO TOOLS, COMPARED',76,70,22,C.teal,700);text('STYLES · COST · WORKFLOW',W-76,70,18,C.muted,600,'right');
  const p=scene?scene.start/TL.duration:0;rr(48,125,W-96,4,2,'#ffffff18');rr(48,125,(W-96)*Math.max(0,Math.min(1,t/TL.duration)),4,2,C.teal);
  if(scene?.chapter){text(scene.chapter.num,78,170,20,C.gold,700);text(scene.chapter.en.toUpperCase(),116,170,20,C.muted,600)}
}
function subtitle(t,scene){
  const active=(scene?.lines||[]).find(ln=>t>=ln.start&&t<=ln.end);
  if(!active)return;
  rr(96,872,W-192,160,18,'#060b16eF','#ffffff23',1);
  const en=wrap(active.en,136,894,W-270,27,C.ink,600,1.23);
  const zh=active.zh;
  ctx.font='400 24px "Microsoft YaHei", "Noto Sans SC", Arial, sans-serif';ctx.fillStyle=C.gold;ctx.textAlign='left';ctx.textBaseline='top';
  const zhLines=[];let row='';for(const ch of zh){const test=row+ch;if(ctx.measureText(test).width>W-270&&row){zhLines.push(row);row=ch}else row=test}if(row)zhLines.push(row);
  zhLines.slice(0,2).forEach((v,i)=>ctx.fillText(v,136,894+en+5+i*32));
}
function intro(t){
  const a=Math.min(1,t/1.2);ctx.globalAlpha=a;
  text('MAKE THE VIDEO',W/2,290,25,C.teal,700,'center');
  text('you actually imagined',W/2,376,67,C.ink,700,'center');
  text('Choose the workflow that fits the shot.',W/2,439,28,C.muted,400,'center');
  const labels=[['GENERATE',C.teal],['CODE',C.violet],['HYBRID',C.coral]];
  labels.forEach((v,i)=>{const x=500+i*470,y=560+10*Math.sin(t*1.7+i);rr(x,y,360,170,26,'#102039',v[1]+'aa',2);text(v[0],x+180,y+83,34,v[1],700,'center')});ctx.globalAlpha=1;
}
function threePaths(t){
  const arr=[['01','TEXT → VIDEO','Model invents the shot',C.teal],['02','IMAGE → VIDEO','You guide the first frame',C.violet],['03','CODE → VIDEO','You draw every frame',C.coral]];
  arr.forEach((v,i)=>{const x=126+i*570,y=280;rr(x,y,520,470,28,C.panel,'#ffffff24',1.5);pill(v[0],x+32,y+32,v[3],62);text(v[1],x+32,y+112,29,C.ink,700);wrap(v[2],x+32,y+158,450,24,C.muted,400);
    const sy=y+250;rr(x+32,sy,456,160,18,'#0a1220',v[3]+'77',1.4);
    if(i===0){for(let k=0;k<5;k++){const xx=x+72+k*78;rr(xx,sy+46,58,68,10,['#244c69','#563769','#865239','#225453','#75433d'][k],null);ctx.globalAlpha=.55;text('▶',xx+29,sy+80,20,'#ffffff',700,'center');ctx.globalAlpha=1}}
    if(i===1){rr(x+95,sy+35,116,92,12,'#5c4c78');rr(x+244,sy+35,116,92,12,'#217d82');line(x+211,sy+81,x+242,sy+81,v[3],4);text('↗',x+226,sy+81,32,v[3],700,'center')}
    if(i===2){text('{ }',x+260,sy+75,44,v[3],700,'center');line(x+86,sy+117,x+427,sy+117,'#ffffff44',2);for(let k=0;k<6;k++)rr(x+88+k*58,sy+110,34,12,5,v[3]+'99')}
  });
}
function toolMap(t){
  const rows=[
    ['Google Flow / Veo','cinematic scenes · native sound',C.teal],['Runway','creative control · editing',C.violet],['Kling','human motion · image-to-video',C.coral],['Adobe Firefly','Adobe workflow · partner models',C.gold],['Pika','effects · fast experiments',C.green],['Luma','Ray + other models · edit tools',C.blue]
  ];
  rows.forEach((r,i)=>{const y=250+i*88;rr(210,y,1500,68,16,C.panel,'#ffffff18');rr(230,y+15,8,38,4,r[2]);text(r[0],264,y+34,27,C.ink,700);text(r[1],720,y+34,24,C.muted,400);pill('PLATFORM',1480,y+15,r[2],180)});
  text('Compare products by workflow, not just model name.',W/2,814,24,C.gold,600,'center');
}
function prices(t){
  const data=[
    ['$19.99','Google AI Pro','1,000 Flow credits/mo',C.teal],['$9.99','Adobe Standard','2,000 credits/mo',C.gold],['$15','Runway Standard','625 credits/mo',C.violet],['$8.80*','Kling Standard','660 credits/mo',C.coral],['$10','Pika Starter','600 credits/mo',C.green],['$30','Luma Plus','credits vary by model',C.blue]
  ];
  data.forEach((r,i)=>{const col=i%3,row=Math.floor(i/3),x=155+col*550,y=250+row*245;rr(x,y,500,205,24,C.panel,'#ffffff20');text(r[0],x+32,y+56,42,r[3],700);text(r[1],x+32,y+112,27,C.ink,700);text(r[2],x+32,y+158,22,C.muted,400);});
  rr(155,760,1610,72,16,'#173b3a','#68e0d055');text('CODE-ONLY',190,796,20,C.teal,700);text('$0 per video-model clip',380,796,25,C.ink,700);text('time + optional TTS / compute',920,796,22,C.muted,400);
  text('*Kling renewal price shown; the first-month offer and regional prices differ. USD, before tax. Check checkout.',W/2,846,18,C.muted,400,'center');
}
function strengths(t){
  const data=[
    ['Google Flow / Veo','Cinematic scenes, atmosphere, generated sound',C.teal],
    ['Runway','Directed shots, iterative edits, finishing controls',C.violet],
    ['Kling','People, expressive motion, image-to-video action',C.coral],
    ['Adobe Firefly','Editor-led campaigns and Adobe workflows',C.gold],
    ['Pika','Short effects, playful styles, quick experiments',C.green],
    ['Luma','Cinematic movement, style changes, video edits',C.blue],
    ['Code-only','Titles, diagrams, labels and exact timing',C.gold]
  ];
  text('A USEFUL FIRST TOOL TO TRY FOR…',190,270,18,C.muted,700);
  data.forEach((r,i)=>{const y=315+i*69;rr(165,y,1590,56,14,i%2?'#ffffff08':'#ffffff03');rr(185,y+13,7,30,4,r[2]);text(r[0],220,y+28,22,C.ink,700);text(r[1],570,y+28,22,C.muted,400)});
  text('These are workflow starting points, not a quality ranking.',W/2,815,20,C.gold,600,'center');
}
function choosePath(t){
  const items=[['PROMPT → VIDEO','Explore a new idea quickly',C.teal],['IMAGE → VIDEO','Keep a subject or art direction',C.violet],['CODE-ONLY','Teach, label, measure, repeat',C.gold],['HYBRID','Mix generated shots with diagrams',C.coral]];
  items.forEach((v,i)=>{const x=155+(i%2)*820,y=275+Math.floor(i/2)*235;card(x,y,760,190,v[0],v[1],v[2],`0${i+1}`)});
}
function guideCards(scene,t){
  const ids={guide_brief:[['AUDIENCE','Who is this for?'],['TAKEAWAY','What should they remember?'],['STYLE','What should it feel like?'],['FORMAT','16:9, 9:16, or square?']],guide_storyboard:[['SHOT 01','One subject'],['SHOT 02','One action'],['SHOT 03','One camera move'],['SHOT 04','One clear transition']],guide_prompt:[['SUBJECT','Paper robot'],['ACTION','Opens one eye'],['CAMERA','Slow push-in'],['LIGHT + STYLE','Morning light · stop motion']],guide_generate:[['DRAFT','Check the idea cheaply'],['COMPARE','Keep the clearest take'],['REFINE','Change one thing'],['FINAL','Upscale the winner']]};
  (ids[scene.id]||[]).forEach((v,i)=>{const x=180+(i%2)*810,y=280+Math.floor(i/2)*220;card(x,y,750,175,v[0],v[1],[C.teal,C.violet,C.coral,C.gold][i],`0${i+1}`)});
}
function codeSteps(t){
  const nodes=[['SCRIPT +\nTIMELINE',190,350,C.teal],['CANVAS / SVG\nSCENES',575,350,C.violet],['VOICE +\nSUBTITLES',960,350,C.coral],['FFMPEG\nEXPORT',1345,350,C.gold]];
  nodes.forEach(([label,x,y,color],i)=>{rr(x,y,340,150,22,C.panel,color+'99',2);String(label).split('\n').forEach((s,k)=>text(s,x+170,y+57+k*42,25,color,700,'center'));if(i<nodes.length-1){line(x+340,y+75,x+385,y+75,'#ffffff66',3);text('›',x+364,y+67,36,C.ink,700,'center')}});
  rr(265,570,1390,205,20,'#0b1322','#ffffff18');
  const code=['for each scene in timeline:','  draw shapes, type and motion at time t','  place narration cues and subtitles','encode frames + audio → 1080p video'];
  code.forEach((s,i)=>text(s,320,615+i*38,23,i===3?C.gold:C.teal,500,'left','Consolas, monospace'));
}
function editTimeline(t){
  const x=170,y=330,w=1580;rr(x,y,w,400,26,C.panel,'#ffffff20');
  text('EDITOR TIMELINE',x+34,y+45,22,C.teal,700);
  const labels=[['VIDEO',C.violet],['VOICE',C.teal],['MUSIC',C.coral],['CAPTIONS',C.gold]];
  labels.forEach((r,i)=>{const yy=y+100+i*67;text(r[0],x+35,yy+16,17,C.muted,700);for(let j=0;j<6;j++){const xx=x+175+j*220;const width=140+(j%3)*22;rr(xx,yy,width,34,8,r[1]+(j%2?'bb':'77'));if(i===0&&j<5)text(['HOOK','SCENE','CUT','DEMO','WRAP'][j],xx+12,yy+17,14,'#08101b',700)}});
  line(x+880,y+90,x+880,y+372,C.gold,3);text('PLAYHEAD',x+880,y+390,14,C.gold,700,'center');
}
function qualityCheck(t){
  const checks=[['Motion follows the prompt',C.teal],['Face / object stays consistent',C.violet],['No flicker or bending',C.coral],['Text is added in the editor',C.gold],['Voice and music are balanced',C.green],['Export looks right on phone + desktop',C.blue]];
  checks.forEach((r,i)=>{const y=260+i*83;rr(320,y,1280,64,16,C.panel,'#ffffff18');rr(348,y+16,32,32,9,'#153a34',r[1],2);text('✓',364,y+32,20,r[1],700,'center');text(r[0],405,y+32,25,C.ink,500)});
}
function wrapUp(t){
  const list=[['Need motion?','Use an AI video generator',C.teal],['Need precision?','Use code-only animation',C.gold],['Need both?','Combine the two',C.coral]];
  list.forEach((r,i)=>{const x=185+i*530;rr(x,315,475,250,24,C.panel,r[2]+'88',2);text(r[0],x+30,375,25,r[2],700);wrap(r[1],x+30,425,410,32,C.ink,700,1.25)});
  text('Start with a draft. Spend credits only after the shot works.',W/2,675,25,C.muted,500,'center');
}
function outro(t){
  text('AI VIDEO',W/2,320,27,C.teal,700,'center');text('Pick the path that fits.',W/2,405,57,C.ink,700,'center');
  pill('GENERATE',490,520,C.teal,260);pill('CODE',830,520,C.gold,260);pill('HYBRID',1170,520,C.coral,260);
  text('Uio  ×  Codex',W/2,670,27,C.muted,500,'center');
}
const draw={intro,three_paths:threePaths,tool_map:toolMap,prices,strengths,choose:choosePath,guide_brief:guideCards,guide_storyboard:guideCards,guide_prompt:guideCards,guide_generate:guideCards,code_steps:codeSteps,edit:editTimeline,quality_check:qualityCheck,wrap:wrapUp,outro};
window.renderFrame = t => {
  const scene=scenes.find((s,i)=>t>=s.start&&(t<(scenes[i+1]?.start??TL.duration)))||scenes[scenes.length-1];
  bg(t);header(scene,t);
  const fn=draw[scene.id];if(fn){if(['guide_brief','guide_storyboard','guide_prompt','guide_generate'].includes(scene.id))fn(scene,t);else fn(t)}
  subtitle(t,scene);
};
window.DURATION=TL.duration;window.READY=true;
window.renderFrame(0);
