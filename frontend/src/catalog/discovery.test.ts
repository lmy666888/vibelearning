import {describe,expect,it} from 'vitest';
import {discovery,discoveryProblems,normalize,reach,searchContent,searchTopics,type Discovery} from './discovery';
import {contentName,filterContent,taxonomy,topicKey} from './taxonomy';

const ids=(q:string)=>searchContent(filterContent({}),q).map(c=>c.id);
const topics=(q:string)=>searchTopics(taxonomy.topics,q).map(topicKey);
describe('catalog search',()=>{
 it('finds the same content in English, Chinese and by synonym',()=>{
  for(const q of ['滴定','titration','ＴＩＴＲＡＴＩＯＮ'])expect(ids(q)).toEqual(['acid-base-titration']);
  for(const q of ['eigenvalue','特征值','本征值'])expect(ids(q)[0]).toBe('math-eigensystem');
  for(const q of ['hashmap','哈希','hash-table'])expect(ids(q)[0]).toBe('hash-table');
  for(const q of ['多态','vtable','polymorphism'])expect(ids(q)[0]).toBe('pl-dynamic-dispatch');
 });
 it('puts a name match above a match through the topic or subject',()=>{const own=(id:string)=>/heap/i.test(contentName(taxonomy.content.find(c=>c.id===id)!).en);
  const r=ids('algorithms');expect(r).toContain('heap-sort');expect(ids('heap').slice(0,3).every(own)).toBe(true);expect(ids('heap')).toContain('pl-stack-heap');});
 it('finds planned topics that have no content yet',()=>{
  expect(topics('编译器')[0]).toBe('cs/compilers');expect(topics('sql')).toEqual(['cs/database-systems']);expect(topics('薛定谔')).toEqual(['physics/quantum-mechanics']);
 });
 it('short words match whole words only',()=>{expect(topics('os')).toEqual(['cs/operating-systems']);expect(topics('em')).toEqual(['physics/electromagnetism']);});
 it('needs every word of a query, in any order',()=>{expect(ids('table hash')).toEqual(['hash-table']);expect(ids('hash zebra')).toEqual([]);});
 it('an empty query keeps everything and its order',()=>{const all=filterContent({});expect(searchContent(all,'  ')).toEqual(all);});
 it('normalizes accents, width and punctuation',()=>{expect(normalize('  Acid–Base ')).toBe('acid base');expect(normalize('Schrödinger')).toBe('schrodinger');});
});
describe('learning paths and prerequisites',()=>{
 it('shipped data has no problems',()=>{expect(discoveryProblems(discovery)).toEqual([]);});
 it('reports unknown targets, repeated words and a path that puts a topic before its prerequisite',()=>{
  const d=structuredClone(discovery) as Discovery;d.aliases.topics['cs/none']=['x'];d.aliases.content.bst=['BST','bst'];d.paths[0].topics.reverse();d.paths[1].topics.push('no/where');
  const p=discoveryProblems(d).join('\n');for(const code of ['alias_target_missing:topics/cs/none','alias_words:content/bst','path_order:cs-core/','path_topic_missing:ee-core/no/where'])expect(p).toContain(code);
 });
 it('follows prerequisites at any distance, across subjects',()=>{
  expect(reach('physics/quantum-mechanics','up')).toEqual(new Set(['physics/modern-physics','physics/waves-optics','physics/electromagnetism','physics/classical-mechanics','math/multivariable-calculus','math/single-variable-calculus','math/differential-equations','math/linear-algebra']));
  expect(reach('cs/computer-networks','down')).toEqual(new Set(['cs/distributed-systems','cs/consistency','cs/computer-security','cs/systems-security']));
 });
});
