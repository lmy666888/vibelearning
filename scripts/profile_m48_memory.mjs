// Loopback-only production-build profiling. No production flags, external requests or real users.
import fs from 'node:fs';
const {chromium}=await import(new URL('../frontend/node_modules/@playwright/test/index.mjs',import.meta.url));
const origin=process.env.M48_MEMORY_URL??'http://127.0.0.1:18082';
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw Error('loopback_only');
const browser=await chromium.launch();const results=[];
try{for(const scenario of ['twin','mixed']){
 const context=await browser.newContext();const page=await context.newPage();
 await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(origin).origin?r.continue():r.abort());
 await page.addInitScript(()=>{
  let created=0,lost=0;const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){const ctx=Reflect.apply(original,this,[type,...args]);
   if(ctx&&type.startsWith('webgl')&&!ctx.__m48Observed){ctx.__m48Observed=true;created++;
    const ext=ctx.getExtension.bind(ctx);ctx.getExtension=function(name){const value=ext(name);if(name==='WEBGL_lose_context'&&value&&!value.__m48Observed){value.__m48Observed=true;const lose=value.loseContext.bind(value);value.loseContext=()=>{lost++;lose();};}return value;};
   }return ctx;
  };window.__m48GPU=()=>({created,explicitLossCalls:lost});
 });
 const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');
 await page.goto(origin+'/?view=welcome');const samples=[];
 for(let batch=0;batch<8;batch++){
  for(let i=0;i<8;i++){
   const lab=scenario==='twin'?'cs':['math','physics','cs'][i%3];
   await page.locator(`nav.subject-navigation a[href*="lab=${lab}"]`).click();
   if(lab==='cs'){
    await page.getByRole('button',{name:'3D Computer Digital Twin',exact:true}).click();
    await page.getByTestId('computer-twin').waitFor();await page.getByRole('button',{name:'Reset execution',exact:true}).click();await page.getByRole('button',{name:'Next',exact:true}).first().click();
    await page.locator('canvas[data-twin-webgl]').waitFor();
   }else if(lab==='math')await page.getByTestId('math-graph').waitFor();
   else await page.getByLabel('Experiment',{exact:true}).waitFor();
   await page.getByRole('link',{name:'← Demo home',exact:true}).click();
  }
  await page.waitForLoadState('networkidle');await cdp.send('HeapProfiler.collectGarbage');
  samples.push({cycles:(batch+1)*8,heap:await cdp.send('Runtime.getHeapUsage'),dom:await cdp.send('Memory.getDOMCounters'),gpu:await page.evaluate(()=>window.__m48GPU()),workers:page.workers().length});
 }
 const detached=await cdp.send('DOM.getDetachedDomNodes').catch(()=>({detachedNodes:null}));
 results.push({scenario,samples,finalDetachedCount:detached.detachedNodes?.length??null});await context.close();
}
fs.writeFileSync(process.argv[2],JSON.stringify({browser:browser.version(),cyclesPerScenario:64,results,limitations:'Synthetic Chromium; wrapper records explicit context-loss requests, not GPU-driver memory. Detached-node query runs once at end to avoid inspector retention. No physical-device or leak-free proof.'},null,2));
}finally{await browser.close();}
