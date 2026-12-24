/**
 * JSON Schema subset used by every visual primitive spec (type, properties, required,
 * additionalProperties:false, items, enum, const, minimum/maximum, min/maxItems, min/maxLength).
 * Specs are data; primitives render only what validated specs say.
 */
export type JsonSchema={
 type?:'object'|'array'|'string'|'integer'|'number'|'boolean'|'null'|readonly ('object'|'array'|'string'|'integer'|'number'|'boolean'|'null')[];
 properties?:Record<string,JsonSchema>;required?:readonly string[];additionalProperties?:false;
 items?:JsonSchema;enum?:readonly unknown[];minimum?:number;maximum?:number;minItems?:number;maxItems?:number;minLength?:number;maxLength?:number;
};
const typeOf=(v:unknown)=>v===null?'null':Array.isArray(v)?'array':Number.isInteger(v)?'integer':typeof v;
export function validate(schema:JsonSchema,value:unknown,path='$',errors:string[]=[]):string[]{
 if(errors.length>20)return errors;
 if(schema.type){const types=Array.isArray(schema.type)?schema.type:[schema.type],t=typeOf(value);if(!types.some(x=>x===t||(x==='number'&&t==='integer'))){errors.push(`${path}: expected ${types.join('|')}`);return errors;}}
 if(schema.enum&&!schema.enum.includes(value))errors.push(`${path}: not in enum`);
 if(typeof value==='number'){if(schema.minimum!==undefined&&value<schema.minimum)errors.push(`${path}: < ${schema.minimum}`);if(schema.maximum!==undefined&&value>schema.maximum)errors.push(`${path}: > ${schema.maximum}`);if(!Number.isFinite(value))errors.push(`${path}: not finite`);}
 if(typeof value==='string'){if(schema.maxLength!==undefined&&value.length>schema.maxLength)errors.push(`${path}: too long`);if(schema.minLength!==undefined&&value.length<schema.minLength)errors.push(`${path}: too short`);}
 if(Array.isArray(value)){if(schema.maxItems!==undefined&&value.length>schema.maxItems)errors.push(`${path}: too many items`);if(schema.minItems!==undefined&&value.length<schema.minItems)errors.push(`${path}: too few items`);if(schema.items)value.forEach((x,i)=>validate(schema.items!,x,`${path}[${i}]`,errors));}
 if(value&&typeof value==='object'&&!Array.isArray(value)){
  const o=value as Record<string,unknown>;
  for(const k of schema.required??[])if(o[k]===undefined)errors.push(`${path}.${k}: required`);
  for(const [k,v] of Object.entries(o)){if(v===undefined)continue; // absent after JSON serialization
  const s=schema.properties?.[k];if(s)validate(s,v,`${path}.${k}`,errors);else if(schema.additionalProperties===false)errors.push(`${path}.${k}: not allowed`);}
 }
 return errors;
}

export const str=(maxLength=200):JsonSchema=>({type:'string',maxLength});
export const int=(minimum=0,maximum=1e9):JsonSchema=>({type:'integer',minimum,maximum});
export const obj=(properties:Record<string,JsonSchema>,required=Object.keys(properties)):JsonSchema=>({type:'object',properties,required,additionalProperties:false});
export const arr=(items:JsonSchema,maxItems=500,minItems=0):JsonSchema=>({type:'array',items,maxItems,minItems});
export const num=(minimum?:number,maximum?:number):JsonSchema=>({type:'number',minimum,maximum});
export const bool:JsonSchema={type:'boolean'};
export const oneOf=(...values:readonly unknown[]):JsonSchema=>({enum:values});
const valueRef=obj({text:str(80),ref:{type:['integer','null']}});
export const OBJECT_STATES=['live','escaped','unreachable','marked','freed','leaked','promoted','old'] as const;
export const EDGE_STATES=['normal','highlight','cut','remembered'] as const;

export const schemas={
 'eval-trace':obj({source:str(4000),current:int(),steps:arr(obj({span:arr(int(0,4000),2,2),label:str(),kind:str(20)}),2000,1)}),
 'call-stack-heap':obj({
  frames:arr(obj({id:int(),name:str(80),vars:arr(obj({name:str(40),value:valueRef}),40)}),60),
  objects:arr(obj({id:int(),label:str(80),kind:{enum:['object','closure','thunk']},state:{enum:OBJECT_STATES},fields:arr(obj({name:str(40),value:valueRef}),40)}),120),
  highlight:{type:['integer','null']},
 }),
 'graph':obj({
  direction:{enum:['down','right']},
  nodes:arr(obj({id:str(40),label:str(80),state:{enum:[...OBJECT_STATES,'class','checked']},badge:str(20)},['id','label','state']),80,1),
  edges:arr(obj({from:str(40),to:str(40),label:str(40),state:{enum:EDGE_STATES}},['from','to','state']),200),
 },['direction','nodes','edges']),
 'timeline':obj({
  range:arr(int(-10000,3000),2,2),lanes:arr(obj({id:str(40),label:str(80)}),8,1),
  events:arr(obj({id:str(40),year:int(-10000,3000),lane:str(40),label:str(80)}),80,1),
  links:arr(obj({from:str(40),to:str(40),label:str(80)},['from','to']),120),
  selected:{type:['string','null']},highlight:arr(str(40),80),
 },['range','lanes','events','links']),
} as const satisfies Record<string,JsonSchema>;
export type PrimitiveName=keyof typeof schemas;
export class SpecError extends Error {constructor(readonly primitive:string,readonly errors:string[]){super(`${primitive}: ${errors.slice(0,3).join('; ')}`);}}
/** Shape first; then `rules`, which may assume the shape holds (references exist, lengths agree). */
export function checkShape<T>(name:string,schema:JsonSchema,spec:T,rules?:(spec:T)=>string[]):T{const e=validate(schema,spec);if(!e.length&&rules)e.push(...rules(spec));if(e.length)throw new SpecError(name,e);return spec;}
export function checkSpec<T>(name:PrimitiveName,spec:T):T{return checkShape(name,schemas[name],spec);}
