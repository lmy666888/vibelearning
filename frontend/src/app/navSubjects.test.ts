import {expect,it} from 'vitest';
import {navSubjects} from './navSubjects';
import {availableWebSubjects} from '../platform/subjects';
it('header labs match the available lab metadata, in order and in both languages',()=>{expect(navSubjects).toEqual(availableWebSubjects().map(x=>({id:x.labId,name:x.subject.name})));});
