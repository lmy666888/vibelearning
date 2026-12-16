import {expect,it} from 'vitest';
import {contextFromLocation} from './context';

it('Lesson Player lessons and Lab Bench experiments count as learning time; hubs and catalog do not',()=>{
 expect(contextFromLocation('/interactive/pl-stack-heap','')).toEqual({activityId:'pl-stack-heap',subjectId:'cs',kind:'interactive'});
 expect(contextFromLocation('/experiment/acid-base-titration','')).toEqual({activityId:'acid-base-titration',subjectId:'chemistry',kind:'experiment'});
 expect(contextFromLocation('/experiment/digital-logic-adder','?level=half-adder')).toEqual({activityId:'digital-logic-adder',subjectId:'electronics',kind:'experiment'});
 for(const p of ['/experiment','/catalog','/experiment/rc-circuit-basics','/interactive/acid-base-titration','/experiment/pl-stack-heap'])expect(contextFromLocation(p,'')).toBeNull();
});
