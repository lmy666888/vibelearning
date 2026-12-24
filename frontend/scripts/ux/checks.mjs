/**
 * Runs inside the page: returns every layout and wording problem that can be seen in the current state.
 * Self-contained on purpose (Playwright serialises it), so there are no imports.
 */
export function inspect({touch,phone,terms,contrast}){
 const vw=document.documentElement.clientWidth,sx=scrollX,sy=scrollY,out=[],SKIP='[inert],.monaco-editor,script,style,noscript,option,title,desc,#ux-boxes';
 const SHELL='.app-shell,.subject-navigation,.site-navigation,.workspace-bar,.demo-skip,.demo-privacy,.demo-feedback,footer';
 const cls=e=>{const c=(e.getAttribute?.('class')??'').trim().split(/\s+/).filter(x=>x&&!/\d{3,}|[[\]:]/.test(x)).slice(0,2);return e.tagName.toLowerCase()+c.map(x=>'.'+x).join('');};
 const path=e=>{const p=[];for(let n=e,i=0;n&&n.nodeType===1&&n!==document.body&&i<4;n=n.parentElement,i++)p.unshift(cls(n));return p.join('>');};
 const add=(type,el,text,r,detail='')=>{if(out.length>1500)return;out.push({type,sel:path(el),text:String(text).trim().replace(/\s+/g,' ').slice(0,80),detail,shell:!!el.closest?.(SHELL),box:r?[Math.round(r.left+sx),Math.round(r.top+sy),Math.round(r.right-r.left),Math.round(r.bottom-r.top)]:null});};
 const shown=e=>e.checkVisibility?e.checkVisibility({opacityProperty:true,visibilityProperty:true}):true;
 const styles=new Map(),css=e=>{let s=styles.get(e);if(!s)styles.set(e,s=getComputedStyle(e));return s;};
 const scaleOf=e=>{if(!(e instanceof SVGElement)||!e.getScreenCTM)return 1;const m=e.getScreenCTM();return m?Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)):1;};
 const rotated=e=>{if(!(e instanceof SVGElement)||!e.getScreenCTM)return false;const m=e.getScreenCTM();return !!m&&Math.abs(m.b)>.02&&Math.abs(m.a)>.02;};

 // Text runs, cut to what their scrolling or clipping ancestors leave visible.
 const runs=[],walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 for(let n=walker.nextNode();n;n=walker.nextNode()){
  const text=n.data.trim(),el=n.parentElement;if(!text||!el||el.closest(SKIP)||!shown(el))continue;
  const range=document.createRange();range.selectNodeContents(n);
  let rects=[...range.getClientRects()].filter(r=>r.width>.5&&r.height>.5);if(!rects.length&&el instanceof SVGElement)rects=[el.getBoundingClientRect()].filter(r=>r.width>.5);
  if(!rects.length)continue;
  const clips=[];for(let a=el;a&&a!==document.documentElement;a=a.parentElement){const s=css(a);if(a!==el||!(a instanceof SVGElement)){const svg=a instanceof SVGSVGElement;if(svg?s.overflow!=='visible':a!==document.body&&(s.overflowX!=='visible'||s.overflowY!=='visible'))clips.push({a,r:a.getBoundingClientRect(),x:svg?s.overflow:s.overflowX,y:svg?s.overflow:s.overflowY,ellipsis:s.textOverflow==='ellipsis'});}if(s.position==='fixed')break;}
  const size=parseFloat(css(el).fontSize)*scaleOf(el);
  for(const q of rects){
   let r={left:q.left,right:q.right,top:q.top,bottom:q.bottom},cut=null;
   for(const c of clips){const dx=Math.max(c.r.left-r.left,r.right-c.r.right),dy=Math.max(c.r.top-r.top,r.bottom-c.r.bottom);
    if((dx>2&&c.x!=='visible'||dy>q.height*.35&&c.y!=='visible')&&!cut)cut={...c,horizontal:dx>2};
    if(c.x!=='visible'){r.left=Math.max(r.left,c.r.left);r.right=Math.min(r.right,c.r.right);}if(c.y!=='visible'){r.top=Math.max(r.top,c.r.top);r.bottom=Math.min(r.bottom,c.r.bottom);}}
   const gone=r.right-r.left<2||r.bottom-r.top<2;
   if(cut&&!(cut.r.width<=2||cut.r.height<=2)&&!el.closest('pre,textarea')){
    const scrolls=cut.horizontal?/auto|scroll/.test(cut.x):/auto|scroll/.test(cut.y),table=!!el.closest('table')||!!cut.a.querySelector?.(':scope table,:scope pre');
    if(cut.ellipsis){if(!el.closest('[title],[aria-label]'))add('truncated',el,text,gone?cut.r:r,'ellipsis without a way to read the rest');}
    else if(scrolls){/* A board that is moved like a map, labelled as such, always ends somewhere. */if(cut.horizontal&&!table&&!cut.a.matches?.(':is(.u-pan,.ip-map .ip-scroll)[role=region][aria-label],.lt-heatmap-scroll[aria-label]'))add('truncated',el,text,gone?cut.r:r,'cut at the edge of a sideways-scrolling row');}
    else add('truncated',el,text,gone?cut.r:r,cut.a instanceof SVGElement?'outside the drawing':'clipped');
   }
   if(gone)continue;
   runs.push({el,text,r,size,rot:rotated(el),scroller:clips.some(c=>/auto|scroll/.test(c.x))});
  }
  if(size<11.9&&!el.closest('sub,sup'))add('small-text',el,text,rects[0],`${size.toFixed(1)}px`);
 }
 // Text over text.
 const inner=(r,size)=>{const mid=(r.top+r.bottom)/2,h=Math.min(r.bottom-r.top,size*.84)/2;return {left:r.left+1,right:r.right-1,top:mid-h,bottom:mid+h};}; // the glyphs, not the line box
 const flat=runs.filter(x=>!x.rot).map(x=>({...x,b:inner(x.r,x.size)})).sort((a,b)=>a.b.top-b.b.top),seen=new Set();
 for(let i=0;i<flat.length;i++)for(let j=i+1;j<flat.length&&flat[j].b.top<flat[i].b.bottom;j++){
  const p=flat[i],q=flat[j];if(p.el===q.el)continue;const w=Math.min(p.b.right,q.b.right)-Math.max(p.b.left,q.b.left),h=Math.min(p.b.bottom,q.b.bottom)-Math.max(p.b.top,q.b.top);
  if(w<2||h<1.5)continue;
  const fixed=e=>{for(let a=e;a&&a!==document.body;a=a.parentElement)if(/fixed|sticky/.test(css(a).position))return a;return null;};if(fixed(p.el)!==fixed(q.el))continue;
  const k=p.text+'|'+q.text;if(seen.has(k))continue;seen.add(k);
  add('text-overlap',q.el,`${p.text.slice(0,36)} ✕ ${q.text.slice(0,36)}`,{left:Math.min(p.r.left,q.r.left),right:Math.max(p.r.right,q.r.right),top:Math.min(p.r.top,q.r.top),bottom:Math.max(p.r.bottom,q.r.bottom)},`${Math.round(w)}×${Math.round(h)}px`);
 }
 // The part of a drawing that a clip-path leaves visible (charts clip their curves to the plot area).
 const clipOf=s=>{for(let a=s;a instanceof SVGElement;a=a.parentElement){const id=/url\(["']?#([^"')]+)/.exec(a.getAttribute('clip-path')??css(a).clipPath??'')?.[1],q=id&&document.getElementById(id)?.querySelector('rect');if(q){const m=a.getScreenCTM(),n=k=>q[k].baseVal.value,p=new DOMPoint(n('x'),n('y')).matrixTransform(m),z=new DOMPoint(n('x')+n('width'),n('y')+n('height')).matrixTransform(m);return {left:p.x,top:p.y,right:z.x,bottom:z.y};}}return null;};
 // Text crossed by a line, or half on and half off a filled shape.
 for(const svg of document.querySelectorAll('svg')){
  if(!shown(svg)||svg.closest(SKIP))continue;const shapes=[...svg.querySelectorAll('path,line,polyline,polygon,circle,rect,ellipse')].filter(s=>!s.closest('defs,marker,clipPath,mask,pattern')&&shown(s)).slice(0,1500).map(s=>({s,r:s.getBoundingClientRect(),c:css(s)}));
  for(const t of runs){
   if(t.rot||t.el.closest('svg')!==svg||css(t.el).paintOrder.startsWith('stroke'))continue;const b=inner(t.r,t.size),near=shapes.filter(({r})=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top);
   const pts=[];for(const fx of [.08,.25,.42,.58,.75,.92])for(const fy of [.2,.5,.8])pts.push([b.left+(b.right-b.left)*fx,b.top+(b.bottom-b.top)*fy]);
   let hit=null;
   for(const {s,c} of near){
    const m=s.getScreenCTM?.();if(!m)continue;const inv=m.inverse(),at=pts.map(([x,y])=>new DOMPoint(x,y).matrixTransform(inv)),fillA=+c.fillOpacity*+c.opacity,filled=c.fill!=='none'&&!/, 0\)$|\/ 0\)$/.test(c.fill)&&fillA>.5&&s.tagName!=='line';
    const clip=clipOf(s);if(clip&&!pts.some(([x,y])=>x>clip.left&&x<clip.right&&y>clip.top&&y<clip.bottom))continue;
    const before=!!(s.compareDocumentPosition(t.el)&4);
    try{
     const inFill=filled?at.filter(q=>s.isPointInFill(q)).length:0;
     if(filled&&before&&inFill===at.length)hit=null; // an opaque shape under the text hides what is behind it
     if(c.stroke!=='none'&&+c.strokeOpacity*+c.opacity>.4&&parseFloat(c.strokeWidth)*scaleOf(s)>=.9){const n=at.filter(q=>s.isPointInStroke(q)).length;if(n>=2||n===1&&at.length<=6)hit={s,why:'a line runs through it'};}
     if(filled&&fillA>.7&&inFill>=3&&inFill<=at.length-3)hit={s,why:'half on a filled shape'};
    }catch{/* not a geometry element */}
   }
   if(hit)add('text-graphic',t.el,t.text,t.r,`${hit.why} (${cls(hit.s)})`);
  }
 }
 // Page width and margins.
 if(document.documentElement.scrollWidth>vw+1)add('overflow-x',document.body,`page is ${document.documentElement.scrollWidth}px wide on a ${vw}px screen`,null);
 for(const t of runs){if(t.scroller)continue;if(t.r.right>vw+1||t.r.left<-1)add('off-screen',t.el,t.text,t.r);else if(phone&&t.el.closest('main,#demo-main')&&(t.r.left<8||t.r.right>vw-4))add('no-margin',t.el,t.text,t.r,`${Math.round(t.r.left)}px from the edge`);}
 // Touch targets.
 if(touch)for(const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=switch],[role=slider],[role=checkbox],[role=radio]')){
  if(e.closest(SKIP)||!shown(e))continue;let box=e;if(/^(checkbox|radio)$/.test(e.type))box=e.closest('label')??(e.id&&document.querySelector(`label[for="${CSS.escape(e.id)}"]`))??e;
  const r=box.getBoundingClientRect();if(r.width<2||r.height<2)continue;
  if(e.tagName==='A'&&css(e).display==='inline'&&[...e.parentElement.childNodes].some(n=>n.nodeType===3&&n.data.trim().length>1))continue;
  if(r.width<43.5||r.height<43.5)add('small-target',e,e.getAttribute('aria-label')||e.textContent||e.type||'',r,`${Math.round(r.width)}×${Math.round(r.height)}px`);
 }
 // Inputs whose name says nothing, or that cannot be seen.
 for(const e of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea')){
  if(e.closest(SKIP)||!shown(e))continue;const label=(e.getAttribute('aria-label')||(e.getAttribute('aria-labelledby')??'').split(/\s+/).map(i=>i&&document.getElementById(i)?.textContent).join(' ').trim()||[...(e.labels??[])].map(l=>[...l.childNodes].filter(n=>n!==e&&!(n.contains?.(e)&&n===e)).map(n=>n.nodeType===3?n.data:n.tagName==='SELECT'?'':n.textContent).join(' ')).join(' ')).trim();
  const seen=[...(e.labels??[])].map(l=>[...l.childNodes].filter(n=>n!==e&&n.nodeName!=='SELECT').map(n=>n.textContent).join(' ')).join(' ').trim();
  const r=e.getBoundingClientRect();if(!label)add('unclear-input',e,e.type,r,'no name');else if(/^[a-zα-ω]?$/i.test((seen||label).replace(/[\s:：=·\d.-]/g,'')))add('unclear-input',e,seen||label,r,'one-letter name');
  const s=css(e);if(!/range|color|file/.test(e.type)&&(parseFloat(s.borderTopWidth)===0||/, 0\)$|\/ 0\)$/.test(s.borderTopColor))&&/, 0\)$|\/ 0\)$/.test(s.backgroundColor))add('unclear-input',e,label||e.type,r,'no visible box');
 }
 // Floating controls over content. (Full-width bars are judged at the end of the page only.)
 const atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-2;
 for(const f of document.querySelectorAll('body *')){const p=css(f).position;if(p!=='fixed'&&p!=='sticky'||!shown(f)||f.closest('#ux-boxes'))continue;const r=f.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<0||r.top>innerHeight)continue;const bar=r.width>vw*.8;if(bar&&(p==='sticky'||!atEnd)||p==='sticky'&&r.height>innerHeight*.6)continue;
  if(css(f).pointerEvents==='none'||f.querySelector('dialog[open]')||f.matches('dialog'))continue;
  const under=runs.find(t=>!f.contains(t.el)&&!t.el.closest('[data-ux-overlay]')&&t.r.left<r.right-2&&t.r.right>r.left+2&&t.r.top<r.bottom-2&&t.r.bottom>r.top+2);
  if(under)add('covered',f,`${(f.textContent||'').trim().slice(0,30)} covers “${under.text.slice(0,30)}”`,r);
 }
 // Canvas text can only be checked when the component describes it.
 for(const c of document.querySelectorAll('canvas')){if(!shown(c)||c.closest(SKIP)||c.getBoundingClientRect().width<4)continue;const raw=c.dataset.labels;if(raw===undefined){add('canvas-unchecked',c,c.getAttribute('aria-label')??'canvas',c.getBoundingClientRect(),'no label list to check');continue;}for(const l of JSON.parse(raw))if(l.px<11.9)add('small-text',c,l.text,c.getBoundingClientRect(),`${l.px}px`);}
 // Wording.
 const main=[...runs.reduce((m,t)=>{const k=t.el;m.set(k,(m.get(k)??'')+' '+t.text);return m;},new Map())],blocks=new Map();
 for(const [el] of main){let b=el;while(b.parentElement&&/^(inline|contents)$/.test(css(b).display)&&!(b instanceof SVGElement)&&(b.parentElement.textContent??'').length<500)b=b.parentElement;blocks.set(b,true);}
 for(const b of blocks.keys()){
  const text=(b.textContent??'').replace(/\s+/g,' ').trim();if(!text||text.length>4000)continue;const r=b.getBoundingClientRect(),code=b.closest('code,pre')||b.querySelector(':scope>code');
  for(const t of terms){const m=new RegExp(t.pattern,'i').exec(text);if(m)add('jargon',b,text.slice(Math.max(0,m.index-20),m.index+50),r,t.id);}
  const f=/\d\.\d{7,}/.exec(text);if(f)add('raw-value',b,f[0],r,'unrounded number');
  const dump=b.closest('pre'),parsed=dump&&(()=>{try{const v=JSON.parse(dump.textContent);return v&&typeof v==='object';}catch{return false;}})();
  if(parsed||!code&&(/^\s*[{[]\s*("|\{|\[)/.test(text)||/"\w+"\s*:\s*[-\d"[{]/.test(text)))add('raw-value',b,text.slice(0,60),r,'raw data');
  if(/。。|，，|\bNaN\b|\bundefined\b|\[object/.test(text))add('raw-value',b,/.{0,20}(?:。。|，，|\bNaN\b|\bundefined\b|\[object).{0,10}/.exec(text)?.[0]??'',r,'broken sentence');
 }
 const pickers=[...document.querySelectorAll('select')].filter(s=>shown(s)&&[...s.options].some(o=>o.textContent.includes('简体中文'))&&!s.closest('.settings-form,[data-page=settings]'));
 if(pickers.length>1)add('nested-shell',pickers.at(-1),`${pickers.length} language menus on one page`,pickers.at(-1).getBoundingClientRect());
 if(document.querySelector('.nav-labs'))add('fixed-subjects',document.querySelector('.nav-labs'),'four lab links written into the header',document.querySelector('.nav-labs').getBoundingClientRect());

 // Contrast in both themes; colours are resolved by the browser, translucent layers are blended.
 if(contrast){
  const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true}),cache=new Map();
  const rgba=c=>{let v=cache.get(c);if(!v){cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;cache.set(c,v=[d[0],d[1],d[2],d[3]/255]);}return v;};
  const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1),lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*f[0]+.7152*f[1]+.0722*f[2];};
  const root=document.documentElement,old=root.getAttribute('data-theme'),stop=document.createElement('style');stop.textContent='*,*::before,*::after{transition:none!important}';document.head.append(stop);
  for(const theme of ['dark','light']){root.setAttribute('data-theme',theme);const done=new Set();
   for(const t of runs){if(done.has(t.el)||t.el instanceof SVGElement||t.el.closest('button:disabled,[aria-disabled=true],select:disabled,input:disabled'))continue;done.add(t.el);
    const layers=[];let skip=false;for(let a=t.el;a;a=a.parentElement){const s=getComputedStyle(a);if(s.backgroundImage!=='none'){skip=true;break;}const c=rgba(s.backgroundColor);if(c[3]>0)layers.push(c);if(c[3]>=.99)break;}if(skip)continue;
    const s=getComputedStyle(t.el),bg=layers.reduceRight((b,c)=>over(c,b),theme==='dark'?[11,16,26,1]:[247,248,251,1]),fg=over(rgba(s.color),bg),[a,b]=[lum(fg),lum(bg)].sort((x,y)=>y-x),ratio=(a+.05)/(b+.05),size=parseFloat(s.fontSize),large=size>=24||size>=18.66&&+s.fontWeight>=700;
    if(ratio<(large?3:4.5)-.02)add('contrast',t.el,t.text,t.r,`${theme} ${ratio.toFixed(2)}:1`);}
  }
  if(old===null)root.removeAttribute('data-theme');else root.setAttribute('data-theme',old);stop.remove();
 }
 return out;
}
/** Draws numbered boxes for a screenshot; returns nothing. */
export function mark(issues){const d=document.createElement('div');d.id='ux-boxes';d.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2147483647';for(const i of issues){if(!i.box)continue;const [x,y,w,h]=i.box,b=document.createElement('div');b.style.cssText=`position:absolute;left:${x-2}px;top:${y-2}px;width:${w+4}px;height:${h+4}px;border:2px solid ${i.type==='text-overlap'||i.type==='text-graphic'?'#ff2d55':'#ffb300'};border-radius:3px`;d.append(b);}document.body.append(d);}
export function unmark(){document.getElementById('ux-boxes')?.remove();}
