/** Time-zone aware civil days without a date library. Days are `YYYY-MM-DD` in the learner's zone. */
export interface Calendar {readonly timeZone:string;dayOf(ms:number):string;nextDayStart(ms:number):number}
export const DAY=/^\d{4}-\d{2}-\d{2}$/;
const H=3_600_000;

export function systemTimeZone(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';}catch{return 'UTC';}}
export function createCalendar(timeZone=systemTimeZone()):Calendar{
 let format:Intl.DateTimeFormat;
 try{format=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'});}catch{return createCalendar('UTC');}
 const dayOf=(ms:number)=>{const p=Object.fromEntries(format.formatToParts(ms).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;};
 let cache:{from:number;to:number}|null=null;
 /** First instant after `ms` that belongs to a later civil day. Days last 23–25 h (DST), so search 27 h. */
 function nextDayStart(ms:number){
  if(cache&&ms>=cache.from&&ms<cache.to)return cache.to;
  const day=dayOf(ms);let lo=ms,hi=ms+27*H;
  while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(dayOf(mid)===day)lo=mid;else hi=mid;}
  cache={from:ms,to:hi};return hi;
 }
 return {timeZone:format.resolvedOptions().timeZone,dayOf,nextDayStart};
}

/** Civil-date arithmetic on `YYYY-MM-DD` strings (independent of any time zone). */
const parse=(day:string)=>{const [y,m,d]=day.split('-').map(Number);return Date.UTC(y,m-1,d);};
const show=(ms:number)=>new Date(ms).toISOString().slice(0,10);
export const addDays=(day:string,n:number)=>show(parse(day)+n*86_400_000);
export const daysBetween=(from:string,to:string)=>Math.round((parse(to)-parse(from))/86_400_000);
/** 0 = Monday … 6 = Sunday (ISO weeks; weeks start on Monday). */
export const weekday=(day:string)=>(new Date(parse(day)).getUTCDay()+6)%7;
export const weekStart=(day:string)=>addDays(day,-weekday(day));
