import {expect,it} from 'vitest';
import {personalized} from './Onboarding';

it('suggestions start with topics that need little beforehand and do not repeat a topic while others are left',()=>{
 const cs=personalized('undergrad',['cs']);expect(cs).toHaveLength(6);expect(cs[0].topic).toBe('data-structures');expect(new Set(cs.map(c=>c.topic)).size).toBe(6);
 expect(cs.map(c=>c.id)).toContain('pl-evaluation-strategy');expect(cs.every(c=>c.subject==='cs'&&c.stage==='undergrad'&&c.availability==='available')).toBe(true);
 expect(personalized(null,[])).toEqual([]);
 // A subject with less content is filled up from the same subject before anything else.
 const history=personalized('undergrad',['history']);expect(history[0].subject).toBe('history');
});
it('every chosen subject appears, however many topics the others have',()=>{
 for(const pair of [['chemistry','physics'],['cs','history'],['biology','materials']])expect(new Set(personalized('high',pair).slice(0,2).map(c=>c.subject))).toEqual(new Set(pair));
 expect(personalized('high',['chemistry'])[0].stage).toBe('high');
});
