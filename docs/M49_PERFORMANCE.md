# M4.9 performance / retention observations

## Scope

Final frozen worktree, production output `/tmp/m49-delivery-build`, local Chromium156.0.8078.4. Existing approved dependencies only; new scene is lazily loaded. Measurements are one local desktop run while acceptance work was running, without network/CPU throttling. They are observations, not device SLAs, GPU frame timings or isolated-commit results.

## Physical assembly

Command: `M49_URL=http://127.0.0.1:18090 node scripts/profile_m49_assembly.mjs /tmp/m49-delivery-assembly.json`.

- 12 entry/exit cycles,72 viewpoint changes,6 camera presets per cycle.
- 76 finite meshes,2 shared geometries;68 draw calls when the selected GPU VRAM hides8 cooling pieces.
- Camera operation p50 **50.09ms**, p95 **69.05ms**; explicitly includes a deliberate20ms browser wait and automation overhead, not pure render latency.
- Example last render CPU submission **0.20ms**; not GPU time or FPS.
- Paused idle drawCount remains unchanged; pending rAF=0. No perpetual scene animation.
- After exit: zero canvas and Worker; pending rAF=0.

|Cycles after GC|JS heap used bytes|DOM nodes|Event listeners|Created / explicit context-loss requests|
|---|---:|---:|---:|---:|
|4|8,013,692|342|193|8 /8|
|8|8,514,580|342|193|16 /16|
|12|8,919,136|342|193|24 /24|

WeakSet tracks context identity without retaining contexts. Stable DOM/listeners and explicit resource-loss requests support cleanup, but heap still grows905,444bytes between4 and12 cycles. Module/compiler/browser caches and retained application state are possible contributors; no heap-retainer proof was established. **Do not claim leak-free** or infer GPU-driver reclamation from explicit `loseContext`. Long-session, real-device and allocation-retainer profiling remain follow-up work.

## Existing logical Twin regression

Command: `M46_TWIN_URL=http://127.0.0.1:18090 node scripts/benchmark_computer_twin.mjs /tmp/m49-delivery-twin.json`.

Startup841.79ms;30 seeks p50 **4.04ms**, p95 **11.98ms**.40 polled CPU render submissions p50 **0.20ms**, p95 **0.20ms**; repeated samples possible. Local deterministic Tutor25.56ms. Paused rAF0 /3 geometries /68 draw calls. Mobile390px screen: document scrollWidth390, scene width340; no horizontal overflow.

Heap samples across repeated logical entry:7,481,816→8,384,424→8,752,840→9,064,440bytes. This existing-view observation also has warmup/retention growth; no long-session leak-free claim. `verify_twin_controls.mjs` separately passed raycast, exploded, transparent, isolation, keyboard orbit, camera reset, fullscreen, context loss and canvas removal in Chromium. Its pre-final-visual run checked unchanged logical controls; final full E2E covers the release worktree.

## Bundle

Final build:55 JS chunks,4,958,903bytes aggregate uncompressed,1,388,545bytes aggregate gzip level9. This is **all chunks**, not initial load.

- Main index313,517bytes /94,402 gzip9.
- Lazy PhysicalAssembly9,830bytes /4,958 gzip9.
- Lazy SystemsWorkspace12,443bytes /5,702 gzip9.
- Vite still reports >500KB chunks for shared Three/OrbitControls and Monaco. Warning retained, thresholds not raised. These large existing dependencies need measured delivery optimization before a broad public release.

## Resource lifecycle / testing limits

Both scenes remove listeners, ResizeObserver, OrbitControls, renderer, material/geometry resources and pending animation on unmount. Shared geometry is disposed once. Reduced-motion/hidden-page behavior and explicit WebGL failure are exercised in browser tests. Fallback success is not counted as proof of successful 3D rendering; the production benchmark requires actual WebGL and verifies2 geometries. No new binary/asset download, GPU telemetry agent or system-level profiler was installed.
