import {useSay} from '../../pages/ui';
import {usePreferences} from '../../settings/preferences';
import {FIRST_UNITS} from '../units/ids';
/** Short notes about how a page works. One at a time, each once, and only in the two starter units. */
export function useTips(unit:string,kind:string){
 const {say}=useSay(),on=usePreferences(p=>p.tips),seen=usePreferences(p=>p.tipsSeen),update=usePreferences(p=>p.update),available=(FIRST_UNITS as readonly string[]).includes(unit);
 const all:Record<string,string>={
  predict:say('A wrong guess is fine. It is not graded, and it helps you notice more later.','猜错没关系，不计分。猜一猜，后面会看得更仔细。'),
  visualize:say('Press “Play”, or use the arrows to go one step at a time. Not clear? Tap “Ask” below.','点“播放”，或用两边的箭头一步一步看。看不懂？点下面的“问一问”。'),
  explore:say('Change something and watch what happens. You cannot break anything.','改一改，看看会怎样。这里不会弄坏任何东西。'),
  practice:say('Two misses in a row? You will first see an easier example.','连着答错两次，会先给你看一个更简单的例子。'),
  lab:say('Set things up first, then tap “Record this reading”.','先调好装置，再点“记录这次读数”。'),
  recap:say('What you learn is added to your review list by itself.','学完的内容会自动加入复习。'),
 };
 const text=available&&on&&!seen.includes(kind)?all[kind]:undefined;
 return {available,text,done:()=>update({tipsSeen:[...seen,kind]})};
}
