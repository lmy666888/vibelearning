/** Browsers offer `crypto.randomUUID` on HTTPS and localhost only. A phone that opens the site over the local network needs
 * the same random version 4 ids, so they are built from `getRandomValues`, which works everywhere. */
export function uuid4(bytes:Uint8Array=crypto.getRandomValues(new Uint8Array(16))){
 const b=Uint8Array.from(bytes);b[6]=b[6]&0x0f|0x40;b[8]=b[8]&0x3f|0x80;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
 return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}` as const;
}
if(typeof crypto!=='undefined'&&typeof crypto.randomUUID!=='function')Object.defineProperty(crypto,'randomUUID',{value:()=>uuid4(),configurable:true});
