/* Chapter transitions use different visual metaphors, not a repeated progress card. */
window.CHAPTER_INTERLUDES = {
  intro:      { plate: 'automata',       accent: '#ffd166' },
  dreams:     { plate: 'turing',         accent: '#48e8ff' },
  birth:      { plate: 'dartmouth',      accent: '#ffd166' },
  winter:     { accent: '#648dff' },
  rules:      { plate: 'expert-systems', accent: '#55f0b0' },
  learning:   { accent: '#a979ff' },
  generation: { accent: '#48e8ff' },
  ending:     { plate: 'modern-ai',      accent: '#ffd166' },
};

window.drawChapterInterlude = function(scene, s, api) {
  const {ctx,t,p,W,H,C}=s;
  const {clamp,ease,mix,rr,drawLine,text,pill,glow}=api;
  const reveal=ease(p*2.2), cx=W/2, cy=555;

  function gear(x,y,r,phase,color){
    ctx.save();ctx.translate(x,y);ctx.rotate(phase);ctx.strokeStyle=color;ctx.lineWidth=9;
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<12;i++){const a=i*Math.PI/6;drawLine(Math.cos(a)*(r-6),Math.sin(a)*(r-6),Math.cos(a)*(r+26),Math.sin(a)*(r+26),color,10);}
    ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,0,r*.45,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  function panel(x,y,w,h,stroke,fill='rgba(5,13,32,.82)'){
    rr(x,y,w,h,18,fill,stroke+'cc',2);
  }
  function heading(label,color=C.ink){text(label,cx,330,29,color,850,'center',1500);}

  switch(scene.id){
    case 'intro': {
      heading('A HUMAN IDEA BECOMES A MACHINE',C.gold);
      gear(500,565,112,t*.28,C.gold);
      for(let i=0;i<9;i++){
        const x=700+i*56,shift=(t*90+i*37)%340;
        rr(x,505+24*Math.sin(t+i),38,74,7,'rgba(5,13,32,.84)',i%2?C.aqua+'99':C.gold+'99',2);
        text(i%2?'1':'0',x+19,542+24*Math.sin(t+i),17,i%2?C.aqua:C.gold,800,'center');
        if(shift<240)glow(shift+690,590,26,C.aqua,.26);
      }
      panel(1320,440,300,250,C.aqua);text('COMPUTE',1470,500,22,C.aqua,850,'center');
      for(let i=0;i<4;i++)drawLine(1385,555+i*28,1545-18*i,555+i*28,'#48e8ffb0',5);
      drawLine(635,565,1290,565,'#ffffff66',3);
      break;
    }
    case 'dreams': {
      heading('CAN A MACHINE THINK?',C.aqua);
      gear(535,590,112,-t*.18,C.gold);
      ctx.save();ctx.globalAlpha=.18+.12*Math.sin(t*2);ctx.strokeStyle=C.aqua;ctx.lineWidth=5;
      ctx.beginPath();ctx.arc(cx,570,200,-1.02,1.02);ctx.stroke();ctx.beginPath();ctx.arc(cx,570,225,2.12,4.16);ctx.stroke();ctx.restore();
      text('?',cx,555,300,C.ink,900,'center');
      panel(1210,460,300,210,C.aqua);text('TEST',1360,530,36,C.aqua,900,'center');
      text('FROM IMAGINED LIFE TO A QUESTION WE CAN ASK',cx,820,18,C.muted,700,'center');
      break;
    }
    case 'birth': {
      heading('A NEW NAME TAKES HOLD',C.gold);
      const paperX=mix(350,460,reveal),paperY=430;
      panel(paperX,paperY,510,290,'#f5e7c2','rgba(249,241,219,.94)');
      text('SUMMER STUDY',paperX+255,478,20,'#35415a',800,'center');
      for(let i=0;i<5;i++)drawLine(paperX+72,paperY+105+i*30,paperX+410-(i%2)*35,paperY+105+i*30,'#66708655',3);
      drawLine(905,575,1050,575,C.gold,4);text('→',978,575,44,C.gold,850,'center');
      ctx.save();ctx.globalAlpha=reveal;ctx.shadowColor=C.aqua;ctx.shadowBlur=36;
      panel(1120,420,390,310,C.aqua);text('AI',1315,564,142,C.ink,900,'center');ctx.restore();
      text('ARTIFICIAL INTELLIGENCE',1315,660,19,C.aqua,800,'center');
      break;
    }
    case 'winter': {
      heading('EXPECTATION MEETS THE HARD LIMITS',C.blue);
      const left=360,right=1570,top=430,bottom=745;
      for(let i=0;i<5;i++)drawLine(left,top+i*68,right,top+i*68,'#a8bbff20',2);
      drawLine(left,top,left,bottom,'#ffffff66',3);drawLine(left,bottom,right,bottom,'#ffffff66',3);
      const pts=[[0,.16],[.13,.27],[.26,.11],[.39,.35],[.53,.22],[.67,.67],[.8,.48],[.92,.72],[1,.5]];
      function curve(values,color,phase){
        ctx.beginPath();values.forEach((q,i)=>{const x=left+q[0]*(right-left),y=top+q[1]*(bottom-top)+Math.sin(t*1.1+i*.7+phase)*7;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
        ctx.strokeStyle=color;ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();
      }
      curve(pts,C.pink,0);curve(pts.map((q,i)=>[q[0],Math.min(.94,q[1]+.2+(i>5?.08:0))]),C.aqua,1.7);
      text('EXPECTATION',left+15,top-34,17,C.pink,850);text('PRACTICAL RESULTS',right-12,top-34,16,C.aqua,850,'right');
      pill('ILLUSTRATIVE CYCLE',cx,815,C.blue,270);
      break;
    }
    case 'rules': {
      heading('RULES MEET THE REAL WORLD',C.green);
      panel(250,470,250,120,C.gold);text('IF',375,530,30,C.gold,900,'center');
      const ys=[420,555,690];
      ys.forEach((y,i)=>{drawLine(500,530,760,y,C.aqua+'99',3);panel(760,y-48,260,96,C.aqua);text(i===0?'SYMPTOM':'RULE '+(i+1),890,y,20,C.aqua,850,'center');});
      drawLine(1020,555,1165,555,C.green,4);text('→',1092,555,40,C.green,850,'center');
      for(let i=0;i<3;i++){
        const x=1220+i*120,y=460+55*Math.sin(t*1.7+i);
        panel(x,y,92,178,[C.gold,C.pink,C.violet][i]);
        rr(x+17,y+25,58,52,8,['#ffd16644','#ff668c44','#ae79ff44'][i],null);
        drawLine(x+18,y+102,x+75,y+102,'#ffffff77',3);drawLine(x+18,y+123,x+66,y+123,'#ffffff55',3);
      }
      text('FROM HAND-WRITTEN RULES TO LEARNED PATTERNS',cx,815,18,C.muted,700,'center');
      break;
    }
    case 'learning': {
      heading('DATA CHANGES THE SCALE',C.violet);
      // A processor replaces the repeated node motif: data enters, computation expands, a network lights up.
      for(let i=0;i<7;i++){
        const h=62+((i*47)%130),x=300+i*56;
        rr(x,690-h,38,h,5,[C.aqua,C.gold,C.pink,C.green][i%4]+'bb',null);
      }
      text('DATA',485,760,17,C.muted,800,'center');
      panel(690,440,390,255,C.violet);rr(740,485,290,165,14,'rgba(174,121,255,.13)',C.violet+'bb',3);
      text('COMPUTE',885,550,30,C.violet,900,'center');
      for(let i=0;i<8;i++){const a=i*Math.PI/4,x=885+230*Math.cos(a),y=565+170*Math.sin(a);drawLine(885+145*Math.cos(a),565+108*Math.sin(a),x,y,C.violet+'88',4);}
      for(let i=0;i<12;i++){const x=1200+(i%4)*112,y=450+Math.floor(i/4)*105,lit=(Math.sin(t*2+i*.9)+1)/2;glow(x,y,38,C.aqua,.17+lit*.22);circleNode(x,y,11,lit>.5?C.aqua:C.blue);}
      text('LEARNED FEATURES',1368,760,17,C.muted,800,'center');
      drawLine(642,565,680,565,C.gold,5);drawLine(1087,565,1150,565,C.aqua,5);
      break;
    }
    case 'generation': {
      heading('PATTERNS BECOME CREATIONS',C.aqua);
      panel(290,430,430,280,C.aqua);text('A PROMPT',505,475,18,C.aqua,850,'center');
      text('“A bird at',355,545,30,C.ink,700);text('sunrise”',355,590,30,C.ink,700);
      for(let i=0;i<3;i++)drawLine(355,640+i*17,620-(i*32),640+i*17,'#a8bbff77',3);
      panel(840,405,690,340,C.violet,'rgba(5,13,32,.92)');
      ctx.save();ctx.beginPath();ctx.roundRect(858,423,654,304,12);ctx.clip();
      const sky=ctx.createLinearGradient(0,423,0,727);sky.addColorStop(0,'#251a55');sky.addColorStop(.62,'#e85a8b');sky.addColorStop(1,'#ffb46b');ctx.fillStyle=sky;ctx.fillRect(858,423,654,304);
      const sunX=1210+38*Math.sin(t*.45),sunY=535;glow(sunX,sunY,110,C.gold,.4);ctx.beginPath();ctx.arc(sunX,sunY,47,0,Math.PI*2);ctx.fillStyle=C.gold;ctx.fill();
      ctx.beginPath();ctx.moveTo(858,645);ctx.quadraticCurveTo(1040,540,1180,646);ctx.quadraticCurveTo(1340,730,1512,600);ctx.lineTo(1512,727);ctx.lineTo(858,727);ctx.closePath();ctx.fillStyle='#182c51';ctx.fill();
      const bx=1260+28*Math.sin(t*.8);ctx.strokeStyle='#09142a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(bx-24,520);ctx.quadraticCurveTo(bx-5,495,bx+3,520);ctx.quadraticCurveTo(bx+18,500,bx+32,518);ctx.stroke();
      ctx.restore();
      text('GENERATED IMAGE',1185,770,16,C.muted,800,'center');
      break;
    }
    case 'ending': {
      heading('A FUTURE STILL IN MOTION',C.gold);
      const orbitY=650;
      ctx.save();ctx.lineWidth=7;ctx.strokeStyle=C.aqua;ctx.shadowColor=C.aqua;ctx.shadowBlur=18;
      const endAngle=Math.PI*2*(.35+.65*reveal),steps=Math.max(4,Math.round(200*endAngle/(Math.PI*2)));
      ctx.beginPath();
      for(let i=0;i<=steps;i++){
        const a=endAngle*i/steps,r=40+a*22,x=cx+Math.cos(a)*r,y=orbitY+Math.sin(a)*r*.58;
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();ctx.restore();
      text('KEEP LOOKING CLOSER',cx,845,19,C.muted,750,'center');
      break;
    }
    default: {
      heading(scene.chapter?scene.chapter.en.toUpperCase():'THE STORY CONTINUES',C.aqua);
      pill('A NEW CHAPTER',cx,cy,C.aqua,260);
    }
  }

  function circleNode(x,y,r,color){glow(x,y,r*3,color,.28);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
};
