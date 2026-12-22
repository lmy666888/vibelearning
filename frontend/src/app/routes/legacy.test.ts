import {describe,expect,it} from 'vitest';
import {legacyRedirect} from './legacy';
import {contentRedirect} from './content';

describe('legacy link compatibility',()=>{
 it('maps the old My Learning view to /me',()=>{expect(legacyRedirect('/','?view=my-learning')).toBe('/me');});
 it.each([
  '?lab=physics','?lab=cs','?demo=local&lab=math&topic=math-derivatives','?demo=local&lab=cs&course=bst&topic=bst',
  '?demo=local&lab=physics&course=harmonic-motion&topic=harmonic-motion&module=harmonic-motion','?context=v1','?view=welcome',
  '?view=developer-ml','?demo=local&lab=cs&activity=computer-twin','?demo=local&lab=unknown','',
 ])('serves %s unchanged',search=>{expect(legacyRedirect('/',search)).toBeNull();});
 it('resolves new content routes to original activity URLs',()=>{
  expect(contentRedirect('experiment','kepler-orbital-mechanics')).toEqual({href:'/?demo=local&lab=physics&course=kepler-orbital-mechanics&topic=kepler-orbital-mechanics'});
  expect(contentRedirect('interactive','bst')).toEqual({href:'/?demo=local&lab=cs&course=bst&topic=bst'});
  expect(contentRedirect('experiment','acid-base-titration')).toEqual({lab:'acid-base-titration'});
  expect(contentRedirect('experiment','rc-circuit-basics')).toEqual({lab:'rc-circuit-basics'});
  expect(contentRedirect('interactive','pl-stack-heap')).toEqual({lesson:'pl-stack-heap'});
  expect(contentRedirect('interactive','kepler-orbital-mechanics')).toBeNull();
  expect(contentRedirect('experiment','nope')).toBeNull();
 });
});
