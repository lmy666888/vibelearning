const {chromium}=await import(new URL('../frontend/node_modules/@playwright/test/index.mjs',import.meta.url));
import fs from 'node:fs';
const baseURL=process.env.M46_MEMORY_URL??'http://127.0.0.1:18062';if(!['127.0.0.1','localhost'].includes(new URL(baseURL).hostname))throw Error('loopback_only');
const browser=await chromium.launch();const results=[];
for(const scenario of ['math','physics','cs','cross']){
 const context=await browser.newContext();const page=await context.newPage();await context.route('**/*',r=>new URL(r.request().url()).hostname===new URL(baseURL).hostname?r.continue():r.abort());
 await page.addInitScript(()=>{const raf=new Set(),timeouts=new Set(),intervals=new Set();const r=requestAnimationFrame.bind(window),c=cancelAnimationFrame.bind(window),s=setTimeout.bind(window),t=clearTimeout.bind(window),si=setInterval.bind(window),ci=clearInterval.bind(window);
 window.requestAnimationFrame=fn=>{let id=r(x=>{raf.delete(id);fn(x)});raf.add(id);return id};window.cancelAnimationFrame=id=>{raf.delete(id);c(id)};
 window.setTimeout=((fn,ms,...args)=>{let id=s(()=>{timeouts.delete(id);if(typeof fn==='function')fn(...args)},ms);timeouts.add(id);return id});window.clearTimeout=id=>{timeouts.delete(id);t(id)};
 window.setInterval=((fn,ms,...args)=>{const id=si(fn,ms,...args);intervals.add(id);return id});window.clearInterval=id=>{intervals.delete(id);ci(id)};
 window.__m46Activity=()=>({raf:raf.size,timeouts:timeouts.size,intervals:intervals.size});
 });
 const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');
 async function sample(){await page.waitForLoadState('networkidle');await cdp.send('HeapProfiler.collectGarbage');const heap=await cdp.send('Runtime.getHeapUsage'),dom=await cdp.send('Memory.getDOMCounters');const detached='deferred until final sample to avoid inspector retention';return {heap,dom,detached,schedulers:await page.evaluate(()=>window.__m46Activity()),workers:page.workers().length,serviceWorkers:context.serviceWorkers().length,workerTargets:(await cdp.send('Target.getTargets')).targetInfos.filter(t=>t.type.includes('worker')).length};}
 await page.goto(baseURL+'/?view=welcome');await page.waitForLoadState('networkidle');const samples=[await sample()];
 for(let batch=0;batch<3;batch++){
  for(let i=0;i<8;i++){
   const lab=scenario==='cross'?['math','physics','cs'][i%3]:scenario;
   await page.locator('nav.subject-navigation a[href*="lab='+lab+'"]').click();
   if(lab==='math'){await page.getByTestId('math-graph').waitFor();}
   if(lab==='physics'){await page.getByLabel('Experiment',{exact:true}).waitFor();await page.getByRole('button',{name:'Play',exact:true}).click();}
   if(lab==='cs'){await page.getByRole('button',{name:'My Solution',exact:true}).click();await page.getByText('Python code editor',{exact:true}).count();await page.locator('.monaco-editor').first().waitFor();}
   await page.getByRole('link',{name:'← Demo home',exact:true}).click();
  }
  samples.push(await sample());
 }
 let finalDetached='unsupported';try{finalDetached=(await cdp.send('DOM.getDetachedDomNodes')).detachedNodes?.length??'unknown';}catch{}
 results.push({scenario,cycles:24,samples,finalDetached,limitations:'Chromium synthetic fresh context; scheduler wrappers; workerTargets process-global; detached command support recorded; no physical device or absence-of-leak proof'});await context.close();
}
fs.writeFileSync(process.argv[2],JSON.stringify({browser:browser.version(),scenarios:results},null,2));await browser.close();
