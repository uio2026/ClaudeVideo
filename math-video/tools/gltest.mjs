import puppeteer from 'puppeteer-core';
const url = process.argv[2];
const b = await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new',
  args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--force-color-profile=srgb']});
const p = await b.newPage(); await p.setViewport({width:1920,height:1080});
await p.goto(url); console.log(await p.evaluate(()=>window.info));
const cdp = await p.createCDPSession();
for (const fmt of ['jpeg','png','webp']) {
  const t0=Date.now(); let sz=0;
  for(let i=0;i<20;i++){ await p.evaluate(t=>draw(t),i/30); const r=await cdp.send('Page.captureScreenshot',{format:fmt,quality:fmt==='png'?undefined:95,optimizeForSpeed:true}); sz+=r.data.length;}
  console.log(fmt,(Date.now()-t0)/20,'ms/frame', Math.round(sz/20/1024),'KB');
}
await b.close();
