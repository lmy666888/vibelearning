// @vitest-environment jsdom
import {afterEach,beforeEach,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {LessonPlayer} from './LessonPlayer';
import {LESSON_PROGRESS_KEY} from './progress';
import {lesson} from '../lessons/evaluationStrategy';

beforeEach(()=>{localStorage.clear();(globalThis as {ResizeObserver?:unknown}).ResizeObserver??=class{observe(){}unobserve(){}disconnect(){}};});
afterEach(cleanup);
const mount=()=>render(<MemoryRouter><LessonPlayer lesson={lesson}/></MemoryRouter>);
const heading=()=>screen.getByRole('heading',{level:2}).textContent;

it('wrong answer explains what, why and what next; retry is allowed and recorded without penalty',()=>{
 mount();
 const q=screen.getByRole('group',{name:/how many times/i});
 fireEvent.click(within(q).getByRole('button',{name:'1'}));
 const fb=screen.getByRole('status');expect(fb.dataset.result).toBe('wrong');
 for(const t of ['What went wrong','Why','Try next'])expect(within(fb).getByText(t)).toBeTruthy();
 fireEvent.click(within(q).getByRole('button',{name:'2'}));
 expect(screen.getByRole('status').dataset.result).toBe('correct');
 const saved=JSON.parse(localStorage.getItem(LESSON_PROGRESS_KEY)!);
 expect(saved.lessons['pl-evaluation-strategy'].answers['predict-name']).toEqual({choice:'n2',attempts:2,firstTryCorrect:false,correct:true});
});

it('keyboard: arrows move between steps, H toggles the hint, R resets the step',()=>{
 mount();expect(heading()).toBe('Predict');
 fireEvent.keyDown(window,{key:'h'});expect(screen.getByRole('note').textContent).toMatch(/Count how many times/);
 fireEvent.click(screen.getByRole('button',{name:'3'}));expect(screen.getByRole('status')).toBeTruthy();
 fireEvent.keyDown(window,{key:'r'});expect(screen.queryByRole('status')).toBeNull();
 fireEvent.keyDown(window,{key:'ArrowRight'});expect(heading()).toBe('Run all three');
 fireEvent.keyDown(window,{key:'ArrowLeft'});expect(heading()).toBe('Predict');
});

it('keys are ignored while typing in a field',()=>{
 mount();fireEvent.keyDown(window,{key:'ArrowRight'});
 const slider=screen.getByRole('slider',{name:'Frame'});fireEvent.keyDown(slider,{key:'ArrowRight'});
 expect(heading()).toBe('Run all three');
});

it('summary shows honest progress and a sign-in prompt for visitors',()=>{
 mount();for(let i=0;i<lesson.steps.length;i++)fireEvent.keyDown(window,{key:'ArrowRight'});
 const s=screen.getByTestId('lesson-summary');
 expect(within(s).getByText('Lesson complete')).toBeTruthy();
 expect(within(s).getByRole('button',{name:'Sign in to save progress'})).toBeTruthy();
 expect(s.textContent).toMatch(/0 of 2 questions/);expect(s.textContent).not.toMatch(/master/i);
 expect(JSON.parse(localStorage.getItem(LESSON_PROGRESS_KEY)!).lessons['pl-evaluation-strategy'].done).toBe(true);
});
