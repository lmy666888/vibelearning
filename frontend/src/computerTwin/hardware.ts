import type {Localized} from '../platform/domain/contracts';
export const hardware = [
 ['case','Chassis','机箱','Protects the computer; not a processor.','保护计算机，本身不执行运算。',0,1.5,0,8,3,5],
 ['motherboard','Motherboard','主板','Connects controllers and packages. Lines are educational pathways, not PCB traces.','连接控制器和芯片；示意连线不是实际 PCB 布线。',0,.2,0,7,.15,4.4],
 ['cpu','CPU package','CPU 封装','Contains the core, caches and memory controller.','容纳核心、缓存和内存控制器。',-1,.6,0,2.8,.18,2.8],
 ['core','CPU core','CPU 核心','Executes our simplified logical instructions, not measured machine instructions.','执行教学逻辑指令，不是测量到的机器指令。',-1,1,0,1.2,.3,1],
 ['pc','Program counter','程序计数器','Names the current pseudocode instruction.','指向当前伪代码指令。',-1.8,1.2,-.9,.55,.25,.45],
 ['ir','Instruction register','指令寄存器','Holds a simplified instruction label.','保存简化的指令标签。',-1,1.2,-.9,.55,.25,.45],
 ['registers','Registers','通用寄存器','Small logical operands; not physical addresses or real registers.','保存逻辑操作数，不是真实地址或真实寄存器。',-.2,1.2,-.9,.55,.25,.45],
 ['l1','L1 cache','L1 缓存','2 direct-mapped lines, 2 integer cells each: an explicitly simplified model.','简化模型：2 行直接映射缓存，每行 2 个整数单元。',-1.8,.9,.8,.55,.2,.55],
 ['l2','L2 cache','L2 缓存','4 direct-mapped lines; checked on an L1 miss.','4 行直接映射缓存，L1 未命中时查询。',-1,.9,.8,.55,.2,.55],
 ['l3','L3 cache','L3 缓存','8 direct-mapped lines; checked on an L2 miss.','8 行直接映射缓存，L2 未命中时查询。',-.2,.9,.8,.55,.2,.55],
 ['memory-controller','Memory controller','内存控制器','Routes RAM reads and write-through updates.','连接 RAM 的读取与直写更新。',1,.6,0,.6,.3,1.5],
 ['ram','RAM','内存 RAM','Volatile logical array cells and stack frames. It is not persistent storage.','保存易失的逻辑数组单元与栈帧，不是持久存储。',2.1,.65,0,.4,.7,3.6],
 ['storage-controller','Storage controller','存储控制器','Loads the educational program from SSD at initialization only.','只在初始化阶段从 SSD 加载教学程序。',-.5,.55,-1.8,.8,.3,.55],
 ['ssd','SSD','固态硬盘','Persistent program storage; sorting does not read the SSD at every comparison.','持久保存程序；排序比较不需要每次读取 SSD。',-2.5,.55,-1.6,1.4,.25,.8],
 ['firmware','Firmware flash','固件闪存','Boot firmware, distinct from RAM; boot is not simulated here.','保存启动固件，与 RAM 不同；这里不模拟启动。',.6,.5,-1.8,.5,.2,.45],
 ['input','Input controller','输入控制器','Represents the Run input event.','表示用户点击运行的输入事件。',-3,.6,1.5,.8,.3,.6],
 ['display-controller','Display controller','显示控制器','Converts logical application state into a display update.','将应用逻辑状态转为显示更新。',.5,.55,1.8,.9,.3,.5],
 ['display','Virtual display','虚拟显示器','Shows the same selected snapshot as the 3D view.','显示与 3D 视图相同的步骤快照。',3.4,1.5,0,.2,2.2,3]
].map(([id,en,zh,description,descriptionZh,x,y,z,w,h,d])=>({id:id as string,label:{en,'zh-CN':zh} as Localized,description:{en:description,'zh-CN':descriptionZh} as Localized,position:[x,y,z] as [number,number,number],size:[w,h,d] as [number,number,number]}));
export type ComponentId=typeof hardware[number]['id'];
export const componentIds=hardware.map(x=>x.id);
export type FlowCategory='instruction'|'read'|'write'|'control'|'storage'|'display';
export const flowColors:Record<FlowCategory,number>={instruction:0xc4a7ff,read:0x52dac9,write:0xffb86b,control:0xf4d35e,storage:0x90a7ff,display:0xf080c5};
export const links=[
 ['input','core','pedagogical'],['ssd','storage-controller','physical'],['storage-controller','memory-controller','logical'],['memory-controller','ram','physical'],['ram','memory-controller','physical'],
 ['pc','ir','logical'],['ir','core','logical'],['core','registers','logical'],['registers','l1','logical'],['l1','registers','logical'],
 ['l1','l2','logical'],['l2','l1','logical'],['l2','l3','logical'],['l3','l2','logical'],['l3','memory-controller','logical'],['memory-controller','l3','logical'],
 ['registers','memory-controller','pedagogical'],['core','display-controller','pedagogical'],['display-controller','display','logical'],['firmware','storage-controller','physical']
].map(([source,destination,kind])=>({id:`${source}>${destination}`,source,destination,kind:kind as 'logical'|'physical'|'pedagogical'}));
export function validateTopology(){if(new Set(componentIds).size!==hardware.length||links.some(x=>!componentIds.includes(x.source)||!componentIds.includes(x.destination)))throw Error('invalid_topology');}
validateTopology();

export const hardwareCapabilities=hardware.map(h=>({...h,incoming:links.filter(l=>l.destination===h.id).map(l=>l.id),outgoing:links.filter(l=>l.source===h.id).map(l=>l.id),conceptIds:['partition-recursion','heap-order','search-invariant','bst-order','hash-collisions'],activityIds:['quick-sort','heap-sort','binary-search','bst','hash-table'],eventCategories:Object.keys(flowColors)}));
