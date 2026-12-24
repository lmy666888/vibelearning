/** A single-cycle processor for six instructions: values on the main wires, control signals and path delays. */
export class DatapathError extends Error {}
export type Instr={op:'add';rd:number;ra:number;rb:number}|{op:'sub';rd:number;ra:number;rb:number}|{op:'addi';rd:number;ra:number;imm:number}|{op:'load';rd:number;ra:number;imm:number}|{op:'store';rb:number;ra:number;imm:number}|{op:'beq';ra:number;rb:number;imm:number};
export type Op=Instr['op'];
export const OPS:readonly Op[]=['add','sub','addi','load','store','beq'];
/** Eight registers of 16 bits; r0 is always 0. Sixteen words of data memory. The program counter counts instructions. */
export interface Cpu {pc:number;regs:number[];mem:number[]}
export const reset=(mem:readonly number[]=[]):Cpu=>({pc:0,regs:Array(8).fill(0) as number[],mem:Array.from({length:16},(_,i)=>mem[i]??0)});
export interface Control {/** Result is written to a register. */regWrite:boolean;/** Second ALU input is the constant. */useConstant:boolean;memRead:boolean;memWrite:boolean;/** The register gets the memory word, not the ALU result. */fromMemory:boolean;branch:boolean;alu:'add'|'subtract'}
export const control=(op:Op):Control=>({regWrite:op!=='store'&&op!=='beq',useConstant:op==='addi'||op==='load'||op==='store',memRead:op==='load',memWrite:op==='store',fromMemory:op==='load',branch:op==='beq',alu:op==='sub'||op==='beq'?'subtract':'add'});
const wrap=(v:number)=>(v<<16)>>16;
export interface Cycle {pc:number;instr:Instr;control:Control;a:number;b:number;alu:number;zero:boolean;/** Word read, or null. */read:number|null;/** Value and register written, or null. */write:{reg:number;value:number}|null;stored:{address:number;value:number}|null;nextPc:number;after:Cpu}
export function cycle(program:readonly Instr[],s:Cpu):Cycle|null{
 const i=program[s.pc];if(!i)return null;const c=control(i.op),a=s.regs[i.ra],rb='rb' in i?s.regs[i.rb]:0,b=i.op==='addi'||i.op==='load'||i.op==='store'?i.imm:rb,alu=wrap(c.alu==='add'?a+b:a-b),zero=alu===0,regs=[...s.regs],mem=[...s.mem];
 if((c.memRead||c.memWrite)&&(alu<0||alu>=mem.length))throw new DatapathError('address');const read=c.memRead?mem[alu]:null,value=c.fromMemory?read!:alu,write=c.regWrite&&'rd' in i?{reg:i.rd,value}:null;if(write&&write.reg)regs[write.reg]=value;const stored=c.memWrite?{address:alu,value:rb}:null;if(stored)mem[alu]=rb;
 const nextPc=i.op==='beq'&&zero?s.pc+1+i.imm:s.pc+1;return {pc:s.pc,instr:i,control:c,a,b,alu,zero,read,write,stored,nextPc,after:{pc:nextPc,regs,mem}};
}
export function trace(program:readonly Instr[],mem:readonly number[]=[],limit=200):Cycle[]{const out:Cycle[]=[];let s=reset(mem);while(out.length<limit){const c=cycle(program,s);if(!c)return out;out.push(c);s=c.after;}throw new DatapathError('too_long');}
export const text=(i:Instr)=>i.op==='add'||i.op==='sub'?`${i.op} r${i.rd}, r${i.ra}, r${i.rb}`:i.op==='addi'?`addi r${i.rd}, r${i.ra}, ${i.imm}`:i.op==='load'?`load r${i.rd}, ${i.imm}(r${i.ra})`:i.op==='store'?`store r${i.rb}, ${i.imm}(r${i.ra})`:`beq r${i.ra}, r${i.rb}, ${i.imm}`;
export type Part='instruction memory'|'read registers'|'ALU'|'data memory'|'write register';
export type Delays=Record<Part,number>;
/** Typical textbook-size delays in picoseconds. */
export const DELAYS:Delays={'instruction memory':200,'read registers':100,ALU:200,'data memory':200,'write register':100};
/** Parts an instruction needs one after the other. */
export const path=(op:Op):Part[]=>['instruction memory','read registers','ALU',...(op==='load'||op==='store'?['data memory' as const]:[]),...(control(op).regWrite?['write register' as const]:[])];
export const delay=(op:Op,d:Delays=DELAYS)=>path(op).reduce((s,p)=>s+d[p],0);
/** The clock has to wait for the slowest instruction. */
export const clockPeriod=(ops:readonly Op[]=OPS,d:Delays=DELAYS)=>Math.max(...ops.map(o=>delay(o,d)));
