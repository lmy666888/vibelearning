import {it,expect} from 'vitest';
import golden from '../../../../shared/fixtures/m44-derivative-golden.json';
import {defaultFunction,validateFunction} from './functions';
import {slopes} from './calculus';
it.each(golden.cases)('native-port reference $id agrees with existing engine, including undefined cases',row=>{
 const result=slopes(validateFunction({...defaultFunction,...row.model}),row.a,row.h);
 if(row.secant===null)expect(result.numerical).toBeNull();else expect(result.numerical).toBeCloseTo(row.secant,10);
 if(row.derivative===null)expect(result.analytical).toBeNull();else expect(result.analytical).toBeCloseTo(row.derivative,10);
});
