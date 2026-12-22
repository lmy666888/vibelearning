/** Curriculum facts checked against public specifications; all scenarios are illustrative. */
export const systems=[
 ['computer-hardware','Computer Architecture','计算机体系结构','Computer architecture','计算机体系结构','Follow an instruction through cache and RAM; distinguish persistent storage and device memory.','沿缓存与RAM追踪指令，区分持久存储与设备显存。'],
 ['system-call','User / Kernel System Call','用户／内核系统调用','Operating systems','操作系统','Validate a user buffer, cross a privilege boundary, and compare cache hit versus storage miss.','验证用户缓冲区，观察特权边界，比较缓存命中与存储未命中。'],
 ['virtual-memory','Virtual Memory Translation','虚拟内存地址翻译','Operating systems','操作系统','Translate page and offset, compare TLB hit, page-table miss, nonpresent and protected mappings.','翻译页号与偏移，比较TLB命中、页表查询、缺页与保护映射。'],
 ['process-threads','Processes and Threads','进程与线程','Operating systems','操作系统','Inspect shared process memory, separate thread stacks, scheduling and synchronized updates.','检查进程共享内存、独立线程栈、调度与同步更新。'],
 ['boot-sequence','UEFI Boot Sequence','UEFI启动序列','Operating systems','操作系统','Locate firmware, boot loader, kernel in RAM and first user-space application.','定位固件、引导器、RAM中的内核与首个用户应用。'],
 ['cpp-call','C++ Function and Automatic Storage','C++函数与自动存储','Language runtimes','语言运行时','Track a call frame, local value, reference alias and destructor on scope exit.','追踪调用帧、局部值、引用别名和作用域退出析构。'],
 ['cpp-allocation','C++ Dynamic Ownership / RAII','C++动态所有权与RAII','Language runtimes','语言运行时','Follow dynamic allocation, pointer ownership, deterministic destruction and deallocation.','追踪动态分配、指针所有权、确定性析构与释放。'],
 ['java-method','Java JVM Method Invocation','Java JVM方法调用','Language runtimes','语言运行时','Connect class loading, bytecode, thread frames and optional JIT implementation.','连接类加载、字节码、线程帧与可选JIT实现。'],
 ['java-allocation','Java Object and References','Java对象与引用','Language runtimes','语言运行时','Track object creation and aliases in thread frames versus shared heap.','追踪对象创建、线程帧中的别名和共享堆。'],
 ['garbage-collection','Reachability and GC Eligibility','可达性与GC资格','Language runtimes','语言运行时','Compare reference roots, reachability and eligibility without promising immediate collection.','比较引用根、可达性与回收资格，不承诺立即回收。'],
 ['cpu-gpu-transfer','CPU / GPU Cooperation','CPU／GPU协作','Systems integration','系统集成','Transfer a host buffer to device VRAM, compute, synchronize and read back.','将主机缓冲区传到显存，计算、同步并读回。']
] as const;
export type SystemId=typeof systems[number][0];
export const systemIds=systems.map(x=>x[0]);
export const systemAssumptions={en:'Finite illustrative model, not OS emulation, telemetry or a code runner. Addresses are simulated. Implementation choices are labeled; original algorithm/science engines are unchanged.','zh-CN':'有限教学模型，不模拟完整操作系统、不是遥测或代码执行器。地址为模拟值。实现选择会明确标注，原算法与科学引擎不变。'};
export const comparison={en:'C++: native compilation is common; automatic/dynamic describe storage duration, not mandatory physical placement. RAII releases owned resources at lifetime end. Java: class bytecode runs on a JVM; per-thread frames hold values/references and a shared heap holds instances. Implementations may interpret/JIT and optimize allocation. Unreachability establishes GC eligibility, not a collection deadline. Both can have automatic locals and dynamically allocated objects.','zh-CN':'C++通常编译为本机代码；自动／动态描述存储期，不保证物理位置。RAII在生命周期结束时释放所有资源。Java字节码在JVM上执行，线程帧含值／引用，共享堆含实例。实现可解释、JIT并优化分配。不可达意味着具备GC资格，而非回收截止时间。两者都可有局部值和动态对象。'};
