import {describe,expect,it} from 'vitest';
import {legacyRedirect} from './legacy';
import {contentRedirect} from './content';

describe('legacy link compatibility',()=>{
 it('maps the old My Learning view to /me',()=>{expect(legacyRedirect('/','?view=my-learning')).toBe('/me');});
 it.each([
  '?lab=physics&open=lab','?demo=local&lab=cs&open=lab','?demo=local&lab=math&topic=math-derivatives&open=lab','?demo=local&lab=math&course=math-surfaces&topic=math-surfaces&open=lab',
  '?demo=local&lab=physics&course=harmonic-motion&topic=harmonic-motion&module=harmonic-motion&open=lab','?demo=local&lab=physics&module=harmonic-motion','?context=v1','?view=welcome',
  '?view=developer-ml','?demo=local&lab=cs&activity=computer-twin','',
 ])('serves %s unchanged',search=>{expect(legacyRedirect('/',search)).toBeNull();});
 it.each([['?lab=physics','/catalog/physics'],['?lab=cs','/catalog/cs'],['?demo=local&lab=math','/catalog/math'],['?demo=local&lab=ml&tier=foundations','/catalog/ml'],['?demo=local&lab=unknown','/catalog'],['?demo=local','/catalog']])('sends the bare lab link %s to its subject',(search,to)=>{expect(legacyRedirect('/',search)).toBe(to);});
 it.each([['min-heap','cs','/interactive/min-heap'],['bst','cs','/interactive/bst'],['math-derivatives','math','/interactive/math-derivatives'],['math-surfaces','math','/interactive/math-surfaces'],['ml-gradient-descent','ml','/interactive/ml-gradient-descent'],['ml-attention','ml','/interactive/ml-attention'],['uniform-electric-field','physics','/experiment/uniform-electric-field']])('sends old links of the unit %s to its page',(id,lab,to)=>{
  expect(legacyRedirect('/',`?demo=local&lab=${lab}&course=${id}&topic=${id}`)).toBe(to);expect(legacyRedirect('/',`?demo=local&lab=${lab}&course=${id}&open=lab`)).toBeNull();
 });
 it('sends the old address of the block on a spring, which also names its part of the page, to the unit',()=>{expect(legacyRedirect('/','?demo=local&lab=physics&course=harmonic-motion&topic=harmonic-motion&module=harmonic-motion')).toBe('/interactive/harmonic-motion');});
 it('resolves new content routes to original activity URLs',()=>{
  expect(contentRedirect('experiment','kepler-orbital-mechanics')).toEqual({unit:'kepler-orbital-mechanics'});
  expect(contentRedirect('interactive','math-surfaces')).toEqual({unit:'math-surfaces'});
  expect(contentRedirect('experiment','acid-base-titration')).toEqual({lab:'acid-base-titration'});
  expect(contentRedirect('experiment','rc-circuit-basics')).toEqual({lab:'rc-circuit-basics'});
  expect(contentRedirect('interactive','ct-damping')).toEqual({lesson:'ct-damping'});
  expect(contentRedirect('interactive','la-order')).toEqual({unit:'la-order'});
  expect(contentRedirect('interactive','ed-dipole')).toEqual({unit:'ed-dipole'});
  expect(contentRedirect('interactive','pl-stack-heap')).toEqual({unit:'pl-stack-heap'});
  expect(contentRedirect('interactive','kepler-orbital-mechanics')).toBeNull();
  expect(contentRedirect('experiment','nope')).toBeNull();
 });
});
