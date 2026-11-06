/** Generic procedural assembly. Units are schematic, not certified dimensions or a vendor die layout. */
export interface Part {id:string;name:readonly [string,string];position:readonly [number,number,number];size:readonly [number,number,number];color:number;kind:'board'|'chip'|'metal'|'slot'|'wire';description:readonly [string,string]}
const p=(id:string,en:string,zh:string,position:Part['position'],size:Part['size'],color:number,kind:Part['kind'],desc:string,cn:string):Part=>({id,name:[en,zh],position,size,color,kind,description:[desc,cn]});
export const parts:readonly Part[]=[
 p('motherboard','Motherboard','主板',[0,0,0],[6,.12,7.4],0x155951,'board','Interconnect PCB. Software is not a chip on this board.','互连电路板；软件不是主板上的芯片。'),
 p('socket','CPU socket','CPU插座',[-.7,.17,-1.5],[1.8,.2,1.8],0x8b8f94,'slot','Mechanical and electrical package interface.','处理器封装的机械与电气接口。'),
 p('cpu','CPU package','CPU封装',[-.7,.36,-1.5],[1.35,.18,1.35],0xb4bdc9,'chip','Package contains processor logic; internal registers/cache are logical abstractions.','封装包含处理器逻辑；寄存器和缓存另在逻辑图中展示。'),
 p('cooler','CPU cooler','CPU散热器',[-.7,1.1,-1.5],[1.9,.95,1.9],0x818e9e,'metal','Fins and fan transfer heat; schematic shape, not a thermal simulation.','鳍片和风扇散热；示意外形，不做热仿真。'),
 p('ram','RAM modules','内存条',[1.8,.65,-1.4],[.14,1,3.1],0x237854,'board','Volatile working memory. Programs and OS execute after being loaded into memory.','易失性工作内存，程序和操作系统加载到内存后执行。'),
 p('ram-slot','DIMM sockets','DIMM插槽',[1.7,.2,-1.4],[.9,.22,3.4],0x323c50,'slot','Sockets connect memory modules to channels.','插槽将内存模块接入内存通道。'),
 p('gpu','GPU expansion PCB','GPU扩展板',[0,.8,1.35],[4.8,.12,1.65],0x265d62,'board','Generic discrete card; neither a proprietary layout nor a vendor endorsement.','通用独显卡，不复刻专有布局，也不代表厂商背书。'),
 p('gpu-package','GPU package','GPU封装',[-.1,1,1.35],[1.15,.22,1.15],0xa4b3c9,'chip','GPU compute and cache hierarchy are shown separately in logical mode.','GPU计算单元与缓存层级另在逻辑视图中说明。'),
 p('vram','Device VRAM','显存',[1.1,1,1.35],[.65,.18,.75],0x242a3c,'chip','Device memory is distinct from host RAM in this discrete-GPU model.','此独显模型中设备显存区别于主机RAM。'),
 p('gpu-cooler','GPU cooler','GPU散热器',[0,1.35,1.35],[2.8,.1,1.3],0x687989,'metal','Independent GPU cooling assembly; lifted in exploded view to reveal package and VRAM. Not a thermal simulation.','独立GPU散热总成；爆炸视图抬起以显示封装与显存，不做热仿真。'),
 p('pcie','PCIe connector','PCIe接口',[0,.28,1.35],[4.8,.2,.15],0xd2ad51,'slot','Host/device command and data path; not the same as GPU-local memory bandwidth.','主机与设备命令／数据通道，区别于GPU本地显存带宽。'),
 p('ssd','SSD storage','SSD存储',[-1.7,.23,2.8],[.65,.22,1.7],0x243c56,'board','Persistent files; ordinary cache hits do not read physical storage.','持久文件存储；缓存命中不需要读取物理存储。'),
 p('firmware','Firmware flash','固件闪存',[-2.3,.18,-2.8],[.45,.2,.55],0x252936,'chip','Stores firmware; the OS is loaded from a boot device into RAM.','保存固件，操作系统从启动设备加载到RAM。'),
 p('power','Power delivery','供电模块',[-2.4,.3,-1],[.65,.5,2],0x6d7783,'metal','Regulators and capacitors supply components; no electrical simulation.','稳压与电容为组件供电，不做电路仿真。'),
 p('io','Rear I/O interfaces','后置I/O接口',[-2.6,.4,-2.1],[.65,.65,1.3],0x9babb8,'metal','Physical external interfaces, not the OS system-call boundary.','物理外部接口，区别于操作系统的系统调用边界。'),
 p('memory-channel','Memory channels','内存通道',[.8,.14,-1.4],[1.1,.035,.65],0xcca44c,'wire','Schematic route from CPU-side memory controller to RAM.','CPU侧内存控制器至RAM的示意路径。')];
export const views=['exterior','exploded','motherboard','cpu','gpu','memory'] as const;
export type PhysicalView=typeof views[number];
export const cameras:Record<PhysicalView,{eye:[number,number,number];target:[number,number,number]}>= {
 exterior:{eye:[8,9,10],target:[0,.6,0]},exploded:{eye:[9,10,10],target:[0,1,0]},motherboard:{eye:[0,12,.01],target:[0,0,0]},cpu:{eye:[4,6,3],target:[-.7,1.4,-1.5]},gpu:{eye:[6,5,6],target:[0,.8,1.35]},memory:{eye:[5,4,2],target:[1.7,.6,-1.4]}};

export const viewNames:Record<PhysicalView,readonly [string,string]>={exterior:['Full Assembly','完整装配'],exploded:['Exploded View','爆炸视图'],cpu:['CPU and Cooling','CPU与散热'],gpu:['GPU and VRAM','GPU与显存'],memory:['Memory and Storage','内存与存储'],motherboard:['Motherboard and I/O','主板与I/O']};
