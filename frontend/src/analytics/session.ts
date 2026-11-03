/** Per-document monotonic ledger. No identifier, storage or timers. Refresh starts fresh. */
export function createActiveSession(now:()=>number=()=>performance.now(),idleMs=30000,maxMs=14400000){
  const start=now();let last=start,activeUntil=start,active=0,visible=true,completed=0;
  function settle(){const t=Math.min(start+maxMs,Math.max(last,now()));if(visible)active+=Math.max(0,Math.min(t,activeUntil)-last);last=t;return t;}
  return {
    interact(){const t=settle();if(visible&&t<start+maxMs)activeUntil=t+idleMs;},
    visibility(shown:boolean){settle();visible=shown;activeUntil=last;},
    complete(){completed=Math.min(30,completed+1);},
    summary(){const t=settle();return {pageOpenSeconds:Math.floor((t-start)/1000),activeSeconds:Math.floor(active/1000),completedActivities:completed};},
  };
}
