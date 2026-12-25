import {test,expect} from '@playwright/test';
test('a cancelled panel drag cannot retain window listeners after leaving Physics',async({page})=>{
 await page.addInitScript(()=>{const active=new Set<EventListenerOrEventListenerObject>(),add=window.addEventListener.bind(window),remove=window.removeEventListener.bind(window);
  window.addEventListener=((type:string,fn:EventListenerOrEventListenerObject,options?:unknown)=>{if(type==='pointermove'||type==='pointerup')active.add(fn);add(type,fn,options as boolean);}) as typeof add;
  window.removeEventListener=((type:string,fn:EventListenerOrEventListenerObject,options?:unknown)=>{active.delete(fn);remove(type,fn,options as boolean);}) as typeof remove;
  (window as unknown as {pendingDrags:()=>number}).pendingDrags=()=>active.size;(window as unknown as {dragNames:()=>string[]}).dragNames=()=>[...active].map(f=>typeof f==='function'?f.name:'object');
 });
 await page.goto('/?lab=physics&open=lab');const handle=page.getByRole('separator',{name:'Resize left panel',exact:true});const box=await handle.boundingBox();expect(box).not.toBeNull();await page.mouse.move(box!.x+box!.width/2,box!.y+50);const initial=await page.evaluate(()=>(window as unknown as {pendingDrags:()=>number}).pendingDrags());await page.mouse.down();
 await page.getByRole('link',{name:'← Demo home',exact:true}).evaluate((el:HTMLElement)=>el.click());await expect(page.getByRole('button',{name:'Start with calculus',exact:false})).toBeVisible();
 expect(await page.evaluate(()=>(window as unknown as {pendingDrags:()=>number}).pendingDrags())).toBe(initial);await page.mouse.up();
});
test('anonymous learning survives analytics withdrawal, offline recovery, rotation and large text',async({page})=>{
 await page.goto('/?demo=local&lab=math&topic=math-derivatives&open=lab');await page.getByRole('spinbutton',{name:'Secant interval h',exact:true}).fill('.01');
 await page.getByText('Optional analytics preferences',{exact:true}).click();await page.getByRole('button',{name:'Allow optional analytics preference',exact:true}).click();await expect(page.getByText(/Allowed for this tab; collection still disabled/)).toBeVisible();await page.getByRole('button',{name:'Withdraw analytics preference',exact:true}).click();await expect(page.getByTestId('math-secant')).toHaveText('2.01');
 for(const viewport of [{width:320,height:844},{width:844,height:390},{width:768,height:1024}]){await page.setViewportSize(viewport);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.context().setOffline(true);await expect(page.getByTestId('math-secant')).toHaveText('2.01');await page.context().setOffline(false);await page.reload();await expect(page.getByRole('spinbutton',{name:'Secant interval h',exact:true})).toHaveValue('0.01');
});
test('learning-loop store subscriptions return to baseline after closing the tutor',async({page})=>{
 await page.goto('/?demo=local&lab=math&topic=math-derivatives&open=lab');
 await page.evaluate(async()=>{const paths=['/src/intelligence/evidence.ts','/src/intelligence/reassessment.ts'];const counts=[0,0];for(let i=0;i<paths.length;i++){const m=await import(paths[i]),store=i===0?m.evidence.store:m.reassessment.store,subscribe=store.subscribe;store.subscribe=(...args:unknown[])=>{counts[i]++;const stop=subscribe(...args);return()=>{counts[i]--;stop();};};}(window as unknown as {subscriptionCounts:()=>number[]}).subscriptionCounts=()=>[...counts];});
 const before=await page.evaluate(()=>(window as unknown as {subscriptionCounts:()=>number[]}).subscriptionCounts());
 const a=page.getByRole('region',{name:'Learning Assistant',exact:true});
 for(let i=0;i<5;i++){await a.getByRole('button',{name:'Learning Assistant',exact:true}).click();await a.getByRole('button',{name:'Use selected concept',exact:true}).click();await a.getByRole('button',{name:'Ask locally',exact:true}).click();await expect(a.getByTestId('learning-loop')).toBeVisible();await a.getByRole('button',{name:'Close assistant',exact:true}).click();}
 expect(await page.evaluate(()=>(window as unknown as {subscriptionCounts:()=>number[]}).subscriptionCounts())).toEqual(before);
});
test('Monaco models are disposed when leaving the editor',async({page})=>{
 await page.goto('/?demo=local&lab=cs&open=lab');await page.getByRole('button',{name:'My Solution',exact:true}).click();await page.locator('.monaco-editor').first().waitFor();
 const found=await page.evaluate(async()=>{const url=performance.getEntriesByType('resource').map(e=>e.name).find(url=>url.includes('monaco-editor')&&url.includes('editor')&&url.includes('api'));if(!url)return false;const m=await import(url);if(!m.editor?.getModels)return false;(window as unknown as {modelCount:()=>number}).modelCount=()=>m.editor.getModels().length;return true;});
 expect(found).toBe(true);expect(await page.evaluate(()=>(window as unknown as {modelCount:()=>number}).modelCount())).toBe(1);
 await page.getByRole('link',{name:'← Demo home',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as unknown as {modelCount:()=>number}).modelCount())).toBe(0);
});
