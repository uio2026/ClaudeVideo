/* Statement-sized visual beats. Each shot id is paired with one renderer below. */
window.drawStoryVisual = function (shot, s, api) {
  const ctx=s.ctx, t=s.t, p=s.p, step=s.step, W=api.W, H=api.H, C=api.C;
  const clamp=api.clamp,ease=api.ease,mix=api.mix,rr=api.rr,line=api.drawLine,text=api.text,pill=api.pill,glow=api.glow;
  const accent=shot.accent||C.aqua, enter=ease(p*3.2), y=548;
  function circle(x,y0,r,color,fill=true){ctx.beginPath();ctx.arc(x,y0,r,0,Math.PI*2);if(fill){ctx.fillStyle=color;ctx.fill()}else{ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()}}
  function card(x,y0,w,h,label,sub,color,active=1){
    ctx.save();ctx.globalAlpha=.55+.45*active;ctx.shadowColor=color;ctx.shadowBlur=active>.6?18:4;
    rr(x,y0,w,h,22,'rgba(7,15,38,.86)',color+'bb',1.6);ctx.restore();
    text(label,x+w/2,y0+h*.43,18,color,850,'center',w-24);
    if(sub)text(sub,x+w/2,y0+h*.72,15,C.muted,600,'center',w-24);
  }
  function dotsFlow(xs,yy,colors,phase){
    for(let i=0;i<xs.length-1;i++){
      line(xs[i]+18,yy,xs[i+1]-18,yy,'#ffffff38',3);
      const q=(phase*.9+i*.27)%1,x=mix(xs[i]+18,xs[i+1]-18,q);glow(x,yy,32,colors[i%colors.length],.45);circle(x,yy,5,colors[i%colors.length]);
    }
  }
  function network(reverse=false){
    const layers=[3,5,4,2],xs=[360,700,1040,1390],cy=565,sp=67;
    for(let l=0;l<layers.length-1;l++)for(let i=0;i<layers[l];i++)for(let j=0;j<layers[l+1];j++){
      const x1=xs[l],y1=cy-(layers[l]-1)*sp/2+i*sp,x2=xs[l+1],y2=cy-(layers[l+1]-1)*sp/2+j*sp;
      line(x1+14,y1,x2-14,y2,reverse?'#ff66883d':'#48e8ff3d',1.6);
      const q=(t*(reverse?-.45:.42)+i*.14+j*.11+l*.23+2)%1;
      if(q<.075){const v=q/.075,x=mix(x1+14,x2-14,reverse?1-v:v),yy=mix(y1,y2,reverse?1-v:v);glow(x,yy,24,reverse?C.pink:C.aqua,.55);circle(x,yy,5,reverse?C.pink:C.aqua);}
    }
    layers.forEach((n,l)=>{for(let i=0;i<n;i++){const yy=cy-(n-1)*sp/2+i*sp,c=[C.gold,C.aqua,C.violet,C.pink][l];glow(xs[l],yy,30,c,.18);circle(xs[l],yy,12,c);circle(xs[l],yy,12,'#ffffff',false);}});
    ['INPUT','HIDDEN LAYERS','OUTPUT'].forEach((v,i)=>text(v,[360,870,1390][i],390,14,[C.gold,C.violet,C.pink][i],800,'center'));
  }
  function board(x0,y0,size,dim,gridColor){
    const cell=size/(dim-1);ctx.save();ctx.strokeStyle=gridColor;ctx.lineWidth=2;
    for(let i=0;i<dim;i++){line(x0,y0+i*cell,x0+size,y0+i*cell,gridColor,2);line(x0+i*cell,y0,x0+i*cell,y0+size,gridColor,2);}ctx.restore();return cell;
  }
  function stone(x,y0,r,color){glow(x,y0,r*2,color,.16);circle(x,y0,r,color);ctx.beginPath();ctx.arc(x-r*.28,y0-r*.3,r*.25,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill();}

  switch(shot.type){
    case 'portal': {
      const x=1130,y0=566,r=205+10*Math.sin(t*1.7);
      ctx.save();ctx.shadowColor=accent;ctx.shadowBlur=30;ctx.lineWidth=12;ctx.strokeStyle=accent;ctx.beginPath();ctx.arc(x,y0,r,-1.14,1.14);ctx.stroke();ctx.restore();
      ctx.lineWidth=6;ctx.strokeStyle=C.aqua;ctx.beginPath();ctx.arc(x,y0,r-26,-1.1,1.1);ctx.stroke();
      for(let i=0;i<16;i++){const a=i*Math.PI/8+t*.18;const rr0=r+22+7*Math.sin(t+i);circle(x+Math.cos(a)*rr0,y0+Math.sin(a)*rr0,3,[C.gold,C.aqua,C.pink][i%3]);}
      dotsFlow([430,760,1110,1470],y0,[C.gold,C.pink,C.aqua,C.violet],t*.18);pill('IMAGINE',410,775,C.gold,170);pill('BUILD',760,775,C.aqua,150);pill('RETHINK',1090,775,C.violet,180);
      break;
    }
    case 'sequence': {
      const labels=shot.labels||[],gap=300,x0=270,cols=[C.gold,C.pink,C.aqua,C.violet,C.green],active=Math.min(labels.length-1,step);
      dotsFlow(labels.map((_,i)=>x0+i*gap+95),y,[...cols],t*.32);
      labels.forEach((label,i)=>{const x=x0+i*gap,lit=i<=active?1:.35,yy=475+12*Math.sin(t*1.6+i);card(x,yy,190,150,label,'',cols[i],lit);circle(x+95,yy+184,7,cols[i]);});
      text('A NEW CAPABILITY DOES NOT ERASE THE LAST',W/2,812,16,C.muted,700,'center');break;
    }
    case 'timeline': {
      const labels=shot.labels||[],x0=245,gap=285,yy=584;line(x0,yy,x0+gap*(labels.length-1),yy,'#ffffff4a',6);
      const current=clamp(p*labels.length,0,labels.length-1),px=x0+current*gap;glow(px,yy,90,accent,.42);
      labels.forEach((v,i)=>{const x=x0+i*gap,c=[C.gold,C.aqua,C.pink,C.violet,C.green,C.blue][i],on=i<=current;circle(x,yy,13,c);line(x,yy-20,x,yy+(i%2?105:-104),c+'aa',2);text(v,x,yy+(i%2?140:-145),17,on?C.ink:C.muted,800,'center');});
      text('A QUESTION PASSES THROUGH GENERATIONS',W/2,794,18,C.muted,700,'center');break;
    }
    case 'clockwork': {
      const centers=[[570,560,155],[980,560,205],[1390,560,150]];
      centers.forEach((v,i)=>{const [x,y0,r]=v;ctx.save();ctx.translate(x,y0);ctx.rotate(t*(i%2?-.18:.22));ctx.strokeStyle=[C.gold,C.aqua,C.pink][i];ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;line(Math.cos(a)*(r-10),Math.sin(a)*(r-10),Math.cos(a)*(r+18),Math.sin(a)*(r+18),[C.gold,C.aqua,C.pink][i],5);}ctx.restore();circle(x,y0,22,[C.gold,C.aqua,C.pink][i],false);});
      (shot.labels||[]).forEach((v,i)=>pill(v,390+i*415,790,[C.gold,C.aqua,C.pink][i],250));break;
    }
    case 'split': {
      card(265,440,570,270,shot.labels[0],'STORIES OF MADE BEINGS',C.gold,1);card(1085,440,570,270,shot.labels[1],'A TESTABLE QUESTION',C.aqua,ease(p*1.3));
      for(let i=0;i<5;i++){const r=16+i*26;circle(550,575,r,[C.gold,C.pink,C.violet,C.aqua,C.green][i],false);}
      line(900,565,1015,565,C.ink,4);text('→',960,565,44,C.ink,850,'center');pill('FROM IMAGINATION TO EXPERIMENT',650,785,accent,620);break;
    }
    case 'tape': {
      const x0=300,yy=560,cw=135;for(let i=0;i<9;i++){const x=x0+i*cw,q=(t*1.8+i*.21)%1,on=q<.18;rr(x,yy,112,96,14,on?'rgba(72,232,255,.28)':'rgba(5,15,35,.82)',on?C.aqua:'#ffffff55',2);text((i%2?'1':'0'),x+56,yy+47,30,on?C.aqua:C.ink,850,'center');}
      const hx=x0+((t*170)%(cw*8));rr(hx,yy-40,4,176,2,C.pink);glow(hx,yy+48,42,C.pink,.46);
      card(555,735,810,80,'READ  →  APPLY RULE  →  MOVE HEAD','A simple abstract machine',accent,ease(p*2));break;
    }
    case 'dialogue': {
      const cards=[['HUMAN','hidden prompt',C.gold],['MACHINE','written response',C.aqua],['JUDGE','compare answers',C.violet]],xs=[390,960,1530];
      cards.forEach((v,i)=>{const x=xs[i],yy=490+18*Math.sin(t*1.4+i);circle(x,yy-72,35,v[2],false);text(String(i+1),x,yy-72,19,v[2],850,'center');card(x-195,yy,390,144,v[0],v[1],v[2],ease((p*3)-i*.45));});
      line(590,565,760,565,'#ffffff5a',3);line(1160,565,1330,565,'#ffffff5a',3);glow(960,760,110,accent,.18);text('AN IMITATION GAME',W/2,774,18,C.ink,800,'center');break;
    }
    case 'proposal': {
      const slide=1-ease(p*3);ctx.save();ctx.translate(-180*slide,0);ctx.shadowColor=accent;ctx.shadowBlur=24;rr(370,390,710,405,18,'rgba(247,233,201,.96)','#fff1c4',2);ctx.restore();
      for(let i=0;i<6;i++)line(450,455+i*42,970-(i%3)*50,455+i*42,'rgba(41,52,80,.32)',3);
      circle(1215,550,144,accent,false);text('SUMMER',1215,520,25,C.ink,850,'center');text('STUDY',1215,562,33,accent,900,'center');text('1955 → 1956',1215,608,19,C.muted,750,'center');
      text('A PROPOSAL BECOMES A WORKSHOP',W/2,840,17,C.ink,800,'center');break;
    }
    case 'reveal': {
      const reveal=clamp((p*1.5)+(step*.16));ctx.save();ctx.shadowColor=accent;ctx.shadowBlur=28;ctx.globalAlpha=ease(reveal);text(shot.words[0],W/2,500,77,C.ink,900,'center');ctx.globalAlpha=ease((reveal-.32)*1.6);text(shot.words[1],W/2,602,77,accent,900,'center');ctx.restore();
      const width=120+reveal*1040;line(W/2-width/2,675,W/2+width/2,675,accent,4);text('A NAME FOR THE FIELD',W/2,744,18,C.muted,750,'center');break;
    }
    case 'conjecture': {
      const xs=[490,960,1430],labels=shot.labels||[];dotsFlow(xs,565,[C.gold,C.violet,C.aqua],t*.18);
      labels.forEach((v,i)=>{const r=78+8*Math.sin(t*1.6+i);glow(xs[i],565,r,[C.gold,C.violet,C.aqua][i],.2);circle(xs[i],565,r,[C.gold,C.violet,C.aqua][i],false);text(v,xs[i],565,20,C.ink,850,'center',270);});
      text('CAN A PRECISE DESCRIPTION BE SIMULATED?',W/2,760,19,C.muted,750,'center');break;
    }
    case 'proof': {
      const levels=[[960],[620,1300],[430,810,1110,1490]],yy=[442,590,740],colors=[C.gold,C.aqua,C.violet];
      levels.forEach((row,l)=>row.forEach((x,i)=>{const c=colors[l];if(l<2){const next=levels[l+1],a=l===0?0: i*2;for(let j=0;j<(l===0?2:2);j++)line(x,yy[l]+25,next[a+j]-10,yy[l+1]-22,'#ffffff50',2);}
        const active=ease(p*2-l*.42);glow(x,yy[l],45,c,.2*active);rr(x-78,yy[l]-29,156,58,15,'rgba(6,16,38,.9)',c+'bb',2);text(l===0?'QUESTION':l===1?'RULE '+(i+1):'STEP '+(i+1),x,yy[l],14,C.ink,800,'center');}));
      text('A PROOF IS A PATH THROUGH POSSIBILITIES',W/2,838,17,C.muted,700,'center');break;
    }
    case 'network': {
      network(false);pill('WEIGHTS ADJUST WITH EXPERIENCE',590,790,accent,740);break;
    }
    case 'worlds': {
      card(220,440,650,300,shot.labels[0],'small rules · predictable outcomes',C.aqua,1);card(1050,440,650,300,shot.labels[1],'noise · exceptions · open-ended context',C.pink,ease(p*2));
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=310+i*125,y0=505+j*48;rr(x,y0,48,28,6,(i+j)%2?'#15264b':'#24355a','#ffffff31',1);}
      for(let i=0;i<45;i++){const x=1090+(i*137%570),y0=500+(i*83%190);circle(x,y0,2+(i%3),[C.pink,C.gold,C.aqua][i%3]);}
      line(920,590,1015,590,C.ink,4);text('→',965,590,36,C.ink,850,'center');break;
    }
    case 'scarcity': {
      const labels=shot.labels||[],vals=[.22,.28,.9],cols=[C.aqua,C.gold,C.pink];
      labels.forEach((v,i)=>{const x=410+i*550;circle(x,548,105,cols[i],false);ctx.beginPath();ctx.arc(x,548,78,Math.PI,Math.PI+Math.PI*vals[i]);ctx.strokeStyle=cols[i];ctx.lineWidth=18;ctx.stroke();text(v,x,505,17,C.ink,800,'center');text(i===2?'HIGH':'LOW',x,594,20,cols[i],900,'center');});
      text('QUALITATIVE CONTRAST · NOT A MEASURED SERIES',W/2,790,16,C.muted,700,'center');break;
    }
    case 'review': {
      rr(400,400,460,370,18,'rgba(248,238,216,.96)','#fff2d4',2);text('REVIEW',630,450,19,C.blue,900,'center');text('1973',630,493,37,C.pink,900,'center');
      for(let i=0;i<5;i++)line(485,555+i*38,770-(i%2)*60,555+i*38,'rgba(28,45,77,.34)',3);
      const gx=1115,gy=590;card(1010,470,240,108,'PROMISE','expectation',C.gold,ease(p*2));card(1350,650,300,108,'FUNDING','reviewed',C.pink,1);line(1250,526,1375,642,C.pink,4);glow(gx,gy,150,C.pink,.15);pill('A QUALITATIVE HISTORICAL BEAT',670,820,accent,580);break;
    }
    case 'cycle': {
      const x=960,y0=575,r=192,colors=[C.gold,C.aqua,C.violet];
      for(let i=0;i<3;i++){const a0=-Math.PI/2+i*Math.PI*2/3+t*.12,a1=a0+Math.PI*2/3-.12;ctx.beginPath();ctx.arc(x,y0,r,a0,a1);ctx.strokeStyle=colors[i];ctx.lineWidth=28;ctx.lineCap='round';ctx.stroke();const px=x+Math.cos(a1)*r,py=y0+Math.sin(a1)*r;circle(px,py,11,colors[i]);}
      (shot.labels||[]).forEach((v,i)=>{const a=-Math.PI/2+i*Math.PI*2/3;const px=x+Math.cos(a)*(r+125),py=y0+Math.sin(a)*(r+125);pill(v,px-95,py-18,colors[i],190);});
      glow(x,y0,90,accent,.2);text('RESEARCH CONTINUES',x,y0,17,C.ink,850,'center');break;
    }
    case 'rules': {
      const labels=shot.labels||[],xs=[460,960,1460];dotsFlow(xs,565,[C.gold,C.pink,C.green],t*.22);
      labels.forEach((v,i)=>card(xs[i]-160,490,320,150,v,i===0?'condition':i===1?'consequence':'advice',[C.gold,C.pink,C.green][i],ease(p*2-i*.38)));
      for(let i=0;i<4;i++){const yy=705+i*27;line(800,yy,1120,yy,'#ffffff28',1.5);}
      break;
    }
    case 'clinic': {
      const labels=shot.labels||[],xs=[380,960,1540],cols=[C.aqua,C.gold,C.green];dotsFlow(xs,570,cols,t*.24);
      labels.forEach((v,i)=>{card(xs[i]-175,490,350,150,v,['symptoms gathered','rules consulted','possible treatment'][i],cols[i],ease(p*2-i*.35));});
      text('DECISION SUPPORT · NOT AN AUTONOMOUS DIAGNOSIS',W/2,790,16,C.muted,700,'center');break;
    }
    case 'bottleneck': {
      const left=shot.labels||[];card(300,480,300,166,'SPECIALIST','experience',C.gold,1);card(810,480,300,166,'KNOWLEDGE BASE','encoded rules',C.violet,ease(p*2));card(1320,480,300,166,'SYSTEM','narrow domain',C.aqua,ease(p*2.3));
      line(600,560,810,560,C.gold,4);line(1110,560,1320,560,C.aqua,4);for(let i=0;i<8;i++){const x=760+(i%4)*105,y0=700+Math.floor(i/4)*42;circle(x,y0,8,[C.gold,C.pink,C.violet][i%3]);}
      text('EVERY NEW FACT NEEDS A HUMAN PATH INTO THE SYSTEM',W/2,820,16,C.muted,700,'center');break;
    }
    case 'collapse': {
      for(let i=0;i<8;i++){const x=430+(i%4)*240,y0=450+Math.floor(i/4)*125;const col=[C.pink,C.violet,C.gold,C.aqua][i%4];rr(x,y0,178,78,12,'rgba(12,20,46,.82)',col+'88',2);text('RULE '+String(i+1).padStart(2,'0'),x+89,y0+39,14,C.ink,750,'center');}
      for(let i=0;i<7;i++){const x=505+i*150,y0=742+14*Math.sin(t*2+i);line(x,420,x+70,y0,'#ff66885c',2);}
      line(430,825,1510,825,C.pink,4);text('COST OF MAINTENANCE',W/2,858,15,C.muted,700,'center');break;
    }
    case 'examples': {
      card(255,495,390,190,shot.labels[0],'handwritten branches',C.pink,1);card(1275,495,390,190,shot.labels[1],'learned from cases',C.green,ease(p*2));
      for(let i=0;i<6;i++){const x=740+(i%3)*145,y0=470+Math.floor(i/3)*105;circle(x,y0,23,[C.gold,C.aqua,C.violet][i%3],false);circle(x,y0,7,[C.gold,C.aqua,C.violet][i%3]);}
      for(let i=0;i<4;i++){const q=(t*.2+i*.23)%1,x=mix(650,1260,q),yy=585+Math.sin(q*6+i)*85;glow(x,yy,38,C.green,.36);circle(x,yy,6,C.green);}
      line(650,585,735,585,C.ink,3);line(1165,585,1275,585,C.ink,3);break;
    }
    case 'factors': {
      const labels=shot.labels||[],cols=[C.gold,C.aqua,C.violet,C.pink];
      labels.forEach((v,i)=>{const x=260+i*390,y0=455+(i%2)*170;card(x,y0,290,100,v,'',cols[i],ease(p*2-i*.2));const q=(t*.19+i*.23)%1;line(x+145,y0+100,960+(q-.5)*250,700,cols[i]+'88',2);glow(960+(q-.5)*250,700,24,cols[i],.3);});
      glow(960,705,145,accent,.2);circle(960,705,55,'rgba(10,18,46,.95)',false);text('PRACTICAL AI',960,705,15,C.ink,850,'center');break;
    }
    case 'backprop': {
      network(true);const q=ease(p*1.4);rr(745,768,430,48,20,'rgba(255,102,140,.12)','#ff6688aa',1);text('ERROR SIGNAL  '+(q>.65?'ADJUST WEIGHTS':'TRAVELS BACK'),960,792,15,C.pink,850,'center');break;
    }
    case 'chess': {
      const x0=330,y0=430,size=380,cell=size/8;for(let r=0;r<8;r++)for(let c=0;c<8;c++){rr(x0+c*cell,y0+r*cell,cell,cell,0,(r+c)%2?'#263554':'#e7d7b8','#ffffff18',1);}
      const pieces=[[0,1,'♜'],[1,4,'♞'],[3,3,'♟'],[4,5,'♟'],[6,2,'♘'],[7,6,'♖']];pieces.forEach((v,i)=>{const [r,c,g]=v;text(g,x0+c*cell+cell/2,y0+r*cell+cell/2,29,i<4?'#23334f':'#1c2740',850,'center');});
      const treeX=1030,treeY=490;circle(treeX,treeY,18,C.aqua);for(let i=0;i<3;i++){const yy=610+i*93;for(let j=0;j<3;j++){const x=860+j*175;line(treeX,treeY+18,x,yy-16,'#48e8ff65',2);circle(x,yy,11,[C.aqua,C.violet,C.gold][j]);if(i<2){for(let k=0;k<2;k++){const xx=x+(k?45:-45);line(x,yy+11,xx,yy+68,'#ffffff31',1.5);circle(xx,yy+77,6,C.muted);}}}}
      pill('SEARCH + SPECIALIZED HARDWARE',690,825,accent,560);break;
    }
    case 'imagewall': {
      const xs=[410,790,1170,1550],labels=['IMAGE 01','IMAGE 02','IMAGE 03','IMAGE 04'];
      xs.forEach((x,i)=>{const yy=492+15*Math.sin(t*1.3+i);rr(x-120,yy-80,240,160,16,'rgba(5,15,35,.84)',[C.gold,C.aqua,C.violet,C.pink][i]+'bb',2);if(i===0){circle(x,yy-4,28,C.gold,false);line(x-55,yy+38,x+50,yy+38,C.gold,3);}else if(i===1){ctx.beginPath();ctx.moveTo(x,yy-34);ctx.lineTo(x+42,yy+36);ctx.lineTo(x-42,yy+36);ctx.closePath();ctx.fillStyle=C.aqua;ctx.fill();}else if(i===2){for(let k=0;k<4;k++)line(x-55,yy-35+k*22,x+50,yy-35+k*22,C.violet,3);}else{circle(x,yy,38,C.pink,false);circle(x,yy,12,C.pink);}
        text(labels[i],x,yy+118,13,C.muted,700,'center');});
      const scan=400+(t*180)%1140;line(scan,385,scan,730,C.aqua,3);glow(scan,565,45,C.aqua,.3);break;
    }
    case 'chart': {
      const d=api.DATA.imagenet2012,x=270,y0=410,w=1380,h=388,bottom=725,chartH=245,max=30,left=470;rr(x,y0,w,h,26,'rgba(5,13,33,.82)','#ffffff40',1.5);
      [0,10,20,30].forEach(v=>{const yy=bottom-v/max*chartH;line(left,yy,x+w-70,yy,'#ffffff22',1.5);text(v+'%',left-30,yy,15,C.muted,600,'right');});
      const reveal=ease(clamp((step+.45)/Math.max(1,s.chunkCount)));d.values.forEach((v,i)=>{const bx=690+i*470,bw=185,bh=v.value/max*chartH*reveal,by=bottom-bh,color=i===1?C.aqua:C.pink;const grad=ctx.createLinearGradient(0,by,0,bottom);grad.addColorStop(0,color);grad.addColorStop(1,color+'55');ctx.save();ctx.shadowColor=color;ctx.shadowBlur=25;rr(bx,by,bw,bh,18,grad);ctx.restore();text(v.value.toFixed(1)+'%',bx+bw/2,by-30,34,color,900,'center');text(v.label,bx+bw/2,bottom+35,18,C.ink,800,'center');});
      text('TOP-FIVE TEST ERROR · SAME TEST SET',W/2,825,16,C.muted,750,'center');pill('LOWER IS BETTER',1260,430,C.green,205);break;
    }
    case 'features': {
      const labels=shot.labels||[],x0=245,gap=365;
      labels.forEach((v,i)=>{const x=x0+i*gap,color=[C.gold,C.aqua,C.violet,C.pink][i];card(x,495,280,180,v,'',color,ease(p*2-i*.22));
        if(i===0){for(let k=0;k<8;k++)line(x+45+k*24,530,x+45+k*24,635,'#ffd16666',1);}
        else if(i===1){for(let k=0;k<4;k++)line(x+70,540+k*25,x+215,540+k*25,color,2);}
        else if(i===2){circle(x+140,585,53,color,false);circle(x+140,585,27,color,false);}
        else{text('●',x+140,585,58,color,850,'center');}
        if(i<3){const q=(t*.21+i*.24)%1;line(x+280,585,x+gap,585,'#ffffff35',2);glow(x+280+q*(gap-280),585,28,color,.38);}
      });break;
    }
    case 'go': {
      const x0=465,y0=390,size=530,cell=size/18;
      const wood=ctx.createLinearGradient(x0,y0,x0+size,y0+size);wood.addColorStop(0,'#e9c783');wood.addColorStop(1,'#bd8850');
      ctx.save();ctx.shadowColor='#00000066';ctx.shadowBlur=18;rr(x0-18,y0-18,size+36,size+36,12,wood,'#f2d59b',3);ctx.restore();
      board(x0,y0,size,19,'#5e432a');
      // Standard 19-line Go star points (hoshi), including the tengen at center.
      [3,9,15].forEach(ix=>[3,9,15].forEach(iy=>{ctx.beginPath();ctx.arc(x0+ix*cell,y0+iy*cell,4.2,0,Math.PI*2);ctx.fillStyle='#503923';ctx.fill();}));
      pill('19 × 19 GO BOARD',595,322,C.green,270);
      // A loose opening spread across corners and the center; it illustrates influence, not five-in-a-row.
      const moves=[
        [3,3,0],[15,15,1],[15,3,0],[3,15,1],[6,3,1],[12,3,0],
        [3,8,1],[15,10,0],[8,8,0],[10,10,1],[5,5,1],[13,13,0],
        [5,12,0],[13,6,1],[8,12,1],[10,6,0],[6,9,0],[12,9,1],
        [9,4,1],[9,14,0],[4,10,1],[14,8,0],[7,7,0],[11,11,1],
        [7,11,1],[11,7,0]
      ];
      const count=Math.min(moves.length,Math.max(4,Math.floor(p*moves.length)+step*3));
      moves.slice(0,count).forEach((m,i)=>{
        const x=x0+m[0]*cell,yStone=y0+m[1]*cell;
        stone(x,yStone,12.5,m[2]?C.ink:'#17212a');
        if(i===count-1){ctx.strokeStyle=C.gold;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,yStone,18,0,Math.PI*2);ctx.stroke();}
      });
      card(1180,455,390,126,'POLICY NETWORK','suggests promising moves',C.aqua,ease(p*2));
      card(1180,625,390,126,'TREE SEARCH','compares likely outcomes',C.violet,ease(p*2.3));
      line(1015,555,1168,505,C.aqua,3);line(1015,615,1168,690,C.violet,3);
      pill('GROUPS · LIBERTIES · TERRITORY',1375,815,C.green,420);
      break;
    }
    case 'attention': {
      const labels=shot.labels||[],xs=[280,548,816,1084,1352,1620],yy=520;
      for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){const strength=.11+.38*(.5+.5*Math.sin(t*.7+i*.6+j));ctx.globalAlpha=strength;line(xs[i],yy+45,xs[j],yy+45,i===step?C.gold:C.violet,2);ctx.globalAlpha=1;const q=(t*.14+i*.12+j*.08)%1;if(q<.06){const x=mix(xs[i],xs[j],q/.06);glow(x,yy+45,25,C.aqua,.4);circle(x,yy+45,5,C.aqua);}}
      labels.forEach((v,i)=>{const lift=9*Math.sin(t*1.3+i*.7),col=i===step?C.gold:[C.pink,C.violet,C.aqua,C.green,C.blue][i%5];card(xs[i]-93,yy-7+lift,186,94,v,'token',col,i===step?1:.65);});
      text('CONTEXT FLOWS BETWEEN WORDS',W/2,760,17,C.muted,750,'center');break;
    }
    case 'corpus': {
      const rows=9;for(let i=0;i<rows;i++){const x=250+(i%3)*50,y0=440+i*37,w=250+((i*79)%180);rr(x,y0,w,12,6,[C.aqua,C.violet,C.pink][i%3]+'77');}
      const mx=960,my=605;glow(mx,my,190,accent,.28);circle(mx,my,110,'rgba(8,18,48,.94)',false);circle(mx,my,74,'rgba(8,18,48,.94)',false);text('MODEL',mx,my,19,C.ink,850,'center');
      const labels=shot.labels||[];labels.forEach((v,i)=>{const x=1270+i*155,y0=445+i*112;card(x,y0,240,76,v,'', [C.gold,C.aqua,C.violet][i],ease(p*2-i*.33));line(1085,605,x,y0+38,[C.gold,C.aqua,C.violet][i]+'88',2);});
      for(let i=0;i<18;i++){const q=(t*.18+i/18)%1,x=mix(710,900,q),y0=430+(i*47%320);circle(x,y0,3,C.aqua);}
      break;
    }
    case 'scale': {
      const d=api.DATA.gpt3,bottom=748,top=475,min=8,max=11.3,chartLeft=340,chartRight=1670,barW=178;rr(230,410,1460,418,27,'rgba(5,13,33,.83)','#ffffff38',1.5);
      [8,9,10,11].forEach(v=>{const yy=bottom-(v-min)/(max-min)*(bottom-top);line(chartLeft,yy,chartRight,yy,'#ffffff25',1.5);text('10^'+v,chartLeft-22,yy,14,C.muted,650,'right');});
      const reveal=ease(clamp((step+.55)/Math.max(1,s.chunkCount)));d.sizes.forEach((m,i)=>{const x=415+i*310,lg=Math.log10(m.value),height=48+(lg-min)/(max-min)*195*reveal,by=bottom-height;const g=ctx.createLinearGradient(0,by,0,bottom);g.addColorStop(0,m.color);g.addColorStop(1,m.color+'55');ctx.save();ctx.shadowColor=m.color;ctx.shadowBlur=24;rr(x,by,barW,height,16,g);ctx.restore();text(m.label,x+barW/2,by-25,25,m.color,900,'center');text('PARAMETERS',x+barW/2,bottom+28,12,C.muted,700,'center');});
      pill('LOGARITHMIC SCALE',1360,425,C.pink,230);text('SELECTED MODEL SIZES IN THE GPT-3 PAPER',W/2,815,15,C.muted,700,'center');break;
    }
    case 'fewshot': {
      card(285,445,440,135,shot.labels[0],'example → pattern',C.gold,ease(p*2));card(285,620,440,135,shot.labels[1],'example → pattern',C.aqua,ease(p*2.4));
      rr(875,450,420,320,24,'rgba(5,14,34,.88)',C.violet+'bb',2);pill('PROMPT',1015,470,C.violet,140);for(let i=0;i<5;i++)rr(935,530+i*37,300-(i%3)*35,9,4,[C.gold,C.aqua,C.violet][i%3]+'aa');
      card(1420,540,300,150,'NEW TASK','adapted response',C.green,ease((p-.18)*2.8));line(725,590,855,590,C.gold,3);line(1295,610,1405,610,C.green,3);break;
    }
    case 'chat': {
      rr(460,395,1000,420,25,'rgba(5,14,34,.88)','#ffffff45',1.5);pill('CONVERSATION',500,420,accent,210);
      const q=ease(p*2.5);rr(560,490,620,82,22,'rgba(72,232,255,.13)',C.aqua+'88',1.4);text('Can you explain this idea?',600,531,18,C.ink,650,'left',540);
      if(q>.28){rr(735,600,620,118,22,'rgba(174,121,255,.18)',C.violet+'99',1.4);for(let i=0;i<3;i++)rr(785,628+i*23,420-(i%2)*110,7,4,C.ink+'bb');}
      if(q>.65){circle(1398,741,7,C.green);circle(1424,741,7,C.green);circle(1450,741,7,C.green);}
      text('A PUBLIC INTERFACE TO CONVERSATIONAL AI',W/2,850,15,C.muted,700,'center');break;
    }
    case 'modalities': {
      const labels=shot.labels||[],cols=[C.gold,C.pink,C.aqua,C.violet,C.green],xs=[290,625,960,1295,1630];
      labels.forEach((v,i)=>{const yy=520+22*Math.sin(t*1.4+i),active=i===step;card(xs[i]-130,yy,260,190,v,'',cols[i],active?1:.62);if(i===0){for(let k=0;k<3;k++)line(xs[i]-58,yy+112+k*17,xs[i]+58,yy+112+k*17,cols[i],3);}else if(i===1){circle(xs[i],yy+143,35,cols[i],false);circle(xs[i],yy+143,17,cols[i],false);}else if(i===2){for(let k=0;k<3;k++)line(xs[i]-50+k*38,yy+147,xs[i]-50+k*38,yy+147-28*Math.sin(k),cols[i],4);}else if(i===3){rr(xs[i]-50,yy+112,100,58,12,'rgba(174,121,255,.18)',cols[i],2);text('▶',xs[i],yy+141,23,cols[i],800,'center');}else{text('</>',xs[i],yy+143,30,cols[i],850,'center');}});
      pill('CAPABLE OUTPUTS',420,770,C.green,260);pill('CAN BE WRONG',1240,770,C.pink,260);line(720,788,1195,788,'#ffffff45',3);break;
    }
    case 'spiral': {
      const pts=[];for(let i=0;i<=160;i++){const q=i/160,a=q*Math.PI*5,r=40+q*465;pts.push([960+Math.cos(a)*r,590+Math.sin(a)*r*.56]);}
      ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.strokeStyle=accent;ctx.lineWidth=8;ctx.stroke();
      const idx=Math.floor(clamp(p)* (pts.length-1)),[x,y0]=pts[idx];glow(x,y0,68,C.ink,.42);circle(x,y0,10,C.ink);
      (shot.labels||[]).forEach((v,i)=>{const q=[.12,.52,.86][i],j=Math.floor(q*(pts.length-1)),pt=pts[j];pill(v,pt[0]-94,pt[1]-20,[C.gold,C.pink,C.aqua][i],188);});
      text('PROGRESS REVISITS OLD QUESTIONS',W/2,845,16,C.muted,750,'center');break;
    }
    case 'credit': {
      const p2=ease(p*2);glow(960,590,270,accent,.23);circle(960,565,150,C.aqua,false);circle(960,565,120,C.violet,false);text('Uio × Codex',960,585,56,C.ink,900,'center');
      text('A VISUAL HISTORY OF ARTIFICIAL INTELLIGENCE',W/2,762,19,C.muted,700,'center');
      for(let i=0;i<8;i++){const a=t*.18+i*Math.PI/4,x=960+Math.cos(a)*235,y0=565+Math.sin(a)*150;glow(x,y0,35,[C.aqua,C.gold,C.pink][i%3],.32*p2);circle(x,y0,5,[C.aqua,C.gold,C.pink][i%3]);}break;
    }
    case 'subscribe': {
      const pulse=1+.035*Math.sin(t*2.4),w=500*pulse,h=112*pulse,x=(W-w)/2,y0=555-h/2;glow(W/2,555,210,accent,.25);
      ctx.save();ctx.shadowColor=accent;ctx.shadowBlur=30;rr(x,y0,w,h,32,'rgba(255,209,102,.2)',accent,3);ctx.restore();text('SUBSCRIBE',W/2,555,34,C.ink,900,'center');
      for(let i=0;i<3;i++){const r=150+i*44+16*Math.sin(t*1.5+i);circle(W/2,555,r,[C.gold,C.aqua,C.violet][i],false);}
      text('THE STORY IS STILL UNFOLDING',W/2,760,20,C.muted,700,'center');break;
    }
    default: {
      glow(W/2,y,220,accent,.2);text(shot.title||'A HISTORY IN MOTION',W/2,y,35,C.ink,850,'center');break;
    }
  }
};
