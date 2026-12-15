import {test,expect} from '@playwright/test';
test('desktop view has verified inventory and clickable boundaries',async({page})=>{
 await page.setViewportSize({width:1920,height:1080});await page.goto('/lab/architecture');
 await expect(page.getByRole('heading',{name:'From interaction to learning evidence.'})).toBeVisible();
 await expect(page.locator('.arch-counts')).toContainText('47');await expect(page.locator('.arch-counts')).toContainText('21');
 await page.getByRole('button',{name:/Account \/ PostgreSQL/}).click();await expect(page.getByRole('complementary')).toContainText('activation is not established');
 await page.getByRole('button',{name:'Code Judge',exact:true}).click();await page.getByRole('button',{name:/Judge0 adapter/}).click();await expect(page.getByRole('complementary')).toContainText('result_extraction_verified=False');
 await page.getByRole('button',{name:'Data & ML',exact:true}).click();await page.getByRole('button',{name:/Train \/ evaluate/}).click();await expect(page.getByRole('complementary')).toContainText(/synthetic/i);
 await page.getByRole('button',{name:'System overview',exact:true}).click();await page.getByRole('button',{name:'Presentation mode',exact:true}).click();
 await expect(page.locator('.arch-deep-dive')).toBeHidden();const box=await page.locator('.arch-present-note').boundingBox();expect(box!.y+box!.height).toBeLessThan(1000);
 await page.screenshot({path:'/tmp/vibelearning-showcase-verification/showcase-1920.png',fullPage:false});
});
test('no learning storage writes or API calls',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('vibelearning.course-progress.v1','owner-progress-preserved'));
 const calls:string[]=[];page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))calls.push(r.url());});
 await page.goto('/lab/architecture');await expect(page.locator('.arch-graph')).toBeVisible();for(const name of ['CS visualization','Code Judge','Data & ML'])await page.getByRole('button',{name,exact:true}).click();
 expect(calls).toEqual([]);expect(await page.evaluate(()=>localStorage.getItem('vibelearning.course-progress.v1'))).toBe('owner-progress-preserved');await page.reload();await expect(page.locator('.arch-graph')).toBeVisible();expect(calls).toEqual([]);
});
test('mobile English layout and keyboard activation',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/lab/architecture');await expect(page.locator('.architecture-showcase')).toHaveAttribute('lang','en');const node=page.getByRole('button',{name:/Versioned curriculum/});await node.focus();await page.keyboard.press('Enter');await expect(page.getByRole('complementary')).toContainText('Organize authored');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'/tmp/vibelearning-showcase-verification/showcase-mobile.png',fullPage:true});
});
test('normal product entry still loads without internal showcase',async({page})=>{await page.goto('/?view=welcome');await expect(page.locator('.architecture-showcase')).toHaveCount(0);await expect(page.locator('.demo-skip')).toBeAttached();});
