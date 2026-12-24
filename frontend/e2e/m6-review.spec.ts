import {test,expect,type Page} from '@playwright/test';
import {answerUntilRight} from './support/lesson';

// M6.5 learning loop without an account: the same explainable model runs in the browser.
const T0=Date.parse('2026-12-01T10:00:00+08:00'),DAY=86_400_000;
test.use({timezoneId:'Asia/Shanghai',locale:'en-US'});
const lesson=(page:Page)=>page.locator('main.lp');
const PUNITIVE=/streak (is )?(broken|lost)|you failed|don.t give up|lazy|shame|you forgot/i;

test('persona 5: a learner returns after a week to continue and review, without guilt',async({page})=>{
 await page.clock.install({time:T0});
 // Week 0: predict in one lesson, practise in another (via the review entry point).
 await page.goto('/interactive/pl-evaluation-strategy');await expect(lesson(page)).toBeVisible();
 expect(await answerUntilRight(page)).toBeGreaterThan(1);
 await page.goto('/interactive/pl-stack-heap?review=1');await expect(lesson(page).locator('fieldset.lp-question')).toBeVisible();
 await answerUntilRight(page);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('vibelearning.learning-evidence.v1:anonymous')??'[]').map((e:{eventType:string})=>e.eventType))).toEqual(expect.arrayContaining(['prediction_made','answer_submitted']));
 expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('vibelearning.loop-outbox')))).toEqual([]); // anonymous facts are never queued for upload

 // A week later: home shows "continue" and what is getting rusty, with reasons and no guilt.
 await page.clock.setSystemTime(T0+7*DAY+3_600_000);
 await page.goto('/');
 const panel=page.getByTestId('return-panel');
 await expect(panel.getByRole('heading',{level:2})).toHaveText('Welcome back. Start with 5 minutes.');
 await expect(panel.getByTestId('continue-last').getByRole('link')).toHaveText('Stack vs heap');
 const items=panel.getByTestId('return-review-item');
 expect(await items.count()).toBeGreaterThanOrEqual(1);
 await expect(items.first()).toContainText('7 days since you practised; estimated recall');
 expect(await page.locator('main, #root').first().innerText()).not.toMatch(PUNITIVE);
 await expect(page.getByRole('alert')).toHaveCount(0);

 // Review page: today's queue explains itself; practising moves the memory bar up.
 await panel.getByRole('link',{name:'Open the review page'}).click();
 await expect(page.getByRole('heading',{level:1})).toHaveText('Review');
 await expect(page.getByTestId('review-source')).toHaveAttribute('data-source','local');
 const today=page.getByTestId('review-item');await expect(today).toHaveCount(2);
 for(const item of await today.all())await expect(item.getByTestId('review-reasons').locator('li').first()).toContainText(/\d+ days since you practised; estimated recall <?\d+%/);
 const stack=page.locator('[data-testid=review-item][data-concept=pl-stack-heap]');
 const before=Number(await stack.getByRole('meter').getAttribute('aria-valuenow'));
 await stack.getByRole('link',{name:'Practise now'}).click();
 await expect(page).toHaveURL(/\/interactive\/pl-stack-heap\?review=1$/);
 await answerUntilRight(page);
 await page.getByRole('navigation',{name:'Main'}).getByRole('link',{name:'Review',exact:true}).click();
 const concept=page.locator('[data-testid=review-concepts] tr',{hasText:'Stack vs heap'});
 await expect(concept).toBeVisible();
 const after=parseInt(await concept.locator('td').nth(1).innerText(),10); // "Recall now" (the row header is a th)
 expect(after).toBeGreaterThan(before);
 // If it is still due (mastery below target), its card shows the change since the learner last looked.
 const card=page.locator('[data-testid=review-item][data-concept=pl-stack-heap]');
 if(await card.count()){await expect(card.getByTestId('recall-delta')).toHaveAttribute('data-sign','up');await expect(card.getByTestId('review-reasons')).not.toContainText('days since you practised');}
});

test('the review page is honest when there is nothing yet',async({page})=>{
 await page.goto('/review');
 await expect(page.getByTestId('review-empty')).toContainText('Nothing to review yet.');
 await expect(page.getByTestId('review-source')).toContainText('Computed on this device');
 await page.goto('/');await expect(page.getByTestId('return-panel')).toHaveCount(0);
});
