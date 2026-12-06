import puppeteer from 'puppeteer-core';
const url = process.argv[2];
const variants = {
  default: [],
  angle_gl: ['--use-angle=gl'],
  swiftshader: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  d3d11: ['--use-angle=d3d11','--ignore-gpu-blocklist'],
};
for (const [name,args] of Object.entries(variants)) {
  const b = await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', args:[...args,'--hide-scrollbars']});
  const p = await b.newPage(); await p.setViewport({width:1920,height:1080});
  await p.goto(url);
  const info = await p.evaluate(()=>window.info);
  const cdp = await p.createCDPSession();
  let te=0, tc=0, td=0;
  for(let i=0;i<10;i++){
    let t0=Date.now(); await p.evaluate(t=>draw(t),i/30); te+=Date.now()-t0;
    t0=Date.now(); await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:92}); tc+=Date.now()-t0;
    t0=Date.now(); await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',0.92).length); td+=Date.now()-t0;
  }
  console.log(name, '|', info.slice(0,60), '| draw', te/10, 'shot', tc/10, 'toDataURL', td/10);
  await b.close();
}
