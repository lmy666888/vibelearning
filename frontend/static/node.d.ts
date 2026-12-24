/** The few Node functions the build tools use. Full @types/node would change browser globals such as setTimeout. */
declare module 'node:fs' {
 export function existsSync(path:string):boolean;
 export function mkdirSync(path:string,options?:{recursive?:boolean}):void;
 export function mkdtempSync(prefix:string):string;
 export function readFileSync(path:string):Uint8Array;
 export function readFileSync(path:string,encoding:'utf8'):string;
 export function readdirSync(path:string):string[];
 export function rmSync(path:string,options?:{recursive?:boolean;force?:boolean}):void;
 export function statSync(path:string):{isFile():boolean};
 export function writeFileSync(path:string,data:string):void;
}
declare module 'node:os' {export function tmpdir():string;}
declare module 'node:path' {
 export function dirname(path:string):string;
 export function extname(path:string):string;
 export function join(...parts:string[]):string;
 export function normalize(path:string):string;
}
declare module 'node:url' {export function fileURLToPath(url:string|URL):string;}
declare module 'node:http' {
 interface Reply {writeHead(status:number,headers?:Record<string,string|number>):Reply;end(body?:Uint8Array):void}
 export function createServer(handler:(req:{url?:string;method?:string},res:Reply)=>void):{listen(port:number,host:string,ready:()=>void):void};
}
