/** The parts of a bundler chunk this needs; `size` is the compressed size of its code. */
export interface ChunkInfo {file:string;modules:string[];imports:string[];isEntry:boolean;size:number}

/** What one lazy module adds on top of the first load and the page that hosts it (`host`, a module path ending). */
export function addedSize(chunks:readonly ChunkInfo[],moduleEnd:string,hostEnd:string):{bytes:number;files:string[]}{
 const by=new Map(chunks.map(c=>[c.file,c])),find=(end:string)=>{const c=chunks.find(x=>x.modules.some(m=>m.endsWith(end)));if(!c)throw Error(`no chunk contains ${end}`);return c;};
 const closure=(start:ChunkInfo[],out=new Set<string>())=>{for(const c of start){if(out.has(c.file))continue;out.add(c.file);closure(c.imports.flatMap(f=>by.get(f)??[]),out);}return out;};
 const have=closure([...chunks.filter(c=>c.isEntry),find(hostEnd)]),files=[...closure([find(moduleEnd)])].filter(f=>!have.has(f));
 return {files,bytes:files.reduce((s,f)=>s+by.get(f)!.size,0)};
}
/** Modules of the first load: the entry chunk and everything it imports statically. */
export function firstLoadModules(chunks:readonly ChunkInfo[]):string[]{
 const by=new Map(chunks.map(c=>[c.file,c])),seen=new Set<string>(),go=(c:ChunkInfo)=>{if(seen.has(c.file))return;seen.add(c.file);c.imports.forEach(f=>{const n=by.get(f);if(n)go(n);});};
 chunks.filter(c=>c.isEntry).forEach(go);return [...seen].flatMap(f=>by.get(f)!.modules);
}
