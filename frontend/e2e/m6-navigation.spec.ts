import {narrow} from './site';
import {test,expect} from '@playwright/test';
import taxonomy from '../../shared/catalog-taxonomy.json' with {type:'json'};

const available=taxonomy.content.filter(c=>c.availability==='available');

test('every available activity is reachable from home in at most 3 clicks',async({page})=>{
 await page.goto('/?view=welcome');
 await page.getByRole('navigation',{name:'Main'}).getByRole('link',{name:'Catalog',exact:true}).click(); // click 1
 await expect(page).toHaveURL(/\/catalog$/);
 const subjects=[...new Set(available.map(c=>c.subject))];for(const s of subjects)await expect(page.locator(`main a[href="/catalog/${s}"]`)).toHaveCount(1);
 await page.locator('main a[href="/catalog/physics"]').click(); // click 2
 for(const c of available.filter(c=>c.subject==='physics'))await expect(page.getByTestId(`content-${c.id}`).getByRole('link')).toHaveCount(1);
 await page.getByTestId('content-kepler-orbital-mechanics').getByRole('link').click(); // click 3
 await expect(page).toHaveURL(/\/experiment\/kepler-orbital-mechanics$/);
 await expect(page.locator('.u-card')).toBeVisible();
});

test('every subject page lists all of its units',async({page})=>{
 for(const s of [...new Set(available.map(c=>c.subject))]){await page.goto(`/catalog/${s}`);await expect(page.locator('main [data-testid^=content-][data-availability=available]')).toHaveCount(available.filter(c=>c.subject===s).length);}
});

test('catalog filters live in the URL',async({page})=>{
 await page.goto('/catalog');
 await narrow(page,{area:'Science'});
 await narrow(page,{subject:'Chemistry'});
 await expect(page).toHaveURL(/domain=science&subject=chemistry/);
 await expect(page.getByTestId('content-acid-base-titration').getByRole('link')).toHaveCount(1);
 await narrow(page,{area:'Engineering'});
 await narrow(page,{subject:'Electronics & Chips'});
 await page.getByLabel('Level').selectOption('high');
 await expect(page.getByTestId('content-rc-circuit-basics').getByRole('link')).toHaveCount(1);
 // Nothing planned is left unbuilt, so the badge must not appear.
 await expect(page.getByText('Coming soon')).toHaveCount(0);
 await page.goto('/catalog?q=zzz');await expect(page.getByRole('status').filter({hasText:'Nothing found'})).toBeVisible();
 await page.goto('/catalog?q=heap');await expect(page.getByTestId('content-min-heap')).toBeVisible();
 await page.goto('/catalog/cs/programming-languages');await expect(page.getByRole('heading',{level:1})).toHaveText('Programming languages');
});

test('legacy and new content links resolve without breaking old URLs',async({page})=>{
 await page.goto('/?view=my-learning');await expect(page).toHaveURL(/\/me$/);await expect(page.getByRole('heading',{name:'My Learning'})).toBeVisible();
 await page.goto('/interactive/math-surfaces');await expect(page.locator('.u-card')).toBeVisible();await expect(page).toHaveURL(/\/interactive\/math-surfaces$/);
 await page.goto('/experiment/rc-circuit-basics');await expect(page.getByRole('heading',{level:1})).toHaveText('DC and RC circuits');
 await page.goto('/experiment/bst');await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
 await page.goto('/?lab=cs&open=lab');await expect(page.locator('.u-nav').getByRole('link')).toHaveCount(4);
 await page.goBack();await expect(page).toHaveURL(/\/experiment\/bst$/);
});

test('onboarding has three skippable steps, persists locally and personalizes home',async({page})=>{
 await page.goto('/?view=welcome');
 const guide=page.getByRole('region',{name:'Get started'});
 await guide.getByRole('button',{name:'High school'}).click();
 await guide.getByRole('button',{name:'Chemistry'}).click();await guide.getByRole('button',{name:'Physics'}).click();
 await guide.getByRole('button',{name:'Next'}).click();
 await guide.getByRole('button',{name:'Preparing for an exam'}).click();await guide.getByLabel('Exam date').fill('2027-01-15');
 await guide.getByRole('button',{name:'Done'}).click();
 await expect(guide).toHaveCount(0);
 const forYou=page.getByRole('region',{name:'Picked for you'});await expect(forYou.locator('[data-subject=physics]').first()).toBeVisible();
 await page.reload();await expect(page.getByRole('region',{name:'Get started'})).toHaveCount(0);
 await page.goto('/settings');await expect(page.getByLabel('Exam date')).toHaveValue('2027-01-15');
 await page.getByRole('button',{name:'Show the welcome guide again'}).click();
 await page.goto('/?view=welcome');await page.getByRole('region',{name:'Get started'}).getByRole('button',{name:'Skip guide'}).click();
 await expect(page.getByRole('button',{name:'Start with calculus'})).toBeVisible();
});

test('reduced motion setting is applied to the document',async({page})=>{
 await page.goto('/settings');await page.getByLabel('Motion').selectOption('reduce');
 await expect(page.locator('html')).toHaveAttribute('data-motion','reduce');
 expect(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--dur-base').trim())).toBe('0ms');
});
