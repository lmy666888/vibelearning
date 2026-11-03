/** Test-only, read-only media observations. Never contains stream URLs, cookies or player tokens. */
export interface MediaObservation {wallMs:number;time:number;paused:boolean;ready:number;error:number|null;frames:number|null;ad:boolean;connected:boolean}
/** Ignore initialization, but require an uninterrupted suffix, real elapsed time and decoded frames. */
export function sustainedPlayback(samples:readonly MediaObservation[],seconds=5):boolean {
 let start=0;
 for(let i=0;i<samples.length;i++){
  const current=samples[i],previous=samples[i-1];
  if(!current.connected||current.paused||current.ready<2||current.error!==null||current.ad){start=i+1;continue;}
  if(i>start&&previous){const wall=(current.wallMs-previous.wallMs)/1000,media=current.time-previous.time;if(wall<=0||media<=0||media>wall*1.5+.15)start=i;}
 }
 if(start>=samples.length)return false;const first=samples[start],last=samples.at(-1)!;
 return samples.length-start>=6&&(last.wallMs-first.wallMs)/1000>=seconds&&last.time-first.time>=seconds&&(first.frames===null||last.frames===null||last.frames>first.frames);
}
