/** Dependency chains over a directed "enabled / created demand for" graph. Pure. */
export interface ChainLink {from:string;to:string}
export const parents=(links:readonly ChainLink[],id:string)=>links.filter(l=>l.to===id).map(l=>l.from);
export const children=(links:readonly ChainLink[],id:string)=>links.filter(l=>l.from===id).map(l=>l.to);
function walk(links:readonly ChainLink[],id:string,next:(id:string)=>string[]){const seen=new Set<string>(),stack=[...next(id)];while(stack.length){const x=stack.pop()!;if(seen.has(x)||x===id)continue;seen.add(x);stack.push(...next(x));}return [...seen];}
export const ancestors=(links:readonly ChainLink[],id:string)=>walk(links,id,x=>parents(links,x));
export const descendants=(links:readonly ChainLink[],id:string)=>walk(links,id,x=>children(links,x));
/** Throws if the graph has a cycle or a link points backwards in time: a chain must run forward. */
export function checkChronology(events:readonly {id:string;year:number}[],links:readonly ChainLink[]){
 const year=new Map(events.map(e=>[e.id,e.year]));
 for(const l of links){const a=year.get(l.from),b=year.get(l.to);if(a===undefined||b===undefined)throw Error(`unknown_event:${l.from}->${l.to}`);if(a>b)throw Error(`backwards_link:${l.from}->${l.to}`);}
 for(const e of events)if(ancestors(links,e.id).includes(e.id))throw Error(`cycle:${e.id}`);
}
