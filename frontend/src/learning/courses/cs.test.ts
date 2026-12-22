import {it,expect} from 'vitest';
import {execute} from '../../computerTwin/engine';
import {twinCourseItems} from './CSSnapshot';
it('empty and singleton quicksort never invent a partition or pivot; actual partition count is zero',()=>{for(const input of [[],[7]]){const t=execute('quick-sort',input),q=twinCourseItems(t,'en');expect(q.prediction.prompt.en).toContain('element count');expect(q.prediction.expected).toBe(input.length);expect(q.practice.expected).toBe(t.steps.filter(s=>s.operation==='partition').length);expect(q.practice.prompt.en).toContain('actual partition');}});
it('empty heapsort asks output count, never the value of a nonexistent minimum',()=>{const t=execute('heap-sort',[]),q=twinCourseItems(t,'zh-CN');expect(q.prediction.expected).toBe(0);expect(q.practice.expected).toBe(t.result.length);expect(q.practice.prompt['zh-CN']).toContain('数量');});
