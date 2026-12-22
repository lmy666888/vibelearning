import {reviewOf,type ContentEntry} from '../catalog/taxonomy';
import {useSay} from './ui';
import './catalog.css';

/** Whether a person has reviewed the explanations. Separate from `verified`, which is about computed answers. */
export function ReviewStatus({c,long=false}:{c:ContentEntry;long?:boolean}){
 const {say}=useSay(),done=reviewOf(c)==='reviewed';
 return <p className="m6-review" data-review={done?'reviewed':'pending'}><span aria-hidden="true">{done?'✓':'○'}</span> {done?say('Text reviewed','讲解已审核'):long?say('The explanations have not been reviewed by a person yet.','讲解文字尚未经过人工审核。'):say('Text not reviewed yet','讲解待审核')}</p>;
}
