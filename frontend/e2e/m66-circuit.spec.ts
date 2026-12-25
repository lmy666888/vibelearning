import {test,expect,type Page} from '@playwright/test';
import {answerUntilRight} from './support/lesson';
import {openAt} from './support/unit';
const before=['intro','predict','explore','explain'];
const E=(a:number,b:number)=>`[data-edge="${a}-${b}"]`; // dots are numbered row by row, 6 per row
const checks=(page:Page)=>page.locator('.u-tests [data-passed=true]');
const tool=(page:Page,name:string)=>page.getByRole('group',{name:'Tool'}).getByRole('button',{name,exact:true}).click();

test('Ohm’s law: build a loop, be stopped from shorting it, and measure 9 V and 9 mA',async({page})=>{
 await openAt(page,'experiment/rc-circuit-basics','lab',before);await expect(page.locator('.u-primary')).toBeDisabled();
 await page.getByLabel('Prediction (mA)').fill('9');await page.getByRole('button',{name:'Record prediction'}).click();
 await tool(page,'Wire');await page.locator(E(7,8)).click();await page.locator(E(13,14)).click();
 await page.locator(E(8,14)).click();await expect(page.locator('.u-main')).toContainText('Short circuit');await expect(page.locator(E(8,14))).not.toHaveAttribute('data-part','wire');
 await page.getByRole('button',{name:'Got it'}).click();
 await tool(page,'Resistor');await page.locator(E(8,14)).click();
 await expect(page.getByTestId('amp-reading')).toHaveText('9 mA');await expect(page.locator('[data-current]')).toHaveCount(4);
 await tool(page,'Red lead (+)');await page.locator('[data-dot="8"]').click();await tool(page,'Black lead (−)');await page.locator('[data-dot="14"]').click();
 await expect(page.getByTestId('volt-reading')).toHaveText('9.00 V');await expect(checks(page)).toHaveCount(3);await expect(page.locator('.u-primary')).toBeEnabled();
 await page.locator('.u-main').getByRole('button',{name:/Undo/}).click();await expect(page.getByTestId('volt-reading')).toHaveText('— V');
});
test('RC charging: predict, run time, read the time constant from the trace',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'}); // playback jumps to the end
 await openAt(page,'experiment/rc-circuit-basics','lab',before);await page.goto('/experiment/rc-circuit-basics?task=rc');
 await page.getByLabel('Prediction (s)').fill('1');await page.getByRole('button',{name:'Record prediction'}).click();
 await page.locator('[data-part=switch]').click();await page.getByRole('button',{name:'+5 s',exact:true}).click();
 await expect(page.getByTestId('sim-time')).toHaveText('t = 5.00 s');await expect(page.getByTestId('volt-reading')).toHaveText('8.94 V');
 await page.getByRole('slider',{name:'Scope cursor'}).fill('1');await expect(page.getByTestId('scope-reading')).toContainText('5.69 V');
 await page.getByLabel('Time constant (s)').fill('1');await page.getByRole('button',{name:'Record',exact:true}).click();
 await expect(checks(page)).toHaveCount(3);await expect(page.locator('.u-goal')).toHaveAttribute('data-done','true');
 await expect(page.locator('.cir-dots').first()).toBeHidden();await page.reload();await expect(page.getByTestId('volt-reading')).toHaveText('8.94 V');
});
test('the board works with the keyboard alone, and tasks stay reachable on a phone',async({page})=>{
 await page.setViewportSize({width:390,height:844});await openAt(page,'experiment/rc-circuit-basics','lab',before);
 await expect(page.getByRole('navigation',{name:'Tasks'}).getByRole('button',{name:/RC charging/})).toBeVisible();
 await tool(page,'Wire');await page.locator(E(7,13)).focus();await page.keyboard.press('ArrowUp');
 const at=await page.evaluate(()=>document.activeElement?.getAttribute('data-edge'));expect(at).not.toBe('7-13');
 await page.keyboard.press('Enter');await expect(page.locator(`[data-edge="${at}"]`)).toHaveAttribute('data-part','wire');
 await page.keyboard.press('Delete');await expect(page.locator(`[data-edge="${at}"]`)).not.toHaveAttribute('data-part','wire');
});
test('after a review question, the next due item is one click away',async({page})=>{
 await page.goto('/review');await page.evaluate(()=>{const ev=(contentId:string)=>({id:crypto.randomUUID(),eventVersion:3,eventType:'answer_submitted',occurredAt:Date.now()-6*864e5,payload:{contentId,correct:true,attempts:1,hintUsed:false}});
  localStorage.setItem('vibelearning.learning-evidence.v1:anonymous',JSON.stringify([ev('pl-stack-heap'),ev('pl-garbage-collection')]));});
 await page.goto('/interactive/pl-stack-heap?review=1');await answerUntilRight(page);
 await page.getByTestId('next-review').getByRole('link',{name:/Garbage collection/}).click();await expect(page).toHaveURL(/pl-garbage-collection\?review=1/);
 await expect(page.getByRole('heading',{level:1})).toContainText('arbage');
});
