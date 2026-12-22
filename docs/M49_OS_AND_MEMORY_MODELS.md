# M4.9 OS / memory educational models

## Implemented finite scenarios

`computerTwin/systems/definitions.ts` declares11 bilingual activities. `engine.ts::simulate` builds immutable canonical timelines from exactly `{variant:0|1|2,value:integer[0,255]}`; no command, file, network or executable input. Maximum32 steps /16 memory entries; no recursion or host addresses. Identical inputs replay identically.

|ID|Actual sequence / branches|Verified learning question|
|---|---|---|
|computer-hardware|SSD→RAM→cache→register→abstract add|n+1; SSD is not volatile RAM|
|system-call|user request→kernel entry→buffer/file validation→cache hit or storage read→authorized copy→user return|4 authorized bytes or0; physical read0/1|
|virtual-memory|VA split→TLB→optional page-table walk→translate / nonpresent fault / write-protection fault|offset n; frame7×4096+n or−1|
|process-threads|separate P/Q address spaces, A/B shared P, per-thread frames, saved PC, B lock/update/unlock|P=n+1, Q=100|
|boot-sequence|10-stage illustrative UEFI startup, hardware discovery, boot manager, loader, kernel RAM, mappings/drivers, userspace/session/app|kernel loaded stage4; OS not physical chip|
|cpp-call|illustrative native call, automatic object, alias, scope-exit destructor, return|alias reads n; exactly1 destructor in nonthrowing example|
|cpp-allocation|unique owner→dynamic object→alias→destructor→RAII deallocation|same value / one destructor|
|java-method|class/bytecode→thread frame→object→references→return|one object despite two references|
|java-allocation|shared logical heap, local aliases, drop A, optionally retain B before return|eligibility depends on remaining roots|
|garbage-collection|root removal→eligible; zero actual collections promised|eligibility, no deadline|
|cpu-gpu-transfer|host RAM→driver command→PCIe→VRAM→abstract double→synchronize→readback|2n; two transfers|

Runtime UI supplies step forward/backward, seek/reset, play/pause/speed, input variants, component/data-flow inspection, physical/logical toggle. One `TimelineStep` is the read-only source for memory/registers/software layer, explanation, flow, highlights and Context. No decorative traffic. Original algorithm timelines retain their engine/store, projected through `canonicalAlgorithmStep` into the same canonical view contract.

## Accuracy boundaries

- System call is an illustrative read, not a real syscall ABI. Invalid userspace destinations are rejected before copying. Kernel mode is not permission to ignore protection. Cache hits do not access SSD.
- VM uses4KiB pages, one teaching table and fixed frame7; real architectures often have hierarchical tables. Variant1 stops at a nonpresent page fault without inventing resolution; variant2 refuses writes to read-only mapping. TLB hits still require access checks.
- Scheduling trace illustrates one protected update, not a full scheduler or synchronization verifier. Per-process isolation differs from per-thread stacks; no process/core one-to-one promise.
- Boot follows illustrative modern UEFI, not all BIOS/ARM startup. Kernel is software loaded into RAM. Firmware storage contains firmware.
- C++ automatic storage duration is a language concept; stack frames are a common implementation illustration, not a guarantee every local occupies physical stack. References do not extend this example beyond lifetime. RAII is explicit owner destruction; raw nonowners do not automatically free objects.
- Java is an abstract JVM model. Heap is shared, JVM stacks per-thread; concrete layouts, escape analysis, interpreter/JIT and collector are implementation choices. Clearing last root establishes eligibility; no collection deadline. Final method return removes remaining local roots, even for the branch retaining B until return. Teaching question explicitly asks **before return**.
- Discrete GPU transfer is generic, not a specific NVIDIA generation or actual API execution. Physical PCB, VRAM and logical compute/cache hierarchy differ; old reference algorithms do not secretly execute on GPU.

## Public primary references checked

- [Linux page tables](https://docs.kernel.org/mm/page_tables.html): address mapping, hierarchy, presence/protection.
- [UEFI boot services](https://uefi.org/specs/UEFI/2.11/07_Services_Boot_Services.html): loader handoff and ExitBootServices; this lesson remains illustrative.
- [C++ storage duration draft](https://eel.is/c++draft/basic.stc): automatic/dynamic duration, not physical placement.
- [JVM specification chapter2](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html): abstract data areas and implementation freedom.
- [CUDA programming guide](https://docs.nvidia.com/cuda/cuda-programming-guide/index.html): public programming-model reference only; no proprietary layout reproduction.

These are source references, not newly curated video records or human educator approval. All new material remains local-demo content pending independent educational review. Browser and independent invariant results are recorded in M49_TEST_RESULTS.
