import {expect,test} from '@playwright/test';
import {smokeExperiment} from '../support/contentSmoke';

smokeExperiment('raft-fault-injection');

test('Raft experiment: refusals explain themselves, and a committed entry survives a leader crash',async({page})=>{
 await page.goto('/experiment/raft-fault-injection');const check=(id:string)=>page.locator(`[data-check="${id}"]`),role=(r:string)=>page.locator('.lab-instruments output').nth(1).filter({hasText:r}),wait=page.getByRole('button',{name:'+20 ticks'});
 await page.getByRole('group',{name:'Prediction'}).getByRole('button',{name:'2'}).click();await expect(check('hypothesis')).toHaveAttribute('data-passed','true');
 await page.getByRole('button',{name:'Send an entry to N1'}).click();await expect(page.getByRole('alert')).toContainText('not the leader');await page.getByRole('button',{name:'OK',exact:true}).click();
 const leader=async()=>{for(let i=0;i<15;i++){const t=await role('').textContent();if(t?.startsWith('N'))return t.slice(0,2);await wait.click();}throw Error('no leader');};
 const first=await leader();await page.getByRole('button',{name:`Send an entry to ${first}`}).click();await wait.click();await expect(page.locator('.lab-instruments output').nth(2)).toHaveText('1');
 await page.getByRole('button',{name:`Crash ${first}`}).click();for(let i=0;i<15&&await check('survive').getAttribute('data-passed')==='false';i++)await wait.click();
 await expect(check('survive')).toHaveAttribute('data-passed','true');expect(await leader()).not.toBe(first);
 // The run is kept in this browser.
 await page.reload();await expect(check('survive')).toHaveAttribute('data-passed','true');
});
