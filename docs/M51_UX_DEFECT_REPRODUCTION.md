# M5.1 修改前 UX 复现

日期：2026-11-06。基线：1110cb0b6d9de3c838144fcde39008588ed10781。仅本地 Chromium、Mock 后端，无外部 AI 请求。

## 方法与范围

五个场景（Computer Hardware、Virtual Memory、System Call、CPU/GPU Transfer、Garbage Collection），物理/逻辑两模式，8 个指定视口，共 80 次布局测量；另有 4 个有效宽高重排测量模拟 100/125/150/200% 页面缩放的布局条件。这是 CSS 视口代理，不是真实浏览器页面缩放或物理 macOS 触控板验证。

## 实际根因

1. `SystemsWorkspace.tsx` 将物理/逻辑模型、完整数据流、播放栏、执行解释依次纵向排列；播放栏不是独立共享区域。1366×768 物理视图，画布顶部对齐视口后，播放栏 top=1142.16，解释 top=1242.16，二者均在屏幕外。即使 1920×1080，物理播放栏 top=1282.56。
2. 三处 `OrbitControls`（Scene、PhysicalAssembly、Surface3D）默认 enableZoom=true，自动 wheel preventDefault 并改变 camera，普通页面滚动被接管。物理画布实测普通 wheel 140 后 pageScrollDelta=0；前后合成器截图哈希不同，结合源码确认为相机变化。canvas.toDataURL 在 WebGL 缓冲区清除后不可靠，不作为相机证据。
3. 物理/逻辑采用条件渲染，切换会销毁 renderer、camera、局部 preset/labels；权威步骤未丢失，但用户相机状态丢失。
4. 算法工作台 screen/interior 全跨列，timeline 位于后方；移动 tabs 把播放栏一并隐藏。
5. Surface3D 把 point/scale/path/locale 放在 renderer 创建 effect 的依赖内，每次参数变化重建上下文；虽缓存相机值，仍产生重复 WebGL 生命周期。
6. 非 3D ScientificCanvas/WorkspaceCanvas 是独立二维编辑/平移缩放交互，不能盲目套用 OrbitControls 策略。

## 修改前截图

- `m51-visual/before-system-1366.png`
- `m51-visual/before-system-390.png`
- `m51-visual/before-wheel-original.png`
- `m51-visual/before-wheel-ordinary-zoomed.png`

## 实测布局

坐标是在模型顶部滚动对齐后相对视口的位置，单位 CSS px；不是用户首次打开时的绝对文档坐标。

|场景|视口|模式|模型高|播放栏 top|解释 top|页面横溢出|
|---|---|---|---:|---:|---:|---|
|computer-hardware|1920×1080|逻辑|297.8|803.8|903.8|False|
|computer-hardware|1920×1080|物理|486.0|1282.6|1382.6|False|
|computer-hardware|1440×900|逻辑|297.8|803.8|903.8|False|
|computer-hardware|1440×900|物理|405.0|1201.6|1301.6|False|
|computer-hardware|1366×768|逻辑|297.8|803.8|903.8|False|
|computer-hardware|1366×768|物理|345.6|1142.2|1242.2|False|
|computer-hardware|1280×720|逻辑|297.8|804.2|904.2|False|
|computer-hardware|1280×720|物理|324.0|1143.3|1243.3|False|
|computer-hardware|1024×768|逻辑|297.8|803.3|903.3|False|
|computer-hardware|1024×768|物理|345.6|1215.4|1315.4|False|
|computer-hardware|768×1024|逻辑|347.8|872.1|972.1|False|
|computer-hardware|768×1024|物理|460.8|1371.9|1471.9|False|
|computer-hardware|390×844|逻辑|586.2|1106.9|1282.9|False|
|computer-hardware|390×844|物理|360.0|1538.0|1714.0|False|
|computer-hardware|375×667|逻辑|586.2|1180.1|1356.1|False|
|computer-hardware|375×667|物理|360.0|1611.2|1787.2|False|
|virtual-memory|1920×1080|逻辑|297.8|803.8|903.8|False|
|virtual-memory|1920×1080|物理|486.0|1282.6|1382.6|False|
|virtual-memory|1440×900|逻辑|297.8|803.8|903.8|False|
|virtual-memory|1440×900|物理|405.0|1201.6|1301.6|False|
|virtual-memory|1366×768|逻辑|297.8|803.8|903.8|False|
|virtual-memory|1366×768|物理|345.6|1142.2|1242.2|False|
|virtual-memory|1280×720|逻辑|297.8|804.2|904.2|False|
|virtual-memory|1280×720|物理|324.0|1143.3|1243.3|False|
|virtual-memory|1024×768|逻辑|297.8|803.3|903.3|False|
|virtual-memory|1024×768|物理|345.6|1215.4|1315.4|False|
|virtual-memory|768×1024|逻辑|347.8|872.1|972.1|False|
|virtual-memory|768×1024|物理|460.8|1371.9|1471.9|False|
|virtual-memory|390×844|逻辑|586.2|1106.9|1282.9|False|
|virtual-memory|390×844|物理|360.0|1538.0|1714.0|False|
|virtual-memory|375×667|逻辑|586.2|1104.1|1280.1|False|
|virtual-memory|375×667|物理|360.0|1535.2|1711.2|False|
|system-call|1920×1080|逻辑|297.8|803.8|903.8|False|
|system-call|1920×1080|物理|486.0|1282.6|1382.6|False|
|system-call|1440×900|逻辑|297.8|803.8|903.8|False|
|system-call|1440×900|物理|405.0|1201.6|1301.6|False|
|system-call|1366×768|逻辑|297.8|803.8|903.8|False|
|system-call|1366×768|物理|345.6|1142.2|1242.2|False|
|system-call|1280×720|逻辑|297.8|804.2|904.2|False|
|system-call|1280×720|物理|324.0|1143.3|1243.3|False|
|system-call|1024×768|逻辑|297.8|803.3|903.3|False|
|system-call|1024×768|物理|345.6|1215.4|1315.4|False|
|system-call|768×1024|逻辑|347.8|872.1|972.1|False|
|system-call|768×1024|物理|460.8|1371.9|1471.9|False|
|system-call|390×844|逻辑|586.2|1106.9|1282.9|False|
|system-call|390×844|物理|360.0|1538.0|1714.0|False|
|system-call|375×667|逻辑|586.2|1156.1|1332.1|False|
|system-call|375×667|物理|360.0|1587.2|1763.2|False|
|cpu-gpu-transfer|1920×1080|逻辑|329.2|835.2|935.2|False|
|cpu-gpu-transfer|1920×1080|物理|486.0|1282.6|1382.6|False|
|cpu-gpu-transfer|1440×900|逻辑|329.2|835.2|935.2|False|
|cpu-gpu-transfer|1440×900|物理|405.0|1201.6|1301.6|False|
|cpu-gpu-transfer|1366×768|逻辑|329.2|835.2|935.2|False|
|cpu-gpu-transfer|1366×768|物理|345.6|1142.2|1242.2|False|
|cpu-gpu-transfer|1280×720|逻辑|329.2|835.6|935.6|False|
|cpu-gpu-transfer|1280×720|物理|324.0|1143.3|1243.3|False|
|cpu-gpu-transfer|1024×768|逻辑|352.6|858.1|958.1|False|
|cpu-gpu-transfer|1024×768|物理|345.6|1215.4|1315.4|False|
|cpu-gpu-transfer|768×1024|逻辑|402.6|926.9|1026.9|False|
|cpu-gpu-transfer|768×1024|物理|460.8|1371.9|1471.9|False|
|cpu-gpu-transfer|390×844|逻辑|687.7|1208.4|1384.4|False|
|cpu-gpu-transfer|390×844|物理|360.0|1538.0|1714.0|False|
|cpu-gpu-transfer|375×667|逻辑|687.7|1205.6|1381.6|False|
|cpu-gpu-transfer|375×667|物理|360.0|1535.2|1711.2|False|
|garbage-collection|1920×1080|逻辑|297.8|803.8|903.8|False|
|garbage-collection|1920×1080|物理|486.0|1282.6|1382.6|False|
|garbage-collection|1440×900|逻辑|297.8|803.8|903.8|False|
|garbage-collection|1440×900|物理|405.0|1201.6|1301.6|False|
|garbage-collection|1366×768|逻辑|297.8|803.8|903.8|False|
|garbage-collection|1366×768|物理|345.6|1142.2|1242.2|False|
|garbage-collection|1280×720|逻辑|297.8|804.2|904.2|False|
|garbage-collection|1280×720|物理|324.0|1143.3|1243.3|False|
|garbage-collection|1024×768|逻辑|297.8|803.3|903.3|False|
|garbage-collection|1024×768|物理|345.6|1215.4|1315.4|False|
|garbage-collection|768×1024|逻辑|347.8|872.1|972.1|False|
|garbage-collection|768×1024|物理|460.8|1371.9|1471.9|False|
|garbage-collection|390×844|逻辑|586.2|1106.9|1282.9|False|
|garbage-collection|390×844|物理|360.0|1538.0|1714.0|False|
|garbage-collection|375×667|逻辑|586.2|1180.1|1356.1|False|
|garbage-collection|375×667|物理|360.0|1611.2|1787.2|False|
