/**
 * Bounded, structured lab events kept in this browser. Learning evidence (check passes, logic answers)
 * goes through events v3 in src/review/evidence.ts, which is uploaded when signed in.
 * Only ids and enums: no free text, no coordinates, no answers typed by the learner.
 */
export const LAB_EVENTS_KEY='vibelearning.lab-events.v1';
export type LabEventType='experiment_started'|'experiment_check_passed'|'experiment_report_exported'|'logic_level_passed';
export interface LabEvent {v:1;id:string;at:number;experiment:string;type:LabEventType;detail:string|null}
const ID=/^[a-z0-9-]{1,60}$/,TYPES=new Set<LabEventType>(['experiment_started','experiment_check_passed','experiment_report_exported','logic_level_passed']);
export function parseLabEvents(raw:string|null):LabEvent[]{
 let v:unknown;try{v=raw?JSON.parse(raw):[];}catch{return [];}
 if(!Array.isArray(v))return [];
 return v.filter((e):e is LabEvent=>!!e&&typeof e==='object'&&e.v===1&&typeof e.id==='string'&&e.id.length<=40&&Number.isSafeInteger(e.at)&&ID.test(e.experiment)&&TYPES.has(e.type)&&(e.detail===null||typeof e.detail==='string'&&ID.test(e.detail))).slice(-500);
}
export function recordLabEvent(experiment:string,type:LabEventType,detail:string|null=null,now=Date.now()){
 if(!ID.test(experiment)||(detail!==null&&!ID.test(detail)))return;
 try{const all=parseLabEvents(localStorage.getItem(LAB_EVENTS_KEY));all.push({v:1,id:crypto.randomUUID(),at:now,experiment,type,detail});localStorage.setItem(LAB_EVENTS_KEY,JSON.stringify(all.slice(-500)));}catch{/* storage full or blocked */}
}
export const labEvents=()=>{try{return parseLabEvents(localStorage.getItem(LAB_EVENTS_KEY));}catch{return [];}};
