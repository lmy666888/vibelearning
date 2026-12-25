// @vitest-environment jsdom
import {describe,expect,it} from 'vitest';
import {meaning} from './player/keys';
const key=(k:string,more={})=>({key:k,metaKey:false,ctrlKey:false,altKey:false,shiftKey:false,defaultPrevented:false,...more});
document.body.innerHTML='<main class="u-main"><p id="text"></p><input id="range" type="range"><div role="radiogroup"><button id="choice"></button></div><svg id="picture"></svg></main><button id="next"></button>';
const at=(id:string)=>document.getElementById(id);
describe('keys on a unit page',()=>{
 it('do what the older lesson page did',()=>{expect(['ArrowLeft','ArrowRight',' ','h','R'].map(k=>meaning(key(k,{}),at('text')))).toEqual(['left','right','play','hint','redo']);expect(meaning(key('ArrowRight'),at('next'))).toBe('right');});
 it('leave fields, answers, pictures and buttons alone',()=>{
  for(const k of ['ArrowLeft',' ','h','r'])expect(meaning(key(k),at('range')),k).toBeNull();for(const id of ['choice','picture'])expect(meaning(key('ArrowRight'),at(id)),id).toBeNull();expect(meaning(key(' '),at('next'))).toBeNull();
  for(const m of ['metaKey','ctrlKey','altKey','defaultPrevented'])expect(meaning(key('r',{[m]:true}),at('text')),m).toBeNull();
 });
});
