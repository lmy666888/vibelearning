import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {taxonomy,type ContentEntry} from '../catalog/taxonomy';
import {ReviewStatus} from './ReviewStatus';

const html=(contentReview:ContentEntry['contentReview'],long:boolean)=>renderToStaticMarkup(<ReviewStatus c={{...taxonomy.content[0],contentReview}} long={long}/>);
it('labels text that no person has reviewed, and never presents it as reviewed',()=>{
 for(const state of ['pending',undefined] as const){expect(html(state,true)).toContain('have not been reviewed by a person');expect(html(state,false)).toContain('Text not reviewed yet');expect(html(state,false)).toContain('data-review="pending"');}
 expect(html('reviewed',true)).toContain('data-review="reviewed"');expect(html('reviewed',true)).toContain('Text reviewed');
});
