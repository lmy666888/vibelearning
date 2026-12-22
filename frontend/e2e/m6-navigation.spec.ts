import {test,expect} from '@playwright/test';
import taxonomy from '../../shared/catalog-taxonomy.json' with {type:'json'};

const available=taxonomy.content.filter(c=>c.availability==='available');

test('every available activity is reachable from home in at most 3 clicks',async({page})=>{
 await page.goto('/?view=welcome');
 await page.getByRole('navigation',{name:'Site'}).getByRole('link',{name:'Catalog',exact:true}).click(); // click 1
 await expect(page).toHaveURL(/\/catalog$/);
 for(const c of available)await expect(page.getByTestId(`content-${c.id}`).getByRole('heading').getByRole('link')).toHaveCount(1);
 await page.getByTestId('content-kepler-orbital-mechanics').getByRole('heading').getByRole('link').click(); // click 2
 await expect(page).toHaveURL(/lab=physics&course=kepler-orbital-mechanics/);
 await expect(page.locator('nav.subject-navigation')).toBeVisible();
});

test('catalog filters live in the URL',async({page})=>{
 await page.goto('/catalog');
 await page.getByRole('group',{name:'Area'}).getByRole('button',{name:'Science'}).click();
 await page.getByRole('group',{name:'Subject'}).getByRole('button',{name:'Chemistry'}).click();
 await expect(page).toHaveURL(/domain=science&subject=chemistry/);
 await expect(page.getByTestId('content-acid-base-titration').getByRole('heading').getByRole('link')).toHaveCount(1);
 await page.getByRole('group',{name:'Area'}).getByRole('button',{name:'Engineering'}).click();
 await page.getByRole('group',{name:'Subject'}).getByRole('button',{name:'Electronics & Chips'}).click();
 await page.getByLabel('Level').selectOption('high');
 await expect(page.getByTestId('content-rc-circuit-basics').getByRole('heading').getByRole('link')).toHaveCount(1);
 // Nothing planned is left unbuilt, so the coming-soon control and badge must not appear.
 await expect(page.getByRole('checkbox',{name:'Available only'})).toHaveCount(0);await expect(page.getByText('Coming soon')).toHaveCount(0);
 await page.goto('/catalog?q=zzz');await expect(page.getByRole('status').filter({hasText:'Nothing matches'})).toBeVisible();
 await page.goto('/catalog?q=heap');await expect(page.getByTestId('content-min-heap')).toBeVisible();
 await page.goto('/catalog/cs/programming-languages');await expect(page.getByRole('heading',{level:1})).toHaveText('Programming languages');
});

test('legacy and new content links resolve without breaking old URLs',async({page})=>{
 await page.goto('/?view=my-learning');await expect(page).toHaveURL(/\/me$/);await expect(page.getByRole('heading',{name:'My Learning'})).toBeVisible();
 await page.goto('/interactive/bst');await expect(page).toHaveURL(/\/\?demo=local&lab=cs&course=bst&topic=bst$/);
 await page.goto('/experiment/rc-circuit-basics');await expect(page.getByRole('heading',{level:1})).toHaveText('DC and RC circuits');
 await page.goto('/experiment/bst');await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
 await page.goto('/?lab=cs');await expect(page.locator('nav.subject-navigation').getByRole('link')).toHaveCount(4);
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
 await expect(page.getByRole('button',{name:'Start Learning'})).toBeVisible();
});

test('reduced motion setting is applied to the document',async({page})=>{
 await page.goto('/settings');await page.getByLabel('Motion').selectOption('reduce');
 await expect(page.locator('html')).toHaveAttribute('data-motion','reduce');
 expect(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--dur-base').trim())).toBe('0ms');
});
