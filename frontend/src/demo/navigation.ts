export const DERIVATIVE_HREF='/?demo=local&lab=math&topic=math-derivatives';
export const RESUME_KEY='vibelearning.demo.resume.v1';
const routes=[DERIVATIVE_HREF,'/?demo=local&lab=physics','/?demo=local&lab=cs'];
/** Explicit user-chosen resume route, no tracking ID or history. Unknown storage is untouched. */
export function rememberRoute(href:string){if(!routes.includes(href))return;try{const old=localStorage.getItem(RESUME_KEY);if(old!==null&&!routes.includes(old))return;localStorage.setItem(RESUME_KEY,href);}catch{/* optional */}}
export function initialURL(){
  if(location.pathname==='/'&&!location.search&&!location.hash){try{const last=localStorage.getItem(RESUME_KEY);if(last&&routes.includes(last)){history.replaceState(null,'',last);}}catch{/* storage unavailable */}}
  return location.pathname+location.search+location.hash;
}
export function showLanding(){const p=new URLSearchParams(location.search);return location.pathname==='/'&&!['lab','demo','context','experiment'].some(k=>p.has(k));}
