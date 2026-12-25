import {hardware,links} from '../../computerTwin/hardware';
import {parts} from '../../computerTwin/physical/assembly';
/** Two models of the older 3D pages: the simplified inside of a computer, and the parts you can hold in your hand. */
export type Kind='inside'|'board';
export interface Box {id:string;position:readonly [number,number,number];size:readonly [number,number,number];/** How far it moves up when taken apart. */lift:number;ghost?:boolean}
const INSIDE:Box[]=hardware.map(h=>({id:h.id,position:h.position,size:h.size,ghost:h.id==='case',lift:['pc','ir','registers'].includes(h.id)?2.5:['core','l1','l2','l3'].includes(h.id)?1.3:0}));
const BOARD:Box[]=parts.map(p=>({id:p.id,position:p.position,size:p.id==='cooler'?[1.9,.95,1.9]:p.size,lift:p.id==='gpu-cooler'?3:p.id==='cooler'?3:p.id==='cpu'?1.5:['gpu','gpu-package','vram'].includes(p.id)?1.2:p.id==='motherboard'?0:.5}));
export const boxesOf=(k:Kind)=>k==='inside'?INSIDE:BOARD;
export const wires=(k:Kind)=>k==='inside'?links.map(l=>[l.source,l.destination] as const):[];
type Text=readonly [en:string,zh:string,en2:string,zh2:string];
const T_INSIDE:Record<string,Text>={
 case:['Case','机箱','Holds everything together. It does no work itself.','把所有部件装在一起，自己不做计算。'],
 motherboard:['Main board','主板','The board that joins all parts.','把所有部件连在一起的板子。'],
 cpu:['Processor','处理器','Contains the core and three small, fast memories.','里面有核心和三层小而快的存储器。'],
 core:['Core','核心','Carries out one instruction after another.','一条接一条地执行指令。'],
 pc:['Line counter','行号计数器','Remembers which line comes now.','记着现在轮到哪一行。'],
 ir:['Current instruction','当前指令','Holds the instruction being carried out.','存放正在执行的那条指令。'],
 registers:['Registers','寄存器','A few places right next to the calculator. Only numbers that lie here can be compared.','紧挨着计算器的几个位置。只有放在这里的数才能比较。'],
 l1:['L1 cache','L1 缓存','The smallest and fastest copy of recent numbers. 2 places for pairs in this drawing.','最小也最快，存着最近用过的数的副本。图里只有 2 格，每格放一对数。'],
 l2:['L2 cache','L2 缓存','Larger and a little slower. Searched when L1 does not have the number.','大一些，也慢一点。L1 里没有时来这里找。'],
 l3:['L3 cache','L3 缓存','The last stop before main memory.','去内存之前的最后一站。'],
 'memory-controller':['Memory controller','内存控制器','Fetches from main memory and writes back to it.','负责从内存取数，再写回内存。'],
 ram:['Main memory','内存','Large, but far away. The whole list lies here. It is empty after switching off.','很大，但离得远。整个列表都放在这里，断电后就清空。'],
 'storage-controller':['Drive controller','硬盘控制器','Reads the program from the drive at the beginning.','开始时从硬盘读出程序。'],
 ssd:['Drive','硬盘','Keeps the program without power. It is only needed at the start.','断电也能保存程序，只在开始时用到。'],
 firmware:['Start-up chip','启动芯片','Holds the first program after switching on. Not used here.','存着开机后的第一个程序，这里用不到。'],
 input:['Input','输入','Your click on “Play” arrives here.','你点“播放”的动作从这里进来。'],
 'display-controller':['Picture controller','显示控制器','Turns the result into a picture.','把结果变成画面。'],
 display:['Screen','屏幕','Shows what you are looking at right now.','显示你现在看到的内容。'],
};
const T_BOARD:Record<string,Text>={
 motherboard:T_INSIDE.motherboard,socket:['Processor socket','处理器插座','Holds the processor and connects it.','固定处理器，并把它接到主板上。'],
 cpu:['Processor','处理器','Runs all programs, the operating system included. Registers and caches are inside.','执行所有程序，也包括操作系统。寄存器和缓存都在里面。'],
 cooler:['Processor cooler','处理器散热器','Metal fins and a fan carry the heat away.','金属片和风扇把热量带走。'],
 ram:['Main memory','内存条','Everything that is running lies here. Empty after switching off.','正在运行的东西都放在这里，断电后清空。'],
 'ram-slot':['Memory slots','内存插槽','Connect the memory to the board.','把内存条接到主板上。'],
 gpu:['Graphics card','显卡','A small computer of its own, with its own processor and memory.','像一台独立的小计算机，有自己的处理器和内存。'],
 'gpu-package':['Graphics processor','图形处理器','Does the same small calculation for very many numbers at once.','同时对很多数做同样的小计算。'],
 vram:['Graphics memory','显存','The graphics processor works on numbers that lie here.','图形处理器处理的数要先放到这里。'],
 'gpu-cooler':['Graphics cooler','显卡散热器','Keeps the graphics processor cool.','给图形处理器散热。'],
 pcie:['Card slot','显卡插槽','The way between main memory and the graphics card.','内存和显卡之间的通道。'],
 ssd:['Drive','硬盘','Keeps files and programs without power.','断电也能保存文件和程序。'],
 firmware:T_INSIDE.firmware,power:['Power parts','供电部件','Give each part the voltage it needs.','给每个部件提供合适的电压。'],
 io:['Outside connectors','外部接口','For cables: screen, keyboard, network.','用来接线：屏幕、键盘、网络。'],
 'memory-channel':['Way to the memory','通往内存的线路','Joins processor and main memory.','连接处理器和内存。'],
};
export const partText=(k:Kind,id:string):Text=>{const t=(k==='inside'?T_INSIDE:T_BOARD)[id];if(!t)throw Error(`no text for ${id}`);return t;};
