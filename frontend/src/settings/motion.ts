/** Whether motion should be reduced right now: the in-app setting wins, then the system preference. Mirrors tokens.css. */
export function motionReduced():boolean{
 if(typeof document==='undefined')return true;const m=document.documentElement.dataset.motion;
 return m==='reduce'||m!=='full'&&typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
}
