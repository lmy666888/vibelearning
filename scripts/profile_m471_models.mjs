// Explicit local synthetic performance test. No provider, source retrieval or credentials.
import fs from 'node:fs';
const {chromium}=await import(new URL('../frontend/node_modules/@playwright/test/index.mjs',import.meta.url));
const origin=process.env.M471_PREVIEW_URL??'http://127.0.0.1:18085';
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw Error('loopback_only');
const browser=await chromium.launch(),results=[];
try{for(const scenario of ['surface','network']){
 const context=await browser.newContext();await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(origin).origin?r.continue():r.abort());const page=await context.newPage();
 await page.addInitScript(()=>{
  let created=0,lost=0;const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){const c=Reflect.apply(get,this,[type,...args]);if(c&&type.startsWith('webgl')&&!c.__m471){c.__m471=true;created++;const ext=c.getExtension.bind(c);c.getExtension=name=>{const v=ext(name);if(name==='WEBGL_lose_context'&&v&&!v.__m471){v.__m471=true;const lose=v.loseContext.bind(v);v.loseContext=()=>{lost++;lose();};}return v;};}return c;};
  window.__m471GPU=()=>({created,explicitLossCalls:lost});
 });
 const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');await page.goto(origin+'/?view=welcome');const samples=[],timings=[];
 for(let batch=0;batch<6;batch++){
  for(let i=0;i<8;i++){
   await page.locator(`nav.subject-navigation a[href*="lab=${scenario==='surface'?'math':'ml'}"]`).click();
   if(scenario==='surface'){
    await page.getByRole('link',{name:'Multivariable surfaces',exact:true}).click();await page.locator('canvas[data-surface-webgl]').waitFor();const start=performance.now();await page.getByRole('spinbutton',{name:'Surface x',exact:true}).fill(String(i%3));await page.getByTestId('surface-result').waitFor();timings.push(performance.now()-start);
   }else{await page.getByRole('button',{name:'Neural network',exact:true}).click();await page.getByRole('button',{name:'Reset experiment',exact:true}).click();const start=performance.now();for(let k=0;k<3;k++)await page.getByRole('button',{name:'Step',exact:true}).click();await page.getByTestId('weight-update').waitFor();timings.push(performance.now()-start);}
   await page.getByRole('link',{name:'← Demo home',exact:true}).click();
  }
  await page.waitForLoadState('networkidle');await cdp.send('HeapProfiler.collectGarbage');samples.push({cycles:(batch+1)*8,heap:await cdp.send('Runtime.getHeapUsage'),dom:await cdp.send('Memory.getDOMCounters'),gpu:await page.evaluate(()=>window.__m471GPU()),workers:page.workers().length});
 }
 const detached=await cdp.send('DOM.getDetachedDomNodes').catch(()=>({detachedNodes:null}));timings.sort((a,b)=>a-b);results.push({scenario,samples,interactionMs:{p50:timings[Math.floor(timings.length*.5)],p95:timings[Math.floor(timings.length*.95)]},finalDetachedCount:detached.detachedNodes?.length??null});await context.close();
}
 fs.writeFileSync(process.argv[2]??'/tmp/m471-model-performance.json',JSON.stringify({browser:browser.version(),cyclesPerScenario:48,results,limitations:'Synthetic local Chromium. Timing includes Playwright input/render acknowledgement, not GPU frame timing. Explicit context loss is observed, not driver memory. Single final detached probe; no physical-device or leak-free guarantee.'},null,2));
}finally{await browser.close();}
